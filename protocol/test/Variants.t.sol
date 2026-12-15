// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;
import {Harness, Registrar, DomainRegistry} from "./Fixtures.sol";
import {Reader, ReaderChoice} from "../src/experiments/Comparisons.sol";

// START business role limits
contract VariantTest is Harness {
    function testReadersAndDuplicateMigrationRisk() public {
        buy(intent(), 0.01 ether);
        DomainRegistry original = domains;
        ReaderChoice choice = new ReaderChoice();
        Reader first = new Reader(original);
        vm.prank(buyer);
        choice.choose(first);
        Reader second = new Reader(original);
        vm.prank(buyer);
        choice.choose(second);
        require(choice.selected(buyer).owner(id) == buyer);
        vm.expectRevert();
        vm.prank(address(second));
        domains.issue(1, "newname", other);
        setupPair();
        Registrar.Intent memory request = intent();
        request.owner = other;
        buy(request, 0.01 ether);
        require(original.ownerOf(id) == buyer && domains.ownerOf(id) == other);
    }
}
// END business role limits
