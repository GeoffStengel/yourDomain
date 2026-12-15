// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {IPNS, Harness, Vm, Registrar, DomainRegistry, MockMoop} from "./Fixtures.sol";

// START independent pricing, canonical input and economic properties
contract PropertyTest is Harness {
    function testThresholdOnlyAtReveal() public {
        Registrar.Intent memory request = intent();
        request.discounted = true;
        submit(request, buyer);
        advance(120);
        token.set(buyer, 1 ether);
        vm.prank(buyer);
        registrar.reveal{value: 0.009 ether}(request);
        token.set(buyer, 0);
        require(domains.ownerOf(id) == buyer && token.funds(buyer) == 0);
        request.label = "secondname";
        request.owner = other;
        submit(request, other);
        token.set(other, 1 ether);
        advance(120);
        vm.prank(other);
        registrar.reveal{value: 0.009 ether}(request);
        require(token.funds(other) == 1 ether && registrar.accrued() == 0.018 ether);
    }

    function testStoredCommitDeadlineInclusiveAndExpiryExclusive() public {
        Registrar.Intent memory request = intent();
        request.deadline = block.timestamp + 120;
        buy(request, 0.01 ether);
        request = intent();
        request.label = "lastsecond";
        submit(request, buyer);
        advance(1 days - 1);
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        require(domains.balanceOf(buyer) == 2);
    }

    function testNeverRegisterWithheldOrUnknown() public {
        Registrar.Intent memory request = intent();
        request.label = "ab";
        submit(request, buyer);
        advance(120);
        reject(request, buyer, 0.01 ether);
        request.label = "a";
        submit(request, buyer);
        advance(120);
        reject(request, buyer, 0.01 ether);
        require(registrar.accrued() == 0);
        vm.expectRevert();
        registrar.quote(0, "alpha", false);
        vm.expectRevert();
        domains.resolve(1, "a");
        vm.expectRevert();
        domains.resolve(1, "ab");
    }

    function testStalePaymentAndUnrecoverableReceiver() public {
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.setPayment(id, 1, operator);
        address signedRecipient = domains.payment(id);
        vm.prank(buyer);
        domains.safeTransferFrom(buyer, address(treasury), id);
        address nowOwner = domains.ownerOf(id);
        require(domains.payment(id) == address(0));
        // Illustrate two unsafe off-chain choices: a stale payment and a guessed owner.
        require(nowOwner != signedRecipient);
        uint256 beforeBalance = signedRecipient.balance;
        vm.deal(address(this), 2 ether);
        (bool ok,) = signedRecipient.call{value: 1 ether}("");
        require(ok && signedRecipient.balance == beforeBalance + 1 ether);
        (ok,) = nowOwner.call{value: 1 ether}("");
        require(ok && nowOwner.balance == 1 ether);
        (ok,) = nowOwner.call(abi.encodeWithSignature("withdraw(uint256)", 1 ether));
        require(!ok && nowOwner.balance == 1 ether);
    }

    function testFuzzFeeAndIdentity(uint8 rawLength, uint8 symbol, bool extension) public view {
        uint256 length = 3 + uint256(rawLength) % 61;
        bytes memory label = new bytes(length);
        for (uint256 i; i < length; i++) label[i] = bytes1(uint8(97 + symbol % 26));
        uint32 suffix = extension ? 1 : 2;
        uint256[6] memory expected = [uint256(500), 200, 75, 40, 20, 10];
        require(registrar.quote(suffix, label, false) == expected[length >= 8 ? 5 : length - 3] * 1e15);
        require(
            domains.identify(suffix, label)
                == uint256(keccak256(abi.encode(keccak256("YourDomain:TopLevel:v1"), suffix, label)))
        );
    }

    function testFuzzAlphabet(bytes1 candidate) public view {
        bool allowed = (candidate >= "a" && candidate <= "z") || (candidate >= "0" && candidate <= "9");
        (bool ok,) =
            address(domains).staticcall(abi.encodeCall(DomainRegistry.identify, (1, abi.encodePacked(candidate, "ab"))));
        require(ok == allowed);
    }

    function testFuzzCapAndPayment(uint96 amount, uint64 ceiling) public {
        Registrar.Intent memory request = intent();
        request.ceiling = ceiling;
        submit(request, buyer);
        advance(120);
        uint256 value = amount % 3 + 0.01 ether - 1;
        vm.prank(buyer);
        (bool ok,) = address(registrar).call{value: value}(abi.encodeCall(Registrar.reveal, (request)));
        require(ok == (value == 0.01 ether && ceiling >= value));
        require(registrar.accrued() == (ok ? value : 0));
    }

    function testFuzzThreshold(uint64 amount) public {
        token.set(buyer, amount);
        vm.prank(buyer);
        (bool ok, bytes memory result) =
            address(registrar).staticcall(abi.encodeCall(Registrar.quote, (1, "abcde", true)));
        require(ok == (amount >= 1 ether));
        if (ok) require(abi.decode(result, (uint256)) == 0.0675 ether);
    }
}

