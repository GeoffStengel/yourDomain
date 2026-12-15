// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;
import {Harness, Registrar, MockMoop} from "./Fixtures.sol";

// START historical binding and arithmetic regressions
contract RegistrationTest is Harness {
    function testCanonicalAndCatalog() public {
        require(domains.identify(1, "a-2") != domains.identify(2, "a-2"));
        vm.expectRevert();
        catalog.add(1);
        vm.expectRevert();
        catalog.add(4);
        vm.expectRevert();
        domains.identify(3, "abc");
        advance(1 hours);
        catalog.add(3);
        require(domains.identify(3, "abc") != 0);
        string[10] memory bad = ["", "Abc", "-abc", "abc-", "a.b", "xn--foo", "ab cd", unicode"аbc", 'a"b', "a<b"];
        for (uint256 i; i < bad.length; ++i) {
            vm.expectRevert();
            domains.identify(1, bytes(bad[i]));
        }
        vm.expectRevert();
        domains.identify(1, new bytes(64));
        vm.expectRevert();
        registrar.quote(1, "x", false);
        vm.expectRevert();
        registrar.quote(1, "xx", false);
        vm.expectRevert();
        domains.resolve(1, "longname");
        vm.expectRevert();
        domains.issue(1, "longname", buyer);
    }

    function testBindingAndCopy() public {
        Registrar.Intent memory request = intent();
        bytes32 key = submit(request, buyer);
        vm.prank(other);
        registrar.commit(key);
        vm.expectRevert();
        vm.prank(buyer);
        registrar.commit(key);
        advance(119);
        reject(request, buyer, 0.01 ether);
        advance(1);
        reject(request, other, 0.01 ether);
        request.owner = other;
        reject(request, buyer, 0.01 ether);
        request.owner = buyer;
        request.secret = bytes32(uint256(9));
        reject(request, buyer, 0.01 ether);
        request.secret = bytes32(uint256(123));
        request.ceiling++;
        reject(request, buyer, 0.01 ether);
        request.ceiling--;
        request.extension = 2;
        reject(request, buyer, 0.01 ether);
        request.extension = 1;
        request.discounted = true;
        reject(request, buyer, 0.01 ether);
        request.discounted = false;
        request.deadline++;
        reject(request, buyer, 0.01 ether);
        request.deadline--;
        vm.chainId(31338);
        reject(request, buyer, 0.01 ether);
        vm.chainId(31337);
        reject(request, buyer, 0.01 ether - 1);
        reject(request, buyer, 0.01 ether + 1);
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        reject(request, buyer, 0.01 ether);
        require(domains.ownerOf(id) == buyer && registrar.accrued() == 0.01 ether);
    }

    function testForeignRegistrarAndDeadline() public {
        Registrar.Intent memory request = intent();
        bytes32 key = submit(request, buyer);
        setupPair();
        vm.prank(buyer);
        registrar.commit(key);
        advance(120);
        reject(request, buyer, 0.01 ether);
        request.deadline = block.timestamp + 119;
        submit(request, buyer);
        advance(120);
        reject(request, buyer, 0.01 ether);
    }

    function testExpiredRecommit() public {
        Registrar.Intent memory request = intent();
        request.deadline += 1 days;
        submit(request, buyer);
        advance(1 days);
        reject(request, buyer, 0.01 ether);
        buy(request, 0.01 ether);
    }

    function testCompetingReveals() public {
        Registrar.Intent memory request = intent();
        request.owner = other;
        submit(request, other);
        request.owner = buyer;
        buy(request, 0.01 ether);
        request.owner = other;
        reject(request, other, 0.01 ether);
        require(domains.ownerOf(id) == buyer && registrar.accrued() == 0.01 ether);
    }

    function testNoStandardTokenRead() public {
        token.responses(1);
        vm.expectCall(address(token), abi.encodeCall(MockMoop.balanceOf, (buyer)), 0);
        buy(intent(), 0.01 ether);
    }

    function testDiscountFailureRetryAndRepeat() public {
        Registrar.Intent memory request = intent();
        request.discounted = true;
        token.set(buyer, 1 ether);
        submit(request, buyer);
        token.set(buyer, 1 ether - 1);
        advance(120);
        reject(request, buyer, 0.009 ether);
        reject(request, buyer, 0.01 ether);
        token.set(buyer, 1 ether);
        for (uint256 i = 1; i <= 5; ++i) {
            token.responses(i);
            reject(request, buyer, 0.009 ether);
        }
        require(registrar.accrued() == 0);
        token.responses(0);
        vm.prank(buyer);
        registrar.reveal{value: 0.009 ether}(request);
        request.label = "anotherone";
        buy(request, 0.009 ether);
        token.set(buyer, 0);
        require(domains.balanceOf(buyer) == 2 && registrar.accrued() == 0.018 ether);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        require(domains.ownerOf(id) == other);
    }

    function testRates() public {
        uint256[6] memory fees = [uint256(0.5 ether), 0.2 ether, 0.075 ether, 0.04 ether, 0.02 ether, 0.01 ether];
        token.set(buyer, 1 ether);
        bytes memory label = "abc";
        for (uint256 j; j < fees.length; ++j) {
            require(registrar.quote(1, label, false) == fees[j]);
            vm.prank(buyer);
            require(registrar.quote(2, label, true) == fees[j] * 9 / 10);
            label = bytes.concat(label, bytes1("d"));
        }
    }
}
// END historical binding and arithmetic regressions
