// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {IPFS, IPNS, Harness, Vm, DomainRegistry, Registrar} from "./Fixtures.sol";
import {IRecords} from "../src/Records.sol";

// START equivalent record safety tests
abstract contract RulesFixture is Harness {
    function populateRecords() internal {
        vm.prank(buyer);
        domains.setPayment(id, 1, operator);
        vm.prank(buyer);
        domains.setContent(id, 1, IPFS);
    }

    function blank() internal view {
        require(domains.payment(id) == address(0) && domains.content(id).length == 0);
    }

    function denied(address caller, uint256 version) internal {
        vm.expectRevert();
        vm.prank(caller);
        domains.setPayment(id, version, caller);
        vm.expectRevert();
        vm.prank(caller);
        domains.setContent(id, version, IPFS);
    }
}

contract GateTest is RulesFixture {
    function testNoFallbackAndNoPrivilegedWriter() public {
        vm.expectRevert();
        domains.payment(id);
        vm.expectRevert();
        domains.content(id);
        denied(buyer, 0);
        buy(intent(), 0.01 ether);
        blank();
        vm.prank(buyer);
        domains.approve(operator, id);
        vm.prank(buyer);
        domains.setApprovalForAll(other, true);
        denied(operator, 1);
        denied(other, 1);
        denied(address(treasury), 1);
        denied(address(this), 1);
        denied(address(registrar), 1);
        denied(address(catalog), 1);
        denied(address(domains), 1);
        denied(buyer, 2);
        vm.expectRevert();
        vm.prank(address(treasury));
        domains.issue(1, "somebody", other);
        vm.expectRevert();
        vm.prank(address(treasury));
        domains.transferFrom(buyer, other, id);
        blank();
        populateRecords();
        vm.prank(buyer);
        domains.setPayment(id, 1, address(0));
        require(domains.payment(id) == address(0) && keccak256(domains.content(id)) == keccak256(IPFS));
        vm.prank(buyer);
        domains.setContent(id, 1, "");
        blank();
        require(domains.ownerOf(id) == buyer && domains.epoch(id) == 1);
    }

    function testFuzzNoRevival(bool payFirst, bool self, uint8 rounds) public {
        buy(intent(), 0.01 ether);
        populateRecords();
        address owner = buyer;
        for (uint256 i = 0; i < 1 + uint256(rounds) % 6; ++i) {
            address next = self ? owner : (owner == buyer ? other : buyer);
            vm.prank(owner);
            domains.approve(operator, id);
            vm.prank(operator);
            domains.transferFrom(owner, next, id);
            require(domains.getApproved(id) == address(0) && domains.epoch(id) == i + 2);
            blank();
            denied(next, i + 1);
            vm.prank(next);
            if (payFirst) {
                domains.setPayment(id, i + 2, operator);
                require(domains.content(id).length == 0);
                vm.prank(next);
                domains.setContent(id, i + 2, IPNS);
            } else {
                domains.setContent(id, i + 2, IPNS);
                require(domains.payment(id) == address(0));
                vm.prank(next);
                domains.setPayment(id, i + 2, operator);
            }
            require(domains.payment(id) == operator && keccak256(domains.content(id)) == keccak256(IPNS));
            owner = next;
            payFirst = !payFirst;
        }
    }
}

