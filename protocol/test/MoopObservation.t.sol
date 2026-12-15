// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {Harness, Registrar} from "./Fixtures.sol";

// START pinned local runtime and read-only fork controls
interface ObservationVm {
    function envOr(string calldata key, bool fallbackValue) external view returns (bool);
    function envOr(string calldata key, bytes calldata fallbackValue) external view returns (bytes memory);
    function skip(bool condition) external;
    function store(address target, bytes32 slot, bytes32 data) external;
    function createSelectFork(string calldata url, uint256 blockNumber) external returns (uint256);
    function cool(address target) external;
}

abstract contract Observation {
    ObservationVm constant lab = ObservationVm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address constant moop = 0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0;
    address constant sample = 0xc7DE0B5E955A58f69e01e45470F5A8DC52eafC43;
    bytes32 constant runtimeHash = 0x0fe21a35732a072fdb1d5666fa2a86568516213b2327f5a7390d5202466c123b;
    event log_named_uint(string key, uint256 value);

    function setLocalBalance(address account, uint256 amount) internal {
        lab.store(moop, keccak256(abi.encode(account, uint256(0))), bytes32(amount));
    }

    function observe(address account, uint256 expected) internal {
        bytes memory input = abi.encodeWithSelector(bytes4(0x70a08231), account);
        lab.cool(moop);
        uint256 beforeCall = gasleft();
        (bool ok, bytes memory word) = moop.staticcall{gas: 30000}(input);
        uint256 used = beforeCall - gasleft();
        require(ok && word.length == 32 && abi.decode(word, (uint256)) == expected);
        emit log_named_uint("bounded read including caller", used);
    }
}

// Deliberately opt-in. No transactions, signing, deployments or registrar on the fork.
contract MoopForkTest is Observation {
    function testPinnedForkReads() public {
        lab.skip(!lab.envOr("YD_READ_PINNED_FORK", false));
        lab.createSelectFork("https://ethereum-rpc.publicnode.com", 26632368);
        require(block.chainid == 1 && block.number == 26632368 && sha256(moop.code) == runtimeHash);
        observe(address(0), 0);
        observe(sample, 481110611450281196932);
        address fixture = address(0xA11CE);
        for (uint256 value = 1e18 - 1; value <= 1e18 + 1; ++value) {
            setLocalBalance(fixture, value);
            observe(fixture, value);
        }
    }
}

contract MoopExecutionTest is Harness, Observation {
    function testPinnedRuntimeEligibilityAtReveal() public {
        bytes memory code = lab.envOr("YD_MOOP_RUNTIME", bytes(""));
        lab.skip(code.length == 0);
        require(sha256(code) == runtimeHash && registrar.moop() == moop);
        vm.etch(moop, code);
        (bool ok, bytes memory precision) = moop.staticcall(hex"313ce567");
        require(ok && abi.decode(precision, (uint256)) == 18);
        Registrar.Intent memory request = intent();
        request.discounted = true;
        observe(buyer, 0);
        setLocalBalance(buyer, 1e18);
        submit(request, buyer);
        advance(120);
        setLocalBalance(buyer, 0);
        reject(request, buyer, 0.009 ether);
        setLocalBalance(buyer, 1e18 - 1);
        observe(buyer, 1e18 - 1);
        reject(request, buyer, 0.009 ether);
        reject(request, buyer, 0.01 ether);
        setLocalBalance(buyer, 1e18);
        observe(buyer, 1e18);
        vm.prank(buyer);
        registrar.reveal{value: 0.009 ether}(request);
        observe(buyer, 1e18);
        request.label = "longname2";
        setLocalBalance(buyer, 1e18 + 1);
        buy(request, 0.009 ether);
        observe(buyer, 1e18 + 1);
        setLocalBalance(buyer, 0);
        require(domains.balanceOf(buyer) == 2 && registrar.accrued() == 0.018 ether);
        vm.expectCall(moop, abi.encodeWithSelector(bytes4(0x70a08231)), 0);
        request.label = "standard";
        request.discounted = false;
        buy(request, 0.01 ether);
    }
}
// END pinned local runtime and read-only fork controls
