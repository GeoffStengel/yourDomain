// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {DomainRegistry} from "../Registrar.sol";

// START replaceable read-only support
contract Reader {
    DomainRegistry public immutable registry;

    constructor(DomainRegistry source) {
        registry = source;
    }

    function owner(uint256 id) external view returns (address) {
        return registry.ownerOf(id);
    }
}

contract ReaderChoice {
    mapping(address => Reader) public selected;

    function choose(Reader reader) external {
        selected[msg.sender] = reader;
    }
}
// END replaceable read-only support
