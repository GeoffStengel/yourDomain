// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

// START shared experimental record rules
interface IRecords {
    event PaymentChanged(uint256 indexed id, uint256 indexed epoch, address destination);
    event ContentChanged(uint256 indexed id, uint256 indexed epoch, bytes pointer);

    function payment(uint256 id) external view returns (address);
    function content(uint256 id) external view returns (bytes memory);
    function setPayment(uint256 id, uint256 expected, address destination) external;
    function setContent(uint256 id, uint256 expected, bytes calldata pointer) external;
}

interface IState {
    function ownershipState(uint256 id) external view returns (address, uint256);
}

abstract contract RecordRules is IRecords {
    function _snapshot(uint256 id) internal view virtual returns (address, uint256);

    function _authorize(uint256 id, uint256 expected) internal view {
        (address owner, uint256 current) = _snapshot(id);
        require(msg.sender == owner && expected == current, "record authority");
    }

    // Exact binary shapes only. Clients must still verify content and signed IPNS publications.
    function _validate(bytes calldata pointer) internal pure {
        if (pointer.length == 0) return;
        if (pointer.length == 38 && bytes6(pointer) == hex"e30101701220") return;
        require(pointer.length == 42 && bytes10(pointer) == hex"e5010172002408011220", "identifier");
        // Compressed Ed25519 uses little-endian y with the sign of x in the high bit.
        // Reject y >= 2^255 - 19, and degenerate y = 0, 1, -1. Curve checks stay with readers.
        uint8 low = uint8(pointer[10]);
        bytes30 middle = bytes30(pointer[11:41]);
        uint8 high = uint8(pointer[41]) & 0x7f;
        require(high != 0 || middle != bytes30(0) || low > 1, "small key");
        require(high != 127 || middle != bytes30(type(uint240).max) || low < 236, "key range");
    }
}

// END shared experimental record rules

// START independent field epochs
abstract contract Stamped is RecordRules {
    struct Payment {
        uint256 version;
        address destination;
    }

    struct Content {
        uint256 version;
        bytes pointer;
    }
    mapping(uint256 => Payment) private payments;
    mapping(uint256 => Content) private contents;

    function payment(uint256 id) external view returns (address) {
        (, uint256 current) = _snapshot(id);
        Payment storage item = payments[id];
        return item.version == current ? item.destination : address(0);
    }

    function content(uint256 id) external view returns (bytes memory) {
        (, uint256 current) = _snapshot(id);
        Content storage item = contents[id];
        if (item.version == current) return item.pointer;
        return "";
    }

    function setPayment(uint256 id, uint256 expected, address destination) external {
        _authorize(id, expected);
        payments[id] = Payment(expected, destination);
        emit PaymentChanged(id, expected, destination);
    }

    function setContent(uint256 id, uint256 expected, bytes calldata pointer) external {
        _authorize(id, expected);
        _validate(pointer);
        contents[id] = Content(expected, pointer);
        emit ContentChanged(id, expected, pointer);
    }
}

// END independent field epochs

// START single epoch with bounded sibling reset
abstract contract Compact is RecordRules {
    struct Pair {
        uint256 version;
        address destination;
        bytes pointer;
    }
    mapping(uint256 => Pair) private pairs;

    function payment(uint256 id) external view returns (address) {
        (, uint256 current) = _snapshot(id);
        Pair storage item = pairs[id];
        return item.version == current ? item.destination : address(0);
    }

    function content(uint256 id) external view returns (bytes memory) {
        (, uint256 current) = _snapshot(id);
        Pair storage item = pairs[id];
        if (item.version == current) return item.pointer;
        return "";
    }

    function setPayment(uint256 id, uint256 expected, address destination) external {
        _authorize(id, expected);
        Pair storage item = pairs[id];
        if (item.version != expected) delete item.pointer;
        item.version = expected;
        item.destination = destination;
        emit PaymentChanged(id, expected, destination);
    }

    function setContent(uint256 id, uint256 expected, bytes calldata pointer) external {
        _authorize(id, expected);
        _validate(pointer);
        Pair storage item = pairs[id];
        if (item.version != expected) delete item.destination;
        item.version = expected;
        item.pointer = pointer;
        emit ContentChanged(id, expected, pointer);
    }
}

// END single epoch with bounded sibling reset

// START independent reader and writer with immutable core reference
abstract contract Separate is RecordRules {
    IState public immutable source;

    constructor(IState core) {
        require(block.chainid == 31337 && address(core).code.length != 0);
        source = core;
    }

    function _snapshot(uint256 id) internal view override returns (address, uint256) {
        return source.ownershipState(id);
    }
}

contract SeparateStamped is Separate, Stamped {
    constructor(IState core) Separate(core) {}
}

contract SeparateCompact is Separate, Compact {
    constructor(IState core) Separate(core) {}
}
// END independent reader and writer with immutable core reference
