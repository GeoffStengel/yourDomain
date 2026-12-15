// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeCast} from "@openzeppelin/contracts/utils/math/SafeCast.sol";
import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";
import {DomainRegistry} from "./DomainRegistry.sol";

// START permanent registrar
contract Registrar is ReentrancyGuardTransient {
    DomainRegistry public immutable registry;
    address public constant moop = 0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0;
    address payable public immutable treasury;
    uint16 public constant discountBps = 1000;
    uint256 public constant minimumMoopBalance = 1e18;
    uint256 public constant minimumAge = 120;
    uint256 public constant maximumAge = 1 days;
    uint256 public accrued;

    struct Intent {
        uint32 extension;
        bytes label;
        address owner;
        bytes32 secret;
        bool discounted;
        uint256 ceiling;
        uint256 deadline;
    }

    struct Pending {
        uint64 timestamp;
        uint64 height;
    }
    mapping(address => mapping(bytes32 => Pending)) public pending;
    event Committed(address indexed sender, bytes32 indexed digest);
    event Expired(address indexed sender, bytes32 indexed digest);
    /// @notice Historical issuance receipt. A receiver may already have transferred the NFT.
    /// @dev Read registry.ownerOf(id) for current ownership, even in this transaction.
    event Registered(uint256 indexed id, address indexed registrant, address indexed initialRecipient, uint256 fee);
    event Withdrawn(uint256 amount);

    constructor(address payable receiver) {
        require(block.chainid == 31337 && receiver != address(0) && receiver != address(this));
        registry = new DomainRegistry();
        require(registry.registrar() == address(this));
        treasury = receiver;
    }

    function digest(address sender, Intent calldata request) public view returns (bytes32) {
        require(request.label.length <= 63);
        uint256 id = registry.identify(request.extension, request.label);
        return keccak256(
            abi.encode(
                keccak256("YourDomain:Commit:v1"),
                block.chainid,
                address(this),
                address(registry),
                id,
                sender,
                request.owner,
                request.secret,
                request.discounted,
                request.ceiling,
                request.deadline
            )
        );
    }

    function commit(bytes32 key) external {
        require(key != bytes32(0) && block.number != 0);
        Pending storage previous = pending[msg.sender][key];
        require(previous.height == 0 || block.timestamp >= uint256(previous.timestamp) + maximumAge);
        pending[msg.sender][key] = Pending(SafeCast.toUint64(block.timestamp), SafeCast.toUint64(block.number));
        emit Committed(msg.sender, key);
    }

    // START optional bounded reclamation. A later recommit resets the clock.
    function clearExpired(address sender, bytes32 key) external {
        Pending memory entry = pending[sender][key];
        require(entry.height != 0 && block.timestamp >= uint256(entry.timestamp) + maximumAge, "not expired");
        delete pending[sender][key];
        emit Expired(sender, key);
    }

    // END optional bounded reclamation

    // Fixed local test amounts only. Production tiers still require owner approval.
    function _rate(uint256 length) private pure returns (uint256) {
        require(length >= 3, "withheld");
        if (length == 3) return 0.5 ether;
        if (length == 4) return 0.2 ether;
        if (length == 5) return 0.075 ether;
        if (length == 6) return 0.04 ether;
        if (length == 7) return 0.02 ether;
        return 0.01 ether;
    }

    function _eligible(address payer) private view returns (bool) {
        address token = moop;
        bytes memory payload = abi.encodeCall(IERC20.balanceOf, (payer));
        bool success;
        uint256 balanceValue;
        assembly ("memory-safe") {
            success := staticcall(30000, token, add(payload, 32), mload(payload), 0, 32)
            success := and(success, eq(returndatasize(), 32))
            balanceValue := mload(0)
        }
        return success && balanceValue >= minimumMoopBalance;
    }

    function _fee(uint256 length, bool discounted) private view returns (uint256) {
        uint256 standard = _rate(length);
        if (!discounted) return standard;
        require(_eligible(msg.sender), "discount");
        return standard - standard * discountBps / 10000;
    }

    function quote(uint32 extension, bytes calldata label, bool discounted) external view returns (uint256) {
        require(label.length <= 63);
        registry.identify(extension, label);
        return _fee(label.length, discounted);
    }

    function reveal(Intent calldata request) external payable nonReentrant {
        require(request.owner != address(0) && request.secret != bytes32(0));
        bytes32 key = digest(msg.sender, request);
        Pending memory entry = pending[msg.sender][key];
        // Opaque digests can predate activation. Check the actual commit block, not a predicted schedule.
        require(entry.height > registry.catalog().activatedAtBlock(request.extension), "before opening");
        require(block.timestamp >= uint256(entry.timestamp) + minimumAge, "immature");
        require(block.timestamp < uint256(entry.timestamp) + maximumAge && block.timestamp <= request.deadline);
        uint256 fee = _fee(request.label.length, request.discounted);
        require(msg.value == fee && fee <= request.ceiling, "payment");
        delete pending[msg.sender][key];
        accrued += fee;
        uint256 id = registry.identify(request.extension, request.label);
        registry.issue(request.extension, request.label, request.owner);
        emit Registered(id, msg.sender, request.owner, fee);
    }

    function withdraw(uint256 amount) external nonReentrant {
        require(msg.sender == treasury && amount > 0 && amount <= accrued);
        accrued -= amount;
        (bool sent,) = treasury.call{value: amount}("");
        require(sent);
        emit Withdrawn(amount);
    }
}
// END permanent registrar
