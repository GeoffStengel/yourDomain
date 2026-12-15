// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {IPFS, IPNS, Harness, Registrar, DomainRegistry, MockMoop, IERC721Receiver} from "./Fixtures.sol";

// START external transfer, durable approval and callback regressions
contract ForwardingHolder is IERC721Receiver {
    function onERC721Received(address, address from, uint256 tokenId, bytes calldata payload)
        external
        returns (bytes4)
    {
        DomainRegistry registry = DomainRegistry(msg.sender);
        require(registry.ownerOf(tokenId) == address(this) && registry.getApproved(tokenId) == address(0));
        require(registry.content(tokenId).length == 0 && registry.payment(tokenId) == address(0));
        uint256 generation = registry.epoch(tokenId);
        registry.setContent(tokenId, generation, IPNS);
        registry.setPayment(tokenId, generation, from);
        registry.approve(from, tokenId);
        registry.safeTransferFrom(address(this), abi.decode(payload, (address)), tokenId);
        return this.onERC721Received.selector;
    }
}

contract TransferReviewTest is Harness {
    function testSafeWithDataAndNestedTransferClearsIntermediateState() public {
        buy(intent(), 0.01 ether);
        bytes32 nameHash = keccak256(bytes(domains.fullName(id)));
        bytes32 art = keccak256(bytes(domains.tokenURI(id)));
        ForwardingHolder holder = new ForwardingHolder();
        vm.prank(buyer);
        domains.setContent(id, 1, IPFS);
        vm.prank(buyer);
        domains.approve(operator, id);
        vm.prank(operator);
        domains.safeTransferFrom(buyer, address(holder), id, abi.encode(other));
        require(domains.epoch(id) == 3 && domains.ownerOf(id) == other && domains.getApproved(id) == address(0));
        require(domains.identify(1, "longname") == id && keccak256(bytes(domains.fullName(id))) == nameHash);
        require(
            domains.payment(id) == address(0) && domains.content(id).length == 0
                && keccak256(bytes(domains.tokenURI(id))) == art
        );
        vm.expectRevert();
        vm.prank(buyer);
        domains.transferFrom(other, buyer, id);
        vm.expectRevert();
        vm.prank(address(holder));
        domains.setContent(id, 3, IPNS);
    }

    function testExistingOperatorOfRecipientCanBePreviousOwner() public {
        buy(intent(), 0.01 ether);
        vm.prank(other);
        domains.setApprovalForAll(buyer, true);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        require(domains.getApproved(id) == address(0));
        vm.expectRevert();
        vm.prank(buyer);
        domains.setContent(id, 2, IPNS);
        // ERC-721 account-wide grant by the recipient predates acquisition.
        vm.prank(buyer);
        domains.transferFrom(other, buyer, id);
        require(domains.ownerOf(id) == buyer && domains.epoch(id) == 3);
        vm.prank(other);
        domains.setApprovalForAll(buyer, false);
        vm.prank(buyer);
        domains.safeTransferFrom(buyer, other, id);
        vm.expectRevert();
        vm.prank(buyer);
        domains.transferFrom(other, buyer, id);
    }

    function testPriorOperatorScopeOnRoundTripAndSelfTransfer() public {
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.setApprovalForAll(operator, true);
        vm.prank(buyer);
        domains.approve(other, id);
        vm.prank(buyer);
        domains.setContent(id, 1, IPNS);
        vm.prank(operator);
        domains.safeTransferFrom(buyer, buyer, id, "");
        require(domains.getApproved(id) == address(0) && domains.content(id).length == 0);
        vm.prank(operator);
        domains.transferFrom(buyer, other, id);
        vm.expectRevert();
        vm.prank(operator);
        domains.transferFrom(other, buyer, id);
        vm.prank(other);
        domains.transferFrom(other, buyer, id);
        vm.prank(operator);
        domains.transferFrom(buyer, other, id);
        require(domains.ownerOf(id) == other && domains.epoch(id) == 5);
    }

    function testLegacyTextIsRejected() public {
        buy(intent(), 0.01 ether);
        vm.expectRevert();
        vm.prank(buyer);
        domains.setContent(id, 1, "ipfs://a");
        vm.expectRevert();
        vm.prank(buyer);
        domains.setContent(id, 1, "ipns://a");
        require(domains.content(id).length == 0);
    }
}

// END external transfer, durable approval and callback regressions

// START zero adoption and inactivity on the existing disposable harness
contract DormancyTest is Harness {
    function resume(uint256 yearsIdle) private {
        require(registrar.accrued() == 0 && address(registrar).balance == 0);
        treasury.configure(true, address(0), registrar, "");
        token.responses(1);
        vm.expectCall(address(token), abi.encodeWithSelector(MockMoop.balanceOf.selector), 0);
        advance(yearsIdle * 365 days);
        require(registrar.accrued() == 0 && domains.balanceOf(buyer) == 0);
        buy(intent(), 0.01 ether);
        vm.prank(buyer);
        domains.setContent(id, 1, IPFS);
        vm.prank(buyer);
        domains.setPayment(id, 1, operator);
        Registrar.Intent memory abandoned = intent();
        abandoned.label = "abandoned";
        bytes32 key = submit(abandoned, buyer);
        advance(yearsIdle * 365 days);
        reject(abandoned, buyer, 0.01 ether);
        require(domains.resolve(1, "longname") == buyer && domains.content(id).length != 0);
        require(bytes(domains.tokenURI(id)).length > 0 && domains.payment(id) == operator);
        vm.prank(other);
        registrar.clearExpired(buyer, key);
        vm.prank(buyer);
        domains.transferFrom(buyer, other, id);
        require(domains.content(id).length == 0);
        vm.prank(other);
        domains.setContent(id, 2, IPNS);
        require(domains.payment(id) == address(0));
        require(domains.resolve(1, "longname") == other && registrar.accrued() == 0.01 ether);
    }

    function testOneYear() public {
        resume(1);
    }

    function testFiveYears() public {
        resume(5);
    }

    function testTenYears() public {
        resume(10);
    }

    function testTwentyFiveYears() public {
        resume(25);
    }
}

