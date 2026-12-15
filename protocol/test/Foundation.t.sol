// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

import {Harness, Registrar, Receiver, IERC721Receiver, DomainRegistry, IPNS} from "./Fixtures.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";

// START A+ interface and cross-domain regressions in an isolated test EVM
interface EventRecorder {
    struct Entry {
        bytes32[] topics;
        bytes data;
        address emitter;
    }

    function recordLogs() external;
    function getRecordedLogs() external returns (Entry[] memory);
}

contract MintForwarder is IERC721Receiver {
    address private immutable next;

    constructor(address recipient) {
        next = recipient;
    }

    function onERC721Received(address, address from, uint256 tokenId, bytes calldata) external returns (bytes4) {
        DomainRegistry registry = DomainRegistry(msg.sender);
        require(from == address(0) && registry.ownerOf(tokenId) == address(this));
        require(registry.epoch(tokenId) == 1 && registry.payment(tokenId) == address(0));
        registry.setContent(tokenId, 1, IPNS);
        registry.setPayment(tokenId, 1, address(this));
        Registrar issuer = Registrar(registry.registrar());
        (bool ok, bytes memory reason) = address(issuer).call(abi.encodeCall(Registrar.withdraw, (1)));
        require(!ok && bytes4(reason) == ReentrancyGuardTransient.ReentrancyGuardReentrantCall.selector);
        registry.safeTransferFrom(address(this), next, tokenId);
        require(registry.ownerOf(tokenId) == next && registry.epoch(tokenId) == 2);
        require(registry.content(tokenId).length == 0 && registry.payment(tokenId) == address(0));
        return this.onERC721Received.selector;
    }
}

contract FoundationTest is Harness {
    function testMintCallbackInvalidatesBothRecordsBeforeReceiptAndUnlocks() public {
        MintForwarder holder = new MintForwarder(other);
        Registrar.Intent memory request = intent();
        request.owner = address(holder);
        buy(request, 0.01 ether);
        require(domains.ownerOf(id) == other && domains.epoch(id) == 2);
        vm.expectRevert();
        vm.prank(address(holder));
        domains.setPayment(id, 2, buyer);
        vm.prank(other);
        domains.setPayment(id, 2, other);
        require(domains.content(id).length == 0 && domains.payment(id) == other);
        vm.prank(address(treasury));
        registrar.withdraw(0.01 ether);
        require(registrar.accrued() == 0);
    }

    function testBase64PartialWordPadding() public pure {
        bytes memory data = hex"666f6fffffffffffffffffffffffffffffffffffffffffffffffffffffffffff";
        // Only shorten the allocated buffer. Bytes beyond its logical end remain nonzero.
        assembly ("memory-safe") {
            mstore(data, 3)
        }
        require(keccak256(bytes(Base64.encode(data))) == keccak256("Zm9v"));
        assembly ("memory-safe") {
            mstore(data, 2)
        }
        require(keccak256(bytes(Base64.encode(data))) == keccak256("Zm8="));
        assembly ("memory-safe") {
            mstore(data, 1)
        }
        require(keccak256(bytes(Base64.encode(data))) == keccak256("Zg=="));
    }

    function testRegistrationRecipientCanDifferFromFinalOwner() public {
        Receiver recipient = new Receiver();
        recipient.configure(false, other, registrar, "");
        Registrar.Intent memory request = intent();
        request.owner = address(recipient);
        submit(request, buyer);
        advance(120);
        EventRecorder recorder = EventRecorder(address(vm));
        recorder.recordLogs();
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        EventRecorder.Entry[] memory entries = recorder.getRecordedLogs();
        require(entries.length == 3);
        bytes32 transfer = keccak256("Transfer(address,address,uint256)");
        require(entries[0].emitter == address(domains) && entries[0].topics[0] == transfer);
        require(entries[1].emitter == address(domains) && entries[1].topics[0] == transfer);
        require(entries[0].topics[3] == bytes32(id) && entries[1].topics[3] == bytes32(id));
        require(entries[1].topics[2] == bytes32(uint256(uint160(other))));
        require(entries[2].emitter == address(registrar));
        require(entries[2].topics[0] == keccak256("Registered(uint256,address,address,uint256)"));
        require(entries[2].topics[1] == bytes32(id));
        require(entries[2].topics[3] == bytes32(uint256(uint160(address(recipient)))));
        require(domains.ownerOf(id) == other && domains.epoch(id) == 2);
    }

    function testInheritedInterfaces() public view {
        require(domains.supportsInterface(0x01ffc9a7));
        require(domains.supportsInterface(0x80ac58cd));
        require(domains.supportsInterface(0x5b5e139f));
        require(!domains.supportsInterface(0xffffffff));
        require(!domains.supportsInterface(0x780e9d63));
        require(!domains.supportsInterface(0x2a55205a));
    }

    function testAllOpenLengthsAndExtensions() public {
        advance(3600);
        catalog.add(3);
        advance(1);
        token.set(buyer, 1 ether);
        uint256[6] memory tenthsOfMilliether = [uint256(5000), 2000, 750, 400, 200, 100];
        for (uint256 length = 3; length <= 63; ++length) {
            bytes memory label = new bytes(length);
            for (uint256 i; i < length; ++i) label[i] = "a";
            uint256 units = tenthsOfMilliether[length < 8 ? length - 3 : 5];
            for (uint32 extension = 1; extension <= 3; ++extension) {
                vm.prank(buyer);
                require(registrar.quote(extension, label, false) == units * 1e14);
                vm.prank(buyer);
                require(registrar.quote(extension, label, true) == units * 9e13);
            }
        }
    }

    function testSameLabelApprovalAndEpochIsolation() public {
        Registrar.Intent memory request = intent();
        buy(request, 0.01 ether);
        request.extension = 2;
        buy(request, 0.01 ether);
        uint256 sibling = domains.identify(2, request.label);
        require(id != sibling);
        vm.prank(buyer);
        domains.setPayment(sibling, 1, other);
        vm.prank(buyer);
        domains.approve(operator, id);
        vm.expectRevert();
        vm.prank(operator);
        domains.transferFrom(buyer, operator, sibling);
        vm.prank(operator);
        domains.transferFrom(buyer, other, id);
        require(domains.epoch(id) == 2 && domains.epoch(sibling) == 1);
        require(domains.payment(id) == address(0) && domains.payment(sibling) == other);
        vm.prank(buyer);
        domains.setApprovalForAll(operator, true);
        vm.expectRevert();
        vm.prank(operator);
        domains.setPayment(sibling, 1, operator);
        vm.prank(operator);
        domains.transferFrom(buyer, operator, sibling);
        require(domains.payment(sibling) == address(0) && domains.ownerOf(id) == other);
        require(domains.ownerOf(sibling) == operator && domains.epoch(id) == 2);
    }
}
// END A+ interface and cross-domain regressions