// END independent pricing, canonical input and economic properties

// START stateful model
contract Lifecycle {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    DomainRegistry immutable registry;
    Registrar immutable registrar;
    address immutable receiver;
    uint256 immutable id;
    address public holder;
    uint256 public generation = 1;
    uint256 public revenue = 0.01 ether;
    uint256 public paid;
    uint256 public extraNames;
    bool public published;

    constructor(Registrar source, uint256 tokenId, address initial) {
        registrar = source;
        registry = source.registry();
        receiver = source.treasury();
        id = tokenId;
        holder = initial;
    }

    function move(uint8 index, bool approved) external {
        address next = address(uint160(10000 + uint256(index) % 4));
        address caller = holder;
        if (approved) {
            caller = address(9999);
            vm.prank(holder);
            registry.approve(caller, id);
        }
        vm.prank(caller);
        registry.transferFrom(holder, next, id);
        holder = next;
        generation++;
        published = false;
    }

    function write(bool clear) external {
        vm.prank(holder);
        registry.setContent(id, generation, clear ? bytes("") : IPNS);
        published = !clear;
    }

    function unauthorized() external {
        vm.prank(address(7777));
        (bool ok,) = address(registry).call(abi.encodeCall(DomainRegistry.issue, (1, "hidden", address(7777))));
        require(!ok);
        vm.prank(address(7777));
        (ok,) = address(registry)
            .call(abi.encodeWithSignature("transferFrom(address,address,uint256)", holder, address(7777), id));
        require(!ok);
    }

    function withdraw(uint96 amount) external {
        uint256 left = revenue - paid;
        if (left == 0) return;
        uint256 value = uint256(amount) % left + 1;
        vm.prank(receiver);
        registrar.withdraw(value);
        paid += value;
    }

    uint256 public pendingSince;

    function maintain(uint32 delay, bool reclaim) external {
        vm.warp(block.timestamp + uint256(delay) % 100000);
        vm.roll(block.number + 1);
        bool expired = pendingSince != 0 && block.timestamp >= pendingSince + 86400;
        bytes32 key = bytes32(uint256(42));
        if (reclaim) {
            (bool ok,) = address(registrar).call(abi.encodeCall(Registrar.clearExpired, (address(this), key)));
            require(ok == expired);
            if (ok) pendingSince = 0;
        } else {
            (bool ok,) = address(registrar).call(abi.encodeCall(Registrar.commit, (key)));
            require(ok == (expired || pendingSince == 0));
            if (ok) pendingSince = block.timestamp;
        }
    }

    function register(bool discount) external {
        extraNames++;
        bytes memory label =
            abi.encodePacked("fixture", bytes1(uint8(97 + extraNames / 26)), bytes1(uint8(97 + extraNames % 26)));
        address payer = address(8888);
        Registrar.Intent memory request =
            Registrar.Intent(2, label, payer, bytes32(extraNames), discount, 0.01 ether, block.timestamp + 200);
        bytes32 key = registrar.digest(payer, request);
        vm.prank(payer);
        registrar.commit(key);
        vm.warp(block.timestamp + 120);
        vm.roll(block.number + 1);
        vm.deal(payer, 1 ether);
        MockMoop(registrar.moop()).set(payer, discount ? 1e18 : 0);
        uint256 price = discount ? 0.009 ether : 0.01 ether;
        vm.prank(payer);
        registrar.reveal{value: price}(request);
        require(registry.resolve(2, label) == payer);
        revenue += price;
    }
}

contract StatefulTest is Harness {
    Lifecycle handler;

    function setUp() public override {
        super.setUp();
        buy(intent(), 0.01 ether);
        handler = new Lifecycle(registrar, id, buyer);
    }

    function targetContracts() public view returns (address[] memory list) {
        list = new address[](1);
        list[0] = address(handler);
    }

    function invariantOwnershipRecordsAndLedger() public view {
        (uint64 timestamp, uint64 height) = registrar.pending(address(handler), bytes32(uint256(42)));
        require(timestamp == handler.pendingSince() && (height == 0) == (timestamp == 0));
        require(domains.ownerOf(id) == handler.holder());
        require(domains.resolve(1, "longname") == handler.holder());
        require(domains.epoch(id) == handler.generation());
        require(domains.getApproved(id) == address(0));
        require((domains.content(id).length != 0) == handler.published());
        require(domains.balanceOf(address(8888)) == handler.extraNames());
        require(registrar.accrued() + handler.paid() == handler.revenue());
        require(address(registrar).balance == registrar.accrued());
        require(address(treasury).balance == handler.paid());
    }
}
// END stateful model
