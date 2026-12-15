// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {IPFS, Harness, Registrar, MockMoop} from "./Fixtures.sol";

// START opening and reclamation boundaries
contract OpeningTest is Harness {
    function testPublicOpeningAndSameBlockRejected() public {
        vm.warp(catalog.thirdOpening() - 1);
        vm.expectRevert(bytes("too early"));
        vm.prank(other);
        catalog.add(3);
        vm.expectRevert();
        catalog.add(4);
        advance(1);
        vm.prank(operator);
        catalog.add(3);
        uint256 opening = block.number;
        Registrar.Intent memory request = intent();
        request.extension = 3;
        submit(request, buyer);
        advance(120);
        vm.expectRevert(bytes("before opening"));
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        vm.expectRevert();
        catalog.add(3);
        require(catalog.activatedAtBlock(3) == opening);
        request.secret = bytes32(uint256(2));
        submit(request, buyer);
        advance(119);
        reject(request, buyer, 0.01 ether);
        advance(1);
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        require(domains.resolve(3, request.label) == buyer);
    }

    function testFirstEligibleBlockCompetition() public {
        advance(1 hours);
        catalog.add(3);
        advance(1);
        Registrar.Intent memory a = intent();
        a.extension = 3;
        Registrar.Intent memory b = intent();
        b.extension = 3;
        b.owner = other;
        b.discounted = true;
        submit(a, buyer);
        bytes32 loser = submit(b, other);
        token.set(other, 1e18);
        advance(120);
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(a);
        vm.expectRevert(bytes("taken"));
        vm.prank(other);
        registrar.reveal{value: 0.009 ether}(b);
        (uint64 pending,) = registrar.pending(other, loser);
        require(pending != 0 && registrar.accrued() == 0.01 ether && domains.resolve(3, a.label) == buyer);
    }

    function testOnlyExpiredKeyCleared() public {
        Registrar.Intent memory request = intent();
        bytes32 key = submit(request, buyer);
        advance(1 days - 1);
        vm.prank(other);
        registrar.commit(key);
        vm.expectRevert(bytes("not expired"));
        registrar.clearExpired(buyer, key);
        advance(1);
        reject(request, buyer, 0.01 ether);
        vm.prank(operator);
        registrar.clearExpired(buyer, key);
        (uint64 timestamp, uint64 height) = registrar.pending(buyer, key);
        require(timestamp == 0 && height == 0);
        (, height) = registrar.pending(other, key);
        require(height != 0);
        vm.expectRevert(bytes("not expired"));
        registrar.clearExpired(buyer, key);
        vm.expectRevert(bytes("not expired"));
        registrar.clearExpired(other, key);
    }

    function testFuzzCleanupRace(uint32 delay, bool cleanupFirst) public {
        Registrar.Intent memory request = intent();
        request.deadline = type(uint256).max;
        bytes32 key = submit(request, buyer);
        advance(1 days + uint256(delay));
        if (cleanupFirst) registrar.clearExpired(buyer, key);
        vm.prank(buyer);
        registrar.commit(key);
        vm.expectRevert(bytes("not expired"));
        vm.prank(other);
        registrar.clearExpired(buyer, key);
        advance(119);
        reject(request, buyer, 0.01 ether);
        advance(1);
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        require(domains.ownerOf(id) == buyer);
    }
}

// END opening and reclamation boundaries

// START fixed authority and input boundaries
contract PolicyTest is Harness {
    function construct(address receiver) external {
        deploy("Registrar.sol:Registrar", abi.encode(receiver));
    }

    function testDeploymentGuardsAndPolicy() public {
        vm.expectRevert();
        this.construct(address(0));
        vm.chainId(1);
        vm.expectRevert();
        this.construct(address(treasury));
        vm.chainId(31337);
        require(registrar.moop() == 0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0);
        require(registrar.discountBps() == 1000 && registrar.minimumMoopBalance() == 1e18);
        require(domains.registrar() == address(registrar) && address(registrar.registry()) == address(domains));
        (bool ok,) = address(domains).call(abi.encodeWithSignature("setRegistrar(address)", other));
        require(!ok);
        (ok,) = address(registrar).call(abi.encodeWithSignature("setMoop(address)", other));
        require(!ok);
        (ok,) = address(registrar).call(abi.encodeWithSignature("setDiscountBps(uint16)", 2000));
        require(!ok);
    }

    function testAbsentTokenNoRepricingOrStandardDependency() public {
        vm.etch(address(token), hex"");
        Registrar.Intent memory request = intent();
        request.discounted = true;
        submit(request, buyer);
        advance(120);
        reject(request, buyer, 0.009 ether);
        reject(request, buyer, 0.01 ether);
        vm.expectCall(address(token), abi.encodeWithSelector(MockMoop.balanceOf.selector), 0);
        require(registrar.quote(1, request.label, false) == 0.01 ether);
        buy(intent(), 0.01 ether);
    }

    function testPayerThresholdGiftAndNoContinuedOwnership() public {
        Registrar.Intent memory request = intent();
        request.owner = other;
        request.discounted = true;
        token.set(other, 1e18);
        submit(request, buyer);
        advance(120);
        token.set(buyer, 1e18 - 1);
        reject(request, buyer, 0.009 ether);
        token.set(buyer, 1e18 + 1);
        vm.prank(buyer);
        registrar.reveal{value: 0.009 ether}(request);
        require(token.funds(buyer) == 1e18 + 1);
        token.set(other, 0);
        token.set(buyer, 0);
        token.responses(5);
        vm.expectCall(address(token), abi.encodeWithSelector(MockMoop.balanceOf.selector), 0);
        vm.prank(other);
        domains.setApprovalForAll(operator, true);
        vm.prank(operator);
        domains.transferFrom(other, buyer, id);
        require(domains.ownerOf(id) == buyer && registrar.accrued() == 0.009 ether);
    }

    function testFuzzRecordAndMetadataIsolation(bytes1 candidate) public {
        buy(intent(), 0.01 ether);
        bytes32 art = keccak256(bytes(domains.tokenURI(id)));
        bytes memory pointer = IPFS;
        pointer[37] = candidate;
        vm.prank(buyer);
        domains.setContent(id, 1, pointer);
        require(keccak256(domains.content(id)) == keccak256(pointer));
        require(art == keccak256(bytes(domains.tokenURI(id))));
    }
}
// END fixed authority and input boundaries