// END zero adoption and inactivity

// START same-operation call-frame samples, separate from receipts
contract ReviewScaleTest is Harness {
    event log_named_uint(string key, uint256 value);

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

    function measure(uint256 count, bool maximum) private {
        this.populate(count);
        require(domains.balanceOf(buyer) == count);
        emit log_named_uint("prior", count);
        uint256 start = gasleft();
        string memory suffix = catalog.suffix(1);
        emit log_named_uint("catalog", start - gasleft());
        require(bytes(suffix).length == 7);
        start = gasleft();
        uint256 candidate = domains.identify(1, "longname");
        (bool exists, bytes memory err) = address(domains).staticcall(abi.encodeCall(domains.ownerOf, (candidate)));
        emit log_named_uint("missing", start - gasleft());
        require(
            !exists
                && keccak256(err) == keccak256(abi.encodeWithSignature("ERC721NonexistentToken(uint256)", candidate))
        );
        Registrar.Intent memory r = intent();
        bytes32 key = registrar.digest(buyer, r);
        vm.prank(buyer);
        start = gasleft();
        registrar.commit(key);
        emit log_named_uint("commit", start - gasleft());
        advance(120);
        vm.prank(buyer);
        start = gasleft();
        registrar.reveal{value: 0.01 ether}(r);
        emit log_named_uint("reveal", start - gasleft());
        start = gasleft();
        address holder = domains.resolve(1, "longname");
        emit log_named_uint("resolve", start - gasleft());
        require(holder == buyer);
        start = gasleft();
        string memory uri = domains.tokenURI(id);
        emit log_named_uint("metadata", start - gasleft());
        require(bytes(uri).length > 0);
        bytes memory pointer = maximum ? IPNS : IPFS;
        vm.prank(buyer);
        domains.setContent(id, 1, pointer);
        start = gasleft();
        bytes memory stored = domains.content(id);
        emit log_named_uint("content", start - gasleft());
        require(keccak256(stored) == keccak256(pointer));
        vm.prank(buyer);
        start = gasleft();
        domains.transferFrom(buyer, other, id);
        emit log_named_uint("transfer and invalidate", start - gasleft());
        require(domains.epoch(id) == 2 && domains.ownerOf(id) == other && domains.content(id).length == 0);
        vm.prank(buyer);
        registrar.commit(key);
        advance(1 days);
        start = gasleft();
        registrar.clearExpired(buyer, key);
        emit log_named_uint("cleanup", start - gasleft());
        require(registrar.accrued() == (count + 1) * 0.01 ether);
    }

    function testZero() public {
        measure(0, false);
    }

    function testHundred() public {
        measure(100, false);
    }

    function testThousand() public {
        measure(1000, false);
    }

    function testThousandMaximumRecord() public {
        measure(1000, true);
    }
}

// END same-operation call-frame samples

// START synthetic storage density only. No production names or catalog authority.
interface StorageLab {
    function store(address target, bytes32 slot, bytes32 value) external;
}

contract CatalogReviewTest is Harness {
    StorageLab constant fixture = StorageLab(address(uint160(uint256(keccak256("hevm cheat code")))));
    event log_named_uint(string key, uint256 value);

    // Use v0.5.0 compiler layout. Simulate nonempty slots, never call add for synthetic IDs.
    function seed(uint32 count) external {
        require(msg.sender == address(this) && count <= 1000 && count > 0);
        for (uint32 i = 2; i <= (count == 1 ? 2 : count); ++i) {
            bytes32 suffixSlot = keccak256(abi.encode(i, uint256(0)));
            bytes32 heightSlot = keccak256(abi.encode(i, uint256(1)));
            // Fixed seven-byte fixture text, packed as a Solidity short string.
            bytes memory label = abi.encodePacked(
                "lab",
                bytes1(uint8(48 + i / 1000)),
                bytes1(uint8(48 + i / 100 % 10)),
                bytes1(uint8(48 + i / 10 % 10)),
                bytes1(uint8(48 + i % 10))
            );
            bytes32 packed = bytes32(label) | bytes32(uint256(14));
            fixture.store(address(catalog), suffixSlot, count == 1 ? bytes32(0) : packed);
            fixture.store(address(catalog), heightSlot, count == 1 ? bytes32(0) : bytes32(uint256(100)));
        }
    }

    function sample(uint32 count) private {
        this.seed(count);
        emit log_named_uint("synthetic catalog size", count);
        uint256 start = gasleft();
        string memory suffix = catalog.suffix(count);
        emit log_named_uint("suffix lookup", start - gasleft());
        require(bytes(suffix).length == 7 && catalog.activatedAtBlock(count) == 100);
        require(bytes(catalog.suffix(count + 1)).length == 0);
        start = gasleft();
        uint256 fee = registrar.quote(count, "longname", false);
        emit log_named_uint("quote", start - gasleft());
        require(fee == 0.01 ether);
        Registrar.Intent memory request = intent();
        request.extension = count;
        buy(request, fee);
        start = gasleft();
        address holder = domains.resolve(count, "longname");
        emit log_named_uint("resolve last", start - gasleft());
        require(holder == buyer);
    }

    function testOneExtension() public {
        sample(1);
    }

    function testTenExtensions() public {
        sample(10);
    }

    function testHundredExtensions() public {
        sample(100);
    }

    function testThousandExtensions() public {
        sample(1000);
    }
}
// END synthetic storage density only
