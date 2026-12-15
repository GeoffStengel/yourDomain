// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {Registrar, DomainRegistry} from "../src/Registrar.sol";
import {DemoCatalog} from "../src/DomainRegistry.sol";
import {IERC721Receiver} from "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";

// START test-only token and receiver types
bytes constant IPFS = hex"e301017012201111111111111111111111111111111111111111111111111111111111111111";
bytes constant IPNS = hex"e50101720024080112205866666666666666666666666666666666666666666666666666666666666666";

contract MockMoop {
    mapping(address => uint256) public funds;
    uint256 public mode;

    function set(address account, uint256 amount) external {
        funds[account] = amount;
    }

    function responses(uint256 selected) external {
        mode = selected;
    }

    function balanceOf(address account) external view returns (uint256) {
        uint256 current = mode;
        if (current == 1) revert();
        if (current == 2) {
            assembly { return(0, 0) }
        }
        if (current == 3) {
            assembly { return(0, 31) }
        }
        if (current == 4) {
            assembly {
                mstore(0, not(0))
                return(0, 64)
            }
        }
        if (current == 5) {
            assembly { invalid() }
        }
        return funds[account];
    }
}

contract Receiver is IERC721Receiver {
    bool public refuse;
    bool public attempted;
    address public onward;
    Registrar public registrar;
    bytes public nested;

    function configure(bool reject, address next, Registrar r, bytes calldata action) external {
        refuse = reject;
        onward = next;
        registrar = r;
        nested = action;
    }

    function onERC721Received(address, address, uint256 id, bytes calldata) external returns (bytes4) {
        require(!refuse);
        DomainRegistry domains = DomainRegistry(msg.sender);
        require(domains.ownerOf(id) == address(this) && domains.getApproved(id) == address(0));
        require(domains.epoch(id) > 0 && domains.content(id).length == 0 && domains.payment(id) == address(0));
        if (nested.length != 0) {
            attempted = true;
            (bool success,) = address(registrar).call{value: 0.01 ether}(nested);
            require(!success);
        }
        if (onward != address(0)) domains.transferFrom(address(this), onward, id);
        return this.onERC721Received.selector;
    }

    receive() external payable {
        require(!refuse);
        if (nested.length != 0) {
            attempted = true;
            (bool success,) = address(registrar).call(nested);
            require(!success);
        }
    }
}

contract Vault is IERC721Receiver {
    address public immutable first;
    address public immutable second;
    bytes32 public approval;

    constructor(address a, address b) {
        first = a;
        second = b;
    }

    function approvePayment(address to, uint256 amount) external {
        require(msg.sender == first);
        approval = keccak256(abi.encode(to, amount));
    }

    function pay(address payable to, uint256 amount) external {
        require(msg.sender == second && approval == keccak256(abi.encode(to, amount)));
        delete approval;
        (bool ok,) = to.call{value: amount}("");
        require(ok);
    }

    function onERC721Received(address, address, uint256, bytes calldata) external pure returns (bytes4) {
        return this.onERC721Received.selector;
    }
    receive() external payable {}
}

contract Custody is IERC721Receiver {
    function onERC721Received(address, address, uint256, bytes calldata) external pure returns (bytes4) {
        return this.onERC721Received.selector;
    }
}

contract Probe {
    event Measured(uint256 cold, uint256 warm);

    function readTwice(DomainRegistry registry, uint256 id) external {
        uint256 start = gasleft();
        registry.ownerOf(id);
        uint256 mid = gasleft();
        registry.ownerOf(id);
        uint256 end = gasleft();
        emit Measured(start - mid, mid - end);
    }
}

// END test-only token and receiver types

// START isolated deployment harness
interface Vm {
    function getCode(string calldata artifact) external view returns (bytes memory);
    function etch(address target, bytes calldata runtime) external;
    function expectRevert(bytes calldata data) external;
    function prank(address sender) external;
    function deal(address user, uint256 amount) external;
    function warp(uint256 timestamp) external;
    function roll(uint256 height) external;
    function chainId(uint256 id) external;
    function expectRevert() external;
    function expectCall(address target, bytes calldata data, uint64 count) external;
}

abstract contract Harness {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address constant buyer = address(0xA11CE);
    address constant other = address(0xB0B);
    address constant operator = address(0x1234);
    DemoCatalog catalog;
    DomainRegistry domains;
    Registrar registrar;
    MockMoop token;
    Receiver treasury;
    uint256 id;

    function deploy(string memory artifact, bytes memory arguments) internal returns (address deployed) {
        bytes memory code = bytes.concat(vm.getCode(artifact), arguments);
        assembly { deployed := create(0, add(code, 32), mload(code)) }
        require(deployed != address(0));
    }

    function setupPair() internal {
        registrar = Registrar(deploy("Registrar.sol:Registrar", abi.encode(treasury)));
        domains = registrar.registry();
        catalog = domains.catalog();
        require(domains.registrar() == address(registrar));
        catalog.add(1);
        catalog.add(2);
        advance(1);
        id = domains.identify(1, "longname");
    }

    function setUp() public virtual {
        require(block.chainid == 31337);
        vm.roll(100);
        vm.warp(1700000000);
        vm.deal(buyer, 10000 ether);
        vm.deal(other, 10000 ether);
        treasury = new Receiver();
        setupPair();
        // Only the disposable VM has mock code at this immutable address.
        token = MockMoop(registrar.moop());
        vm.etch(address(token), type(MockMoop).runtimeCode);
    }

    function intent() internal view returns (Registrar.Intent memory) {
        return
            Registrar.Intent(1, "longname", buyer, bytes32(uint256(123)), false, 0.01 ether, block.timestamp + 1 days);
    }

    function submit(Registrar.Intent memory request, address payer) internal returns (bytes32 key) {
        key = registrar.digest(payer, request);
        vm.prank(payer);
        registrar.commit(key);
    }

    function advance(uint256 secondsLater) internal {
        vm.roll(block.number + 1);
        vm.warp(block.timestamp + secondsLater);
    }

    function buy(Registrar.Intent memory request, uint256 payment) internal {
        submit(request, buyer);
        advance(120);
        vm.prank(buyer);
        registrar.reveal{value: payment}(request);
    }

    function reject(Registrar.Intent memory request, address payer, uint256 payment) internal {
        vm.expectRevert();
        vm.prank(payer);
        registrar.reveal{value: payment}(request);
    }
}
// END isolated deployment harness
