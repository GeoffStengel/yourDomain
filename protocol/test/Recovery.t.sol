// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;
import {Harness} from "./Fixtures.sol";

// START isolated synthetic storage comparison, no ERC-721 access
contract LogicOne {
    address public sample;
    uint256 public counter;

    function initialize(address value) external {
        require(sample == address(0));
        sample = value;
    }
}

contract LogicTwo {
    uint256 public counter;
    address public sample;
}

contract LayoutFixture {
    bytes32 private constant SLOT = keccak256("local.layout.fixture");
    address public immutable controller;

    constructor(address implementation, address initial) {
        require(block.chainid == 31337);
        controller = msg.sender;
        replace(implementation);
        (bool ok,) = implementation.delegatecall(abi.encodeCall(LogicOne.initialize, (initial)));
        require(ok);
    }

    function replace(address replacement) public {
        require(msg.sender == controller && replacement.code.length != 0);
        bytes32 slot = SLOT;
        assembly { sstore(slot, replacement) }
    }

    fallback() external {
        bytes32 slot = SLOT;
        assembly {
            calldatacopy(0, 0, calldatasize())
            let ok := delegatecall(gas(), sload(slot), 0, calldatasize(), 0, 0)
            returndatacopy(0, 0, returndatasize())
            if iszero(ok) { revert(0, returndatasize()) }
            return(0, returndatasize())
        }
    }
}

contract RecoveryTest is Harness {
    function testLayoutAndInitialization() public {
        LogicOne logic = new LogicOne();
        LayoutFixture proxy = new LayoutFixture(address(logic), buyer);
        LogicOne viewOne = LogicOne(address(proxy));
        require(viewOne.sample() == buyer);
        vm.expectRevert();
        viewOne.initialize(other);
        vm.prank(other);
        logic.initialize(other);
        require(viewOne.sample() == buyer && logic.sample() == other);
        LogicTwo incompatible = new LogicTwo();
        vm.expectRevert();
        vm.prank(other);
        proxy.replace(address(incompatible));
        proxy.replace(address(incompatible));
        require(LogicTwo(address(proxy)).sample() == address(0));
        require(LogicTwo(address(proxy)).counter() == uint160(buyer));
    }
}
// END isolated synthetic storage comparison
