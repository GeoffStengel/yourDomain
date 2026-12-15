// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {Harness, Registrar, DomainRegistry} from "./Fixtures.sol";
import {IRecords} from "../src/Records.sol";
import {LEGACY, SIDE, LAYER} from "./Flavor.sol";

// START transaction-isolated probes
interface Meter {
    function lastFrameGas() external view returns (uint64, uint64, uint64, int64, uint64);
    function load(address target, bytes32 slot) external view returns (bytes32);
    function record() external;
    function accesses(address target) external returns (bytes32[] memory, bytes32[] memory);
}

interface Legacy {
    function setWebsite(uint256 id, string calldata pointer) external;
    function website(uint256 id) external view returns (string memory);
}

// Instrument the same checked mapping increment in a disposable standalone frame.
contract EpochProbe {
    mapping(uint256 => uint256) public epoch;

    constructor(uint256 id) {
        epoch[id] = 1;
    }

    function measure(uint256 id) external returns (uint256 used) {
        uint256 start = gasleft();
        ++epoch[id];
        used = start - gasleft();
    }
}

contract CompareGas is Harness {
    Meter constant meter = Meter(address(uint160(uint256(keccak256("hevm cheat code")))));
    IRecords private recordsTarget;
    event log_named_uint(string key, uint256 value);

    function testEpochIncrement() public {
        EpochProbe probe = new EpochProbe(id);
        uint256 used = probe.measure(id);
        require(probe.epoch(id) == 2);
        emit log_named_uint("epoch increment component", used);
    }

    function mark(string memory label) private {
        (, uint64 gross,, int64 refund,) = meter.lastFrameGas();
        require(gross > 0 && refund >= 0);
        emit log_named_uint(label, gross);
        if (refund != 0) emit log_named_uint(string.concat(label, " refund"), uint64(refund));
    }

    function testConstruction() public {
        address issuer = deploy("Registrar.sol:Registrar", abi.encode(treasury));
        mark("creation");
        DomainRegistry core = Registrar(issuer).registry();
        require(core.registrar() == issuer);
        if (SIDE) {
            address fresh = deploy(LAYER, abi.encode(core));
            mark("layer creation");

            require(fresh.code.length > 0);
        }
        core.catalog().add(1);
        mark("activate");
    }

    function setUp() public override {
        super.setUp();
        if (SIDE) recordsTarget = IRecords(deploy(LAYER, abi.encode(domains)));
        else recordsTarget = IRecords(address(domains));
    }

    function registerOnce(string memory tag, bytes memory label, bool discount) private {
        Registrar.Intent memory request = intent();
        request.label = label;
        request.discounted = discount;
        uint256 payment = discount ? 0.009 ether : 0.01 ether;
        request.ceiling = payment;
        bytes32 key = registrar.digest(buyer, request);
        vm.prank(buyer);
        registrar.commit(key);
        mark(string.concat(tag, " commit"));
        advance(120);
        vm.prank(buyer);
        registrar.reveal{value: payment}(request);
        mark(string.concat(tag, " reveal"));
    }

    function testRegistrationAndReads() public {
        registerOnce("first", "longname", false);
        registerOnce("repeat", "nextname", false);
        bool correct = domains.ownerOf(id) == buyer;
        mark("owner");
        require(correct);
        address resolved = domains.resolve(1, "longname");
        mark("resolve");
        require(resolved == buyer);
        string memory uri = domains.tokenURI(id);
        mark("metadata");
        require(bytes(uri).length > 0);
        vm.prank(buyer);
        registrar.commit(bytes32(uint256(4321)));
        mark("abandon");
        advance(1 days);
        registrar.clearExpired(buyer, bytes32(uint256(4321)));
        mark("cleanup");
    }

    function testDiscount() public {
        token.set(buyer, 1e18);
        registerOnce("discount", "longname", true);
        require(registrar.accrued() == 0.009 ether);
    }

    function pointer(bool second) private pure returns (bytes memory) {
        return abi.encodePacked(hex"e30101701220", second ? sha256("second") : sha256("first"));
    }

    function updateContent(bool second) private {
        bytes memory data = pointer(second);
        if (LEGACY) {
            string memory text = second
                ? "ipfs://bafybeiawgz5kznt2jiaxzdnivokwqlglheegg6apoekn3ifa4dcvmrghyq"
                : "ipfs://bafybeifhsn5wjogkuwhqg4q3w25m6xdyzmrv727a44frxbgntfkbiynary";
            vm.prank(buyer);
            Legacy(address(domains)).setWebsite(id, text);
        } else {
            vm.prank(buyer);
            recordsTarget.setContent(id, 1, data);
        }
    }

    function testContentFirst() public {
        buy(intent(), 0.01 ether);
        updateContent(false);
        mark("content initial");
        updateContent(true);
        mark("content replace");
        if (LEGACY) {
            string memory old = Legacy(address(domains)).website(id);
            mark("content read");
            require(bytes(old).length > 0);
        } else {
            bytes memory saved = recordsTarget.content(id);
            mark("content read");
            require(keccak256(saved) == keccak256(pointer(true)));
            vm.prank(buyer);
            recordsTarget.setPayment(id, 1, operator);
            mark("payment after content");
        }
        domains.ownerOf(id);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        mark("transfer populated");
        if (!LEGACY) {
            require(recordsTarget.payment(id) == address(0) && recordsTarget.content(id).length == 0);
            vm.prank(other);
            recordsTarget.setPayment(id, 2, buyer);
            mark("payment after sale");
            require(recordsTarget.content(id).length == 0);
        }
    }

    function testRecordFootprint() public {
        buy(intent(), 0.01 ether);
        meter.record();
        updateContent(false);
        if (!LEGACY) {
            vm.prank(buyer);
            recordsTarget.setPayment(id, 1, operator);
        }
        (, bytes32[] memory writes) = meter.accesses(address(recordsTarget));
        uint256 count;
        for (uint256 i; i < writes.length; ++i) {
            bool first = true;
            for (uint256 j; j < i; ++j) if (writes[j] == writes[i]) first = false;
            if (first && meter.load(address(recordsTarget), writes[i]) != 0) ++count;
        }
        require(count >= 5 && count <= 6);
        emit log_named_uint("occupied record words", count);
    }

    function testLongPointer() public {
        if (LEGACY) return;
        buy(intent(), 0.01 ether);
        bytes memory key = hex"e50101720024080112205866666666666666666666666666666666666666666666666666666666666666";
        vm.prank(buyer);
        recordsTarget.setContent(id, 1, key);
        mark("IPNS initial");
        require(recordsTarget.content(id).length == 42);
        mark("IPNS read");
        vm.prank(buyer);
        recordsTarget.setContent(id, 1, "");
        mark("content clear");
        require(recordsTarget.content(id).length == 0);
    }

    function testPaymentFirst() public {
        if (LEGACY) return;
        buy(intent(), 0.01 ether);
        require(recordsTarget.payment(id) == address(0));
        mark("payment empty");
        vm.prank(buyer);
        recordsTarget.setPayment(id, 1, operator);
        mark("payment initial");
        vm.prank(buyer);
        recordsTarget.setPayment(id, 1, other);
        mark("payment replace");
        address payee = recordsTarget.payment(id);
        mark("payment read");
        require(payee == other);
        updateContent(false);
        mark("content after payment");
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        bytes memory data = pointer(true);
        vm.prank(other);
        recordsTarget.setContent(id, 2, data);
        mark("content after sale");
        require(recordsTarget.payment(id) == address(0));
    }

    function testTransferControl() public {
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        mark("transfer empty");
        vm.prank(other);
        domains.transferFrom(other, buyer, id);
        mark("transfer back");
        registerOnce("more", "nextname", false);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        mark("transfer retaining name");
        uint256 second = domains.identify(1, "nextname");
        vm.prank(buyer);
        domains.transferFrom(buyer, other, second);
        mark("transfer existing holder");
    }

    function populate(uint256 count) external {
        require(msg.sender == address(this) && count <= 1000);
        for (uint256 i; i < count; ++i) {
            Registrar.Intent memory r = intent();
            r.label = abi.encodePacked(
                "prior", bytes1(uint8(97 + i / 676)), bytes1(uint8(97 + i / 26 % 26)), bytes1(uint8(97 + i % 26))
            );
            buy(r, 0.01 ether);
        }
    }

    function scale(uint256 count, string memory label) private {
        this.populate(count);
        require(domains.balanceOf(buyer) == count);
        uint256 candidate = domains.identify(1, "longname");
        mark(string.concat(label, " identify"));
        (bool exists, bytes memory reason) = address(domains).staticcall(abi.encodeCall(domains.ownerOf, (candidate)));
        mark(string.concat(label, " missing owner"));
        require(
            !exists
                && keccak256(reason) == keccak256(abi.encodeWithSignature("ERC721NonexistentToken(uint256)", candidate))
        );
        registerOnce(label, "longname", false);
        require(domains.resolve(1, "longname") == buyer);
        mark(string.concat(label, " resolve"));
        updateContent(false);
        if (!LEGACY) {
            vm.prank(buyer);
            recordsTarget.setPayment(id, 1, operator);
            require(recordsTarget.payment(id) == operator);
            mark(string.concat(label, " payment"));
            require(recordsTarget.content(id).length == 38);
            mark(string.concat(label, " content"));
        }
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        mark(string.concat(label, " transfer"));
        require(domains.epoch(id) == 2);
    }

    function testScale0() public {
        scale(0, "0");
    }

    function testScale100() public {
        scale(100, "100");
    }

    function testScale1000() public {
        scale(1000, "1000");
    }
}
// END transaction-isolated probes
