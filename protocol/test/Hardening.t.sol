// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {Harness, DomainRegistry, Registrar, IERC721Receiver, IPFS, IPNS} from "./Fixtures.sol";
import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";

// START receiver rollback and cross-transaction authority regressions
contract RoundTripReceiver is IERC721Receiver {
    Registrar private immutable issuer;
    address private immutable recipient;
    bytes private nested;
    bool private refuse;

    constructor(Registrar registrar, address next) {
        issuer = registrar;
        recipient = next;
    }

    function configure(bytes calldata request, bool rejectAfterForwarding) external {
        nested = request;
        refuse = rejectAfterForwarding;
    }

    function onERC721Received(address, address, uint256 tokenId, bytes calldata) external returns (bytes4) {
        DomainRegistry registry = issuer.registry();
        require(msg.sender == address(registry) && registry.ownerOf(tokenId) == address(this));
        uint256 version = registry.epoch(tokenId);
        registry.setPayment(tokenId, version, address(this));
        registry.setContent(tokenId, version, IPNS);
        (bool ok, bytes memory reason) = address(issuer).call{value: 0.01 ether}(nested);
        require(!ok && bytes4(reason) == ReentrancyGuardTransient.ReentrancyGuardReentrantCall.selector);
        registry.transferFrom(address(this), recipient, tokenId);
        require(registry.payment(tokenId) == address(0) && registry.content(tokenId).length == 0);
        if (refuse) revert("late rejection");
        return this.onERC721Received.selector;
    }
}

contract HardeningTest is Harness {
    function testForwardThenRejectAndRetryWithLiveNestedCommit() public {
        RoundTripReceiver receiver = new RoundTripReceiver(registrar, other);
        vm.deal(address(receiver), 1 ether);
        Registrar.Intent memory nested = intent();
        nested.label = "nestedname";
        bytes32 inner = submit(nested, address(receiver));
        Registrar.Intent memory request = intent();
        request.owner = address(receiver);
        bytes32 outer = submit(request, buyer);
        advance(120);
        bytes memory payload = abi.encodeCall(Registrar.reveal, (nested));
        receiver.configure(payload, true);
        vm.expectRevert(bytes("late rejection"));
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        (, uint64 height) = registrar.pending(buyer, outer);
        require(height != 0 && domains.epoch(id) == 0 && registrar.accrued() == 0);
        require(domains.balanceOf(other) == 0 && bytes(domains.fullName(id)).length == 0);
        receiver.configure(payload, false);
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        require(domains.ownerOf(id) == other && domains.epoch(id) == 2);
        require(domains.content(id).length == 0 && domains.payment(id) == address(0));
        (, height) = registrar.pending(address(receiver), inner);
        require(height != 0);
        vm.prank(address(receiver));
        registrar.reveal{value: 0.01 ether}(nested);
        require(registrar.accrued() == 0.02 ether);
        reject(request, buyer, 0.01 ether);
    }

    function testExpiredCopiedKeyCannotAffectLiveOwnershipOrEitherRecord() public {
        Registrar.Intent memory request = intent();
        bytes32 key = submit(request, buyer);
        vm.prank(other);
        registrar.commit(key);
        advance(120);
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        vm.prank(buyer);
        domains.setPayment(id, 1, other);
        vm.prank(buyer);
        domains.setContent(id, 1, IPFS);
        advance(1 days);
        vm.prank(address(treasury));
        registrar.clearExpired(other, key);
        require(domains.ownerOf(id) == buyer && domains.epoch(id) == 1);
        require(domains.payment(id) == other && keccak256(domains.content(id)) == keccak256(IPFS));
        require(registrar.accrued() == 0.01 ether);
    }

    function testStandardRevealAfterEveryMalformedTokenMode() public {
        token.set(buyer, 1 ether);
        for (uint8 i = 1; i <= 5; ++i) {
            Registrar.Intent memory request = intent();
            request.label = abi.encodePacked("ordinary", bytes1(uint8(48 + i)));
            request.discounted = true;
            submit(request, buyer);
            advance(120);
            token.responses(i);
            reject(request, buyer, 0.009 ether);
            request.discounted = false;
            buy(request, 0.01 ether);
            require(domains.ownerOf(domains.identify(1, request.label)) == buyer);
            reject(request, buyer, 0.01 ether);
        }
        require(domains.balanceOf(buyer) == 5 && registrar.accrued() == 0.05 ether);
    }

    function testEveryUnsupportedLengthThroughTwoWordsKeepsPriorState() public {
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.setContent(id, 1, IPNS);
        vm.prank(buyer);
        domains.setPayment(id, 1, other);
        for (uint256 size = 1; size <= 64; ++size) {
            if (size == 38 || size == 42) continue;
            bytes memory data = new bytes(size);
            bytes memory sample = size <= 38 ? IPFS : IPNS;
            for (uint256 i; i < size && i < sample.length; ++i) data[i] = sample[i];
            vm.expectRevert(bytes("identifier"));
            vm.prank(buyer);
            domains.setContent(id, 1, data);
        }
        require(domains.payment(id) == other && keccak256(domains.content(id)) == keccak256(IPNS));
    }
}
// END receiver rollback and cross-transaction authority regressions
