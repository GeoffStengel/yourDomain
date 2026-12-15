// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

import {Harness, IPFS, IERC721Receiver, DomainRegistry} from "./Fixtures.sol";

// START synthetic zero caller. No wallet or live-chain reachability is assumed.
contract SenderBoundaryTest is Harness {
    function testZeroCallerCannotCreateTransferAuthority() public {
        buy(intent(), 0.01 ether);
        vm.expectRevert();
        vm.prank(address(0));
        domains.approve(other, id);
        vm.expectRevert();
        vm.prank(address(0));
        domains.setApprovalForAll(other, true);
        require(domains.getApproved(id) == address(0) && !domains.isApprovedForAll(address(0), other));
    }

    function testZeroCallerCannotTransferWhenAnotherAccountIsApproved() public {
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.approve(operator, id);
        vm.prank(buyer);
        domains.setPayment(id, 1, other);
        vm.prank(buyer);
        domains.setContent(id, 1, IPFS);

        vm.expectRevert();
        vm.prank(address(0));
        domains.transferFrom(buyer, other, id);
        require(domains.ownerOf(id) == buyer && domains.getApproved(id) == operator);
        require(domains.epoch(id) == 1 && domains.payment(id) == other);
        require(keccak256(domains.content(id)) == keccak256(IPFS));
    }

    function testZeroCallerCannotTransferWithoutAnyApproval() public {
        buy(intent(), 0.01 ether);
        vm.expectRevert();
        vm.prank(address(0));
        domains.safeTransferFrom(buyer, other, id);
        require(domains.ownerOf(id) == buyer && domains.epoch(id) == 1);
    }

    function testZeroCallerCannotTransferAnUnissuedId() public {
        vm.expectRevert();
        vm.prank(address(0));
        domains.safeTransferFrom(address(0), other, id, "");
        require(domains.epoch(id) == 0 && domains.balanceOf(other) == 0);
    }
}

// END synthetic zero caller

// START a final receiver may intentionally write fresh state before returning
contract RetainingReceiver is IERC721Receiver {
    function onERC721Received(address, address, uint256 tokenId, bytes calldata data) external returns (bytes4) {
        DomainRegistry registry = DomainRegistry(msg.sender);
        require(registry.ownerOf(tokenId) == address(this) && registry.getApproved(tokenId) == address(0));
        require(registry.payment(tokenId) == address(0) && registry.content(tokenId).length == 0);
        registry.setPayment(tokenId, registry.epoch(tokenId), address(this));
        registry.approve(abi.decode(data, (address)), tokenId);
        return this.onERC721Received.selector;
    }
}

contract CallbackBoundaryTest is Harness {
    function testFreshCallbackStateSurvivesButCannotReviveTheSibling() public {
        buy(intent(), 0.01 ether);
        RetainingReceiver receiver = new RetainingReceiver();
        vm.prank(buyer);
        domains.setContent(id, 1, IPFS);
        vm.prank(buyer);
        domains.setPayment(id, 1, buyer);
        vm.prank(buyer);
        domains.approve(operator, id);
        vm.prank(operator);
        domains.safeTransferFrom(buyer, address(receiver), id, abi.encode(other));
        require(domains.epoch(id) == 2 && domains.getApproved(id) == other);
        require(domains.payment(id) == address(receiver) && domains.content(id).length == 0);
        vm.expectRevert();
        vm.prank(other);
        domains.setContent(id, 2, IPFS);
        vm.prank(other);
        domains.transferFrom(address(receiver), buyer, id);
        require(domains.epoch(id) == 3 && domains.ownerOf(id) == buyer && domains.getApproved(id) == address(0));
        require(domains.payment(id) == address(0) && domains.content(id).length == 0);
    }
}
// END a final receiver may intentionally write fresh state before returning
