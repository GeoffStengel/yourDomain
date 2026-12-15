// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {Harness, Vm, Registrar, DomainRegistry, IERC721Receiver, Custody} from "./Fixtures.sol";
import {IRecords} from "../src/Records.sol";
import {SIDE, LAYER} from "./Flavor.sol";

// START equivalent record safety tests
interface FailureProbe {
    function mockCallRevert(address callee, bytes calldata data, bytes calldata failure) external;
    function clearMockedCalls() external;
}

bytes constant IPFS = hex"e301017012201111111111111111111111111111111111111111111111111111111111111111";
bytes constant IPNS = hex"e50101720024080112205866666666666666666666666666666666666666666666666666666666666666";

contract Forwarder is IERC721Receiver {
    IRecords immutable records;

    constructor(IRecords book) {
        records = book;
    }

    function onERC721Received(address, address from, uint256 id, bytes calldata data) external returns (bytes4) {
        DomainRegistry root = DomainRegistry(msg.sender);
        uint256 version = root.epoch(id);
        require(root.ownerOf(id) == address(this) && root.getApproved(id) == address(0));
        require(records.payment(id) == address(0) && records.content(id).length == 0);
        records.setPayment(id, version, from);
        records.setContent(id, version, IPNS);
        root.approve(from, id);
        root.safeTransferFrom(address(this), abi.decode(data, (address)), id);
        return this.onERC721Received.selector;
    }
}

abstract contract RulesFixture is Harness {
    function populateRecords() internal {
        vm.prank(buyer);
        layer.setPayment(id, 1, operator);
        vm.prank(buyer);
        layer.setContent(id, 1, IPFS);
    }

    function blank() internal view {
        require(layer.payment(id) == address(0) && layer.content(id).length == 0);
    }

    function denied(address caller, uint256 version) internal {
        vm.expectRevert();
        vm.prank(caller);
        layer.setPayment(id, version, caller);
        vm.expectRevert();
        vm.prank(caller);
        layer.setContent(id, version, IPFS);
    }
}