contract RecordBoundaryTest is RulesFixture {
    function invalid(bytes memory pointer) private {
        vm.expectRevert();
        vm.prank(buyer);
        domains.setContent(id, 1, pointer);
        require(keccak256(domains.content(id)) == keccak256(IPFS));
    }

    function testOnlyCanonicalWireForms() public {
        buy(intent(), 0.01 ether);
        populateRecords();
        invalid("ipfs://a");
        invalid("ipns://a");
        invalid("https://example");
        invalid(bytes.concat(IPFS, hex"00"));
        invalid(new bytes(1024));
        invalid(bytes.concat(hex"e3810001701220", bytes32(uint256(1))));
        invalid(bytes.concat(hex"e5010172002408011220", bytes32(0)));
        invalid(hex"e50101720024080112200100000000000000000000000000000000000000000000000000000000000000");
        invalid(hex"e5010172002408011220edffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f");
        invalid(hex"e5010172002408011220ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff");
        invalid(hex"e5010172002408011220ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff");
        invalid(bytes.concat(hex"e30101551220", bytes32(uint256(1))));
        bytes memory shortValue = new bytes(37);
        for (uint256 i; i < 37; ++i) shortValue[i] = IPFS[i];
        invalid(shortValue);
        require(domains.payment(id) == operator);
    }

    function testFuzzBadHeader(uint8 offset, bool mutableName, uint8 change) public {
        buy(intent(), 0.01 ether);
        populateRecords();
        bytes memory data = mutableName ? IPNS : IPFS;
        uint256 where = offset % (mutableName ? 10 : 6);
        data[where] ^= bytes1(change == 0 ? 1 : change);
        invalid(data);
    }
}

// END equivalent record safety tests

// START randomized owner and record model
contract RecordModel {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    DomainRegistry immutable core;
    uint256 immutable tokenId;
    uint256 public version = 1;
    address public owner;
    address public destination;
    bytes32 public contentHash = keccak256("");

    constructor(DomainRegistry registry, uint256 token, address holder) {
        core = registry;
        tokenId = token;
        owner = holder;
    }

    function writePayment(address recipient, bool clear) external {
        destination = clear ? address(0) : recipient;
        vm.prank(owner);
        core.setPayment(tokenId, version, destination);
    }

    function writeContent(bool useIPNS, bool clear) external {
        bytes memory data = useIPNS ? IPNS : IPFS;
        if (clear) data = "";
        vm.prank(owner);
        core.setContent(tokenId, version, data);
        contentHash = keccak256(data);
    }

    function move(uint8 actor, bool delegated) external {
        address next = address(uint160(10000 + uint256(actor) % 4));
        address caller = owner;
        if (delegated) {
            caller = address(0x1234);
            vm.prank(owner);
            core.approve(caller, tokenId);
        }
        vm.prank(caller);
        core.safeTransferFrom(owner, next, tokenId);
        owner = next;
        ++version;
        destination = address(0);
        contentHash = keccak256("");
    }

    function stale(bool wrongSender) external {
        address sender = wrongSender ? address(0x1234) : owner;
        uint256 expected = wrongSender ? version : version - 1;
        vm.prank(sender);
        (bool success,) = address(core).call(abi.encodeCall(IRecords.setPayment, (tokenId, expected, address(7))));
        require(!success);
        vm.prank(sender);
        (success,) = address(core).call(abi.encodeCall(IRecords.setContent, (tokenId, expected, IPFS)));
        require(!success);
    }
}

contract RecordInvariant is RulesFixture {
    RecordModel[2] models;
    uint256[2] ids;

    function setUp() public override {
        super.setUp();
        for (uint32 i; i < 2; ++i) {
            Registrar.Intent memory request = intent();
            request.extension = i + 1;
            buy(request, 0.01 ether);
            ids[i] = domains.identify(request.extension, request.label);
            models[i] = new RecordModel(domains, ids[i], buyer);
        }
        require(ids[0] != ids[1]);
    }

    function targetContracts() public view returns (address[] memory selected) {
        selected = new address[](2);
        selected[0] = address(models[0]);
        selected[1] = address(models[1]);
    }

    function invariantCurrentOwnerRecordsOnly() public view {
        for (uint256 i; i < 2; ++i) {
            RecordModel model = models[i];
            uint256 tokenId = ids[i];
            require(domains.ownerOf(tokenId) == model.owner() && domains.epoch(tokenId) == model.version());
            require(domains.getApproved(tokenId) == address(0));
            require(domains.payment(tokenId) == model.destination());
            require(keccak256(domains.content(tokenId)) == model.contentHash());
        }
        require(registrar.accrued() == 0.02 ether);
    }
}
// END randomized owner and record model
