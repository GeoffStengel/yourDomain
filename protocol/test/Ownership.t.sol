// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {IPFS, IPNS, Harness, Registrar, Receiver, Custody, Vault} from "./Fixtures.sol";

// START ownership, payment and epoch checks
contract OwnershipTest is Harness {
    function testTransferAndReacquisition() public {
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.setContent(id, 1, IPFS);
        vm.prank(buyer);
        domains.approve(operator, id);
        vm.expectRevert();
        vm.prank(operator);
        domains.setContent(id, 1, IPNS);
        vm.prank(operator);
        domains.transferFrom(buyer, other, id);
        require(domains.getApproved(id) == address(0) && domains.content(id).length == 0);
        vm.expectRevert();
        vm.prank(operator);
        domains.transferFrom(other, buyer, id);
        vm.expectRevert();
        vm.prank(buyer);
        domains.setContent(id, 2, IPNS);
        vm.prank(other);
        domains.setApprovalForAll(operator, true);
        vm.prank(operator);
        domains.safeTransferFrom(other, buyer, id);
        require(domains.epoch(id) == 3 && domains.content(id).length == 0);
        vm.prank(buyer);
        domains.setContent(id, 3, IPNS);
        vm.prank(buyer);
        domains.transferFrom(buyer, buyer, id);
        require(domains.epoch(id) == 4 && domains.content(id).length == 0);
        vm.expectRevert();
        vm.prank(buyer);
        domains.transferFrom(buyer, address(0), id);
        vm.expectRevert();
        vm.prank(buyer);
        domains.transferFrom(buyer, address(domains), id);
        advance(36500 days);
        require(domains.resolve(1, "longname") == buyer);
    }

    function testCallbackRollbackAndOnward() public {
        Receiver wallet = new Receiver();
        wallet.configure(true, address(0), registrar, "");
        Registrar.Intent memory request = intent();
        request.owner = address(wallet);
        submit(request, buyer);
        advance(120);
        reject(request, buyer, 0.01 ether);
        require(registrar.accrued() == 0 && domains.epoch(id) == 0);
        Registrar.Intent memory nested = intent();
        nested.label = "reentrant";
        submit(nested, address(wallet));
        advance(120);
        vm.deal(address(wallet), 1 ether);
        wallet.configure(false, other, registrar, abi.encodeCall(Registrar.reveal, (nested)));
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        require(domains.ownerOf(id) == other && domains.epoch(id) == 2 && wallet.attempted());
        require(registrar.accrued() == 0.01 ether);
    }

    function testTransferCallback() public {
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.setContent(id, 1, IPNS);
        vm.prank(buyer);
        domains.approve(other, id);
        vm.expectRevert();
        vm.prank(buyer);
        domains.safeTransferFrom(buyer, address(token), id);
        require(domains.epoch(id) == 1 && domains.getApproved(id) == other);
        Receiver wallet = new Receiver();
        vm.prank(other);
        domains.safeTransferFrom(buyer, address(wallet), id);
        require(domains.epoch(id) == 2);
    }

    function testRecordsAndArt() public {
        buy(intent(), 0.01 ether);
        bytes32 beforeHash = keccak256(bytes(domains.tokenURI(id)));
        vm.prank(buyer);
        domains.setContent(id, 1, IPNS);
        require(domains.content(id).length == 42);
        vm.expectRevert();
        vm.prank(buyer);
        domains.setContent(id, 1, bytes.concat(IPNS, hex"00"));
        vm.prank(buyer);
        domains.setContent(id, 1, "");
        require(domains.content(id).length == 0);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        require(keccak256(bytes(domains.tokenURI(id))) == beforeHash);
        vm.expectRevert();
        domains.tokenURI(id + 1);
    }

    function testPaymentRaceCustodyAndMultisig() public {
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.setPayment(id, 1, operator);
        address cached = domains.payment(id);
        Vault wallet = new Vault(buyer, other);
        vm.prank(buyer);
        domains.safeTransferFrom(buyer, address(wallet), id);
        require(domains.ownerOf(id) == address(wallet) && domains.payment(id) == address(0));
        // Model an explicit action by a capable custodian, never an automatic fallback.
        vm.prank(address(wallet));
        domains.setPayment(id, 2, address(wallet));
        address fresh = domains.payment(id);
        require(cached != fresh && fresh == address(wallet));
        vm.deal(address(this), 2 ether);
        (bool ok,) = fresh.call{value: 1 ether}("");
        require(ok);
        vm.prank(buyer);
        wallet.approvePayment(other, 1 ether);
        vm.expectRevert();
        vm.prank(buyer);
        wallet.pay(payable(other), 1 ether);
        vm.prank(other);
        wallet.pay(payable(other), 1 ether);
        Custody escrow = new Custody();
        vm.prank(address(wallet));
        domains.safeTransferFrom(address(wallet), address(escrow), id);
        require(domains.payment(id) == address(0));
        fresh = domains.ownerOf(id);
        require(fresh == address(escrow));
        (ok,) = fresh.call{value: 1 ether}("");
        require(!ok);
        token.set(fresh, 1 ether);
        require(token.funds(fresh) == 1 ether && registrar.accrued() == 0.01 ether);
    }

    function testTreasuryIsolation() public {
        treasury.configure(true, address(0), registrar, "");
        buy(intent(), 0.01 ether);
        vm.deal(address(registrar), 2 ether);
        vm.expectRevert();
        registrar.withdraw(1);
        vm.expectRevert();
        vm.prank(address(treasury));
        registrar.withdraw(0.02 ether);
        vm.expectRevert();
        vm.prank(address(treasury));
        registrar.withdraw(1);
        require(registrar.accrued() == 0.01 ether);
        treasury.configure(false, address(0), registrar, abi.encodeCall(Registrar.withdraw, (1)));
        vm.prank(address(treasury));
        registrar.withdraw(0.005 ether);
        require(treasury.attempted() && registrar.accrued() == 0.005 ether);
        require(address(registrar).balance == 1.995 ether);
        vm.deal(address(this), 1 ether);
        (bool ok,) = address(registrar).call{value: 1}("");
        require(!ok);
    }
}
// END ownership, payment and epoch checks