contract GateTest is RulesFixture {
    function testRecordsHaveNoIssuanceOrTransferGrant() public {
        buy(intent(), 0.01 ether);
        vm.expectRevert();
        vm.prank(address(layer));
        domains.issue(1, "arbitrary", other);
        vm.expectRevert();
        vm.prank(address(layer));
        domains.transferFrom(buyer, other, id);
        denied(address(layer), 1);
        if (SIDE) vm.expectCall(address(domains), abi.encodeWithSignature("ownershipState(uint256)", id), 1);
        require(layer.payment(id) == address(0));
        require(domains.ownerOf(id) == buyer && domains.epoch(id) == 1);
    }

    function testSelectedReadFailureCannotBlockCore() public {
        buy(intent(), 0.01 ether);
        populateRecords();
        FailureProbe faults = FailureProbe(address(vm));
        faults.mockCallRevert(address(layer), abi.encodeCall(IRecords.payment, (id)), hex"dead");
        vm.expectRevert();
        layer.payment(id);
        require(keccak256(layer.content(id)) == keccak256(IPFS));
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        require(domains.ownerOf(id) == other && domains.epoch(id) == 2);
        faults.clearMockedCalls();
        blank();
    }

    function testPriorOperatorOnlyWhenOriginalHolderReturns() public {
        buy(intent(), 0.01 ether);
        populateRecords();
        vm.prank(buyer);
        domains.setApprovalForAll(operator, true);
        vm.prank(operator);
        domains.transferFrom(buyer, other, id);
        vm.expectRevert();
        vm.prank(operator);
        domains.transferFrom(other, buyer, id);
        vm.prank(other);
        domains.safeTransferFrom(other, buyer, id);
        denied(operator, 3);
        blank();
        vm.prank(operator);
        domains.transferFrom(buyer, other, id);
        require(domains.ownerOf(id) == other && domains.epoch(id) == 4);
    }

    function testNoFallbackAndNoPrivilegedWriter() public {
        vm.expectRevert();
        layer.payment(id);
        vm.expectRevert();
        layer.content(id);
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
        layer.setPayment(id, 1, address(0));
        require(layer.payment(id) == address(0) && keccak256(layer.content(id)) == keccak256(IPFS));
        vm.prank(buyer);
        layer.setContent(id, 1, "");
        blank();
        require(domains.ownerOf(id) == buyer && domains.epoch(id) == 1);
    }

    function testReceiverOnwardAndRejection() public {
        buy(intent(), 0.01 ether);
        bytes32 art = keccak256(bytes(domains.tokenURI(id)));
        populateRecords();
        Forwarder holder = new Forwarder(layer);
        vm.prank(buyer);
        domains.approve(operator, id);
        vm.expectRevert();
        vm.prank(operator);
        domains.safeTransferFrom(buyer, address(token), id);
        require(domains.getApproved(id) == operator && layer.payment(id) == operator && domains.epoch(id) == 1);
        vm.prank(operator);
        domains.safeTransferFrom(buyer, address(holder), id, abi.encode(other));
        blank();
        require(domains.ownerOf(id) == other && domains.epoch(id) == 3 && domains.getApproved(id) == address(0));
        denied(buyer, 3);
        denied(address(holder), 3);
        require(keccak256(bytes(domains.tokenURI(id))) == art);
        vm.expectRevert();
        vm.prank(buyer);
        domains.transferFrom(other, buyer, id);
    }

    function testAlreadyApprovedPreviousOwner() public {
        buy(intent(), 0.01 ether);
        vm.prank(other);
        domains.setApprovalForAll(buyer, true);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        denied(buyer, 2);
        vm.prank(buyer);
        domains.transferFrom(other, buyer, id);
        vm.prank(other);
        domains.setApprovalForAll(buyer, false);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        vm.expectRevert();
        vm.prank(buyer);
        domains.transferFrom(other, buyer, id);
        blank();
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
                layer.setPayment(id, i + 2, operator);
                require(layer.content(id).length == 0);
                vm.prank(next);
                layer.setContent(id, i + 2, IPNS);
            } else {
                layer.setContent(id, i + 2, IPNS);
                require(layer.payment(id) == address(0));
                vm.prank(next);
                layer.setPayment(id, i + 2, operator);
            }
            require(layer.payment(id) == operator && keccak256(layer.content(id)) == keccak256(IPNS));
            owner = next;
            payFirst = !payFirst;
        }
    }
}

