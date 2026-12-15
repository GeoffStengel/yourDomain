// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {IPFS, IPNS, Harness, Registrar, MockMoop, Custody} from "./Fixtures.sol";
import {Identity} from "../src/DomainRegistry.sol";

// START bounded in-memory fixtures. All names are synthetic and local.
contract ScaleTest is Harness {
    event log_named_uint(string key, uint256 value);

    function sample(uint256 i) private view returns (Registrar.Intent memory request) {
        request = intent();
        request.label = abi.encodePacked(
            "scale", bytes1(uint8(97 + i / 676)), bytes1(uint8(97 + (i / 26) % 26)), bytes1(uint8(97 + i % 26))
        );
        request.secret = bytes32(i + 1);
    }

    function seedRegistry(uint256 count) external {
        require(msg.sender == address(this) && count <= 1000);
        for (uint256 i; i < count; ++i) buy(sample(i), 0.01 ether);
        require(domains.balanceOf(buyer) == count);
    }

    // Separate frames keep memory expansion from the fixture loop out of each sample.
    function benchmark(uint256 count) private {
        this.seedRegistry(count);
        uint256 first = domains.identify(1, "scaleaaa");
        emit log_named_uint("prior names", count);
        uint256 start = gasleft();
        address owner = domains.resolve(1, "scaleaaa");
        emit log_named_uint("resolve", start - gasleft());
        require(owner == buyer);
        start = gasleft();
        uint256 freeId = domains.identify(1, "nextname");
        (bool exists, bytes memory revertData) =
            address(domains).staticcall(abi.encodeWithSignature("ownerOf(uint256)", freeId));
        emit log_named_uint("identify plus missing owner", start - gasleft());
        require(
            !exists
                && keccak256(revertData)
                    == keccak256(abi.encodeWithSignature("ERC721NonexistentToken(uint256)", freeId))
        );
        start = gasleft();
        string memory metadata = domains.tokenURI(first);
        emit log_named_uint("metadata", start - gasleft());
        require(bytes(metadata).length > 0);

        Registrar.Intent memory next = intent();
        bytes32 key = registrar.digest(buyer, next);
        vm.prank(buyer);
        start = gasleft();
        registrar.commit(key);
        emit log_named_uint("commit", start - gasleft());
        advance(120);
        vm.prank(buyer);
        start = gasleft();
        registrar.reveal{value: 0.01 ether}(next);
        emit log_named_uint("reveal", start - gasleft());
        vm.prank(buyer);
        start = gasleft();
        domains.transferFrom(buyer, other, first);
        emit log_named_uint("transfer", start - gasleft());
        require(domains.ownerOf(first) == other && domains.balanceOf(buyer) == count);
        require(registrar.accrued() == (count + 1) * 0.01 ether);
    }

    function testScaleOne() public {
        benchmark(1);
    }

    function testScaleHundred() public {
        benchmark(100);
    }

    function testScaleThousand() public {
        benchmark(1000);
    }

    // END bounded in-memory fixtures

    // START same-height ordering and abandoned entries
    function testDistinctSameHeightReverseOrder() public {
        uint256 height = block.number;
        Registrar.Intent[32] memory requests;
        for (uint256 i; i < 32; ++i) {
            address payer = address(uint160(4000 + i));
            vm.deal(payer, 1 ether);
            Registrar.Intent memory request = sample(i);
            request.owner = payer;
            requests[i] = request;
            submit(request, payer);
        }
        require(block.number == height && registrar.accrued() == 0);
        advance(120);
        for (uint256 i = 32; i > 0; --i) {
            address payer = address(uint160(3999 + i));
            Registrar.Intent memory request = requests[i - 1];
            vm.prank(payer);
            registrar.reveal{value: 0.01 ether}(request);
            require(domains.resolve(1, request.label) == payer);
        }
        require(block.number == height + 1 && registrar.accrued() == 0.32 ether);
        require(address(registrar).balance == 0.32 ether);
    }

    function race(bool lastWins) private {
        Registrar.Intent memory a = intent();
        Registrar.Intent memory b = intent();
        b.owner = other;
        b.secret = bytes32(uint256(456));
        bytes32 aKey = submit(a, buyer);
        bytes32 bKey = submit(b, other);
        advance(120);
        address winner = lastWins ? other : buyer;
        address loser = lastWins ? buyer : other;
        vm.prank(winner);
        registrar.reveal{value: 0.01 ether}(lastWins ? b : a);
        reject(lastWins ? a : b, loser, 0.01 ether);
        (uint64 remaining,) = registrar.pending(loser, lastWins ? aKey : bKey);
        (uint64 cleared,) = registrar.pending(winner, lastWins ? bKey : aKey);
        require(remaining != 0 && cleared == 0 && domains.ownerOf(id) == winner);
        require(registrar.accrued() == 0.01 ether && address(registrar).balance == 0.01 ether);
        require(registrar.quote(1, "longname", false) == 0.01 ether);
    }

    function testEarlierCommitWinsIfFirstReveal() public {
        race(false);
    }

    function testLaterCommitWinsIfFirstReveal() public {
        race(true);
    }

    function testAbandonedCommitments() public {
        Registrar.Intent memory request = intent();
        request.deadline += 1 days;
        bytes32 key = submit(request, buyer);
        for (uint256 i = 1; i <= 256; i++) {
            vm.prank(other);
            registrar.commit(bytes32(i));
        }
        advance(1 days);
        reject(request, buyer, 0.01 ether);
        for (uint256 i = 1; i <= 256; i++) {
            (uint64 old,) = registrar.pending(other, bytes32(i));
            require(old != 0 && old + 1 days == block.timestamp);
        }
        (uint64 beforeTime,) = registrar.pending(buyer, key);
        buy(request, 0.01 ether);
        (uint64 afterTime,) = registrar.pending(buyer, key);
        (uint64 unrelated,) = registrar.pending(other, bytes32(uint256(128)));
        require(beforeTime != 0 && afterTime == 0 && unrelated == beforeTime);
        require(registrar.accrued() == 0.01 ether && domains.ownerOf(id) == buyer);
    }

    function testPreActivationDigestRejected() public {
        Registrar.Intent memory request = intent();
        request.extension = 3;
        vm.expectRevert();
        domains.identify(3, request.label);
        bytes32 key = keccak256(
            abi.encode(
                keccak256("YourDomain:Commit:v1"),
                block.chainid,
                address(registrar),
                address(domains),
                Identity.tokenId(3, request.label),
                buyer,
                request.owner,
                request.secret,
                request.discounted,
                request.ceiling,
                request.deadline
            )
        );
        vm.prank(buyer);
        registrar.commit(key);
        advance(1 hours);
        catalog.add(3);
        require(key == registrar.digest(buyer, request));
        vm.expectRevert(bytes("before opening"));
        vm.prank(buyer);
        registrar.reveal{value: 0.01 ether}(request);
        require(registrar.accrued() == 0);
        advance(1);
        request.secret = bytes32(uint256(999));
        buy(request, 0.01 ether);
        require(domains.resolve(3, request.label) == buyer);
    }

    // END same-height ordering and abandoned entries

    // START post-sale independence
    function testIndependentSalePrice() public {
        buy(intent(), 0.01 ether);
        token.responses(1);
        vm.expectCall(address(token), abi.encodeWithSelector(MockMoop.balanceOf.selector), 0);
        vm.prank(buyer);
        domains.setApprovalForAll(address(this), true);
        uint256 sale = 0.37 ether;
        uint256 sellerBalance = buyer.balance;
        uint256 purchaserBalance = other.balance;
        vm.prank(other);
        (bool paid,) = buyer.call{value: sale}("");
        require(paid);
        domains.transferFrom(buyer, other, id);
        require(buyer.balance == sellerBalance + sale && other.balance + sale == purchaserBalance);
        require(domains.ownerOf(id) == other && registrar.accrued() == 0.01 ether);
    }

    function testDiscountedResaleAndCustodyDuringOutage() public {
        token.set(buyer, 1 ether);
        Registrar.Intent memory request = intent();
        request.discounted = true;
        buy(request, 0.009 ether);
        token.set(buyer, 0);
        token.responses(1);
        Custody escrow = new Custody();
        vm.expectCall(address(token), abi.encodeWithSelector(MockMoop.balanceOf.selector), 0);
        vm.prank(buyer);
        domains.setContent(id, 1, IPFS);
        vm.prank(buyer);
        domains.setPayment(id, 1, other);
        vm.prank(buyer);
        domains.approve(operator, id);
        vm.prank(operator);
        domains.safeTransferFrom(buyer, address(escrow), id);
        require(domains.payment(id) == address(0));
        require(domains.resolve(1, "longname") == address(escrow) && domains.content(id).length == 0);
        vm.deal(address(this), 1);
        (bool paid,) = address(escrow).call{value: 1}("");
        require(!paid);
        // Model an authorized escrow release, not a feature of the receiver fixture.
        vm.prank(address(escrow));
        domains.setApprovalForAll(operator, true);
        vm.prank(operator);
        domains.safeTransferFrom(address(escrow), other, id);
        vm.prank(other);
        domains.setContent(id, 3, IPNS);
        require(domains.payment(id) == address(0));
        require(domains.resolve(1, "longname") == other && domains.epoch(id) == 3);
        require(keccak256(domains.content(id)) == keccak256(IPNS));
        require(registrar.accrued() == 0.009 ether && address(registrar).balance == 0.009 ether);
        require(domains.getApproved(id) == address(0));
    }
    // END post-sale independence
}