contract RecordBoundaryTest is RulesFixture {
    function invalid(bytes memory pointer) private {
        vm.expectRevert();
        vm.prank(buyer);
        layer.setContent(id, 1, pointer);
        require(keccak256(layer.content(id)) == keccak256(IPFS));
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
        require(layer.payment(id) == operator);
    }

    function testFuzzBadHeader(uint8 offset, bool mutableName, uint8 change) public {
        buy(intent(), 0.01 ether);
        populateRecords();
        bytes memory data = mutableName ? IPNS : IPFS;
        uint256 where = offset % (mutableName ? 10 : 6);
        data[where] ^= bytes1(change == 0 ? 1 : change);
        invalid(data);
    }

    function testRecordOutageAndAlternateLayer() public {
        buy(intent(), 0.01 ether);
        populateRecords();
        bytes memory bad = hex"60006000fd";
        if (SIDE) {
            IRecords alternate = IRecords(deploy(LAYER, abi.encode(domains)));
            require(alternate.payment(id) == address(0) && alternate.content(id).length == 0);
            vm.prank(buyer);
            alternate.setPayment(id, 1, other);
            require(layer.payment(id) == operator);
            vm.etch(address(layer), bad);
            vm.expectRevert();
            layer.payment(id);
            vm.prank(buyer);
            domains.transferFrom(buyer, other, id);
            require(domains.ownerOf(id) == other && alternate.payment(id) == address(0));
            Registrar.Intent memory r = intent();
            r.label = "independent";
            buy(r, 0.01 ether);
            require(domains.resolve(1, r.label) == buyer);
        } else {
            // Whole-runtime loss is stronger than a bug confined to one selector.
            vm.etch(address(layer), bad);
            vm.expectRevert();
            domains.ownerOf(id);
        }
    }

    function testMissingCoreFailsClosed() public {
        buy(intent(), 0.01 ether);
        populateRecords();
        vm.etch(address(domains), hex"60006000fd");
        vm.expectRevert();
        layer.content(id);
        vm.expectRevert();
        layer.payment(id);
        denied(buyer, 1);
    }

    function dormant(uint256 yearsIdle) private {
        treasury.configure(true, address(0), registrar, "");
        token.responses(1);
        advance(yearsIdle * 365 days);
        require(registrar.accrued() == 0 && domains.balanceOf(buyer) == 0);
        buy(intent(), 0.01 ether);
        populateRecords();
        Registrar.Intent memory abandoned = intent();
        abandoned.label = "dormancy";
        bytes32 key = submit(abandoned, buyer);
        advance(yearsIdle * 365 days);
        reject(abandoned, buyer, 0.01 ether);
        registrar.clearExpired(buyer, key);
        require(domains.resolve(1, "longname") == buyer && layer.payment(id) == operator);
        require(keccak256(layer.content(id)) == keccak256(IPFS));
        vm.prank(buyer);
        domains.safeTransferFrom(buyer, other, id);
        blank();
        vm.prank(other);
        layer.setContent(id, 2, IPNS);
        require(layer.payment(id) == address(0));
    }

    function testOneYear() public {
        dormant(1);
    }

    function testFiveYears() public {
        dormant(5);
    }

    function testTenYears() public {
        dormant(10);
    }

    function testTwentyFiveYears() public {
        dormant(25);
    }
}

// END equivalent record safety tests

// START randomized owner and record model
contract RecordModel {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    IRecords immutable book;
    DomainRegistry immutable core;
    uint256 immutable tokenId;
    uint256 public version = 1;
    address public owner;
    address public destination;
    bytes32 public contentHash = keccak256("");

    constructor(IRecords layer, DomainRegistry registry, uint256 token, address holder) {
        book = layer;
        core = registry;
        tokenId = token;
        owner = holder;
    }

    function writePayment(address recipient, bool clear) external {
        destination = clear ? address(0) : recipient;
        vm.prank(owner);
        book.setPayment(tokenId, version, destination);
    }

    function writeContent(bool useIPNS, bool clear) external {
        bytes memory data = useIPNS ? IPNS : IPFS;
        if (clear) data = "";
        vm.prank(owner);
        book.setContent(tokenId, version, data);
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
        vm.prank(wrongSender ? address(0x1234) : owner);
        (bool success,) = address(book)
            .call(abi.encodeCall(IRecords.setPayment, (tokenId, wrongSender ? version : version - 1, address(7))));
        require(!success);
    }
}

contract RecordInvariant is RulesFixture {
    RecordModel model;

    function setUp() public override {
        super.setUp();
        buy(intent(), 0.01 ether);
        model = new RecordModel(layer, domains, id, buyer);
    }

    function targetContracts() public view returns (address[] memory selected) {
        selected = new address[](1);
        selected[0] = address(model);
    }

    function invariantCurrentOwnerRecordsOnly() public view {
        require(domains.ownerOf(id) == model.owner() && domains.epoch(id) == model.version());
        require(domains.getApproved(id) == address(0));
        require(layer.payment(id) == model.destination() && keccak256(layer.content(id)) == model.contentHash());
        require(registrar.accrued() == 0.01 ether);
    }
}
// END randomized owner and record model
