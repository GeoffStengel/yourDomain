// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
pragma abicoder v2;

import {Stamped} from "./Records.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";

// START canonical naming
library Identity {
    bytes32 internal constant TAG = keccak256("YourDomain:TopLevel:v1");

    function tokenId(uint32 extension, bytes memory label) internal pure returns (uint256) {
        uint256 length = label.length;
        require(length > 0 && length <= 63 && extension != 0, "bounds");
        require(length < 4 || bytes4(label) != bytes4("xn--"), "idna");
        for (uint256 i; i < length; ++i) {
            bytes1 c = label[i];
            require(
                (c >= "a" && c <= "z") || (c >= "0" && c <= "9") || (c == "-" && i > 0 && i + 1 < length), "character"
            );
        }
        return uint256(keccak256(abi.encode(TAG, extension, label)));
    }
}

contract DemoCatalog {
    mapping(uint32 => string) public suffix;
    mapping(uint32 => uint256) public activatedAtBlock;
    uint256 public immutable thirdOpening;
    event Added(uint32 indexed extension, string suffix);

    constructor() {
        require(block.chainid == 31337);
        // Reserved demonstration schedule only. Anyone may execute once due.
        thirdOpening = block.timestamp + 1 hours;
    }

    function add(uint32 extension) external {
        require(extension > 0 && extension <= 3 && bytes(suffix[extension]).length == 0);
        require(extension != 3 || block.timestamp >= thirdOpening, "too early");
        require(block.number > 0);
        string memory value = extension == 1 ? "example" : extension == 2 ? "test" : "invalid";
        suffix[extension] = value;
        activatedAtBlock[extension] = block.number;
        emit Added(extension, value);
    }
}

// END canonical naming

// START permanent ownership and epoch records
contract DomainRegistry is ERC721, Stamped {
    DemoCatalog public immutable catalog;
    address public immutable registrar;
    uint8 public constant minimumLength = 3;
    mapping(uint256 => string) public fullName;
    mapping(uint256 => uint256) public epoch;

    constructor() ERC721("YourDomain Local", "YDTEST") {
        require(block.chainid == 31337);
        catalog = new DemoCatalog();
        registrar = msg.sender;
    }

    function identify(uint32 extension, bytes calldata label) public view returns (uint256) {
        require(label.length <= 63, "bounds");
        require(bytes(catalog.suffix(extension)).length > 0, "extension");
        return Identity.tokenId(extension, label);
    }

    function issue(uint32 extension, bytes calldata label, address owner) external {
        require(msg.sender == registrar && msg.sender.code.length != 0 && label.length >= minimumLength, "issuance");
        uint256 id = identify(extension, label);
        require(_ownerOf(id) == address(0), "taken");
        fullName[id] = string.concat(string(label), ".", catalog.suffix(extension));
        _safeMint(owner, id);
    }

    /// @notice Ownership lookup only. For payments use payment(identify(extension, label)).
    function resolve(uint32 extension, bytes calldata label) external view returns (address) {
        return ownerOf(identify(extension, label));
    }

    // ERC-721 uses zero internally to skip an authority check. A caller must never supply that sentinel.
    function _msgSender() internal view override returns (address sender) {
        sender = super._msgSender();
        require(sender != address(0));
    }

    function _update(address to, uint256 id, address auth) internal override returns (address previous) {
        require(to != address(0) && to != address(this));
        previous = super._update(to, id, auth);
        // Mint and every transfer, including self-transfer, advance before receiver callbacks.
        ++epoch[id];
    }

    function _snapshot(uint256 id) internal view override returns (address, uint256) {
        return (ownerOf(id), epoch[id]);
    }

    // END permanent ownership and epoch records

    // START inert embedded artwork
    function tokenURI(uint256 id) public view override returns (string memory) {
        _requireOwned(id);
        string memory nameText = fullName[id];
        string memory svg = string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360">',
            '<rect width="600" height="360" fill="#101820"/>',
            '<path d="M40 80H560" stroke="#6DD9BE" stroke-width="3"/>',
            '<g font-family="monospace"><text x="40" y="60" font-size="22" fill="#6DD9BE">YourDomain</text>',
            '<text x="300" y="200" text-anchor="middle" fill="#F2F5F6" font-size="',
            bytes(nameText).length > 36 ? "11" : bytes(nameText).length > 18 ? "21" : "40",
            '">',
            nameText,
            "</text></g></svg>"
        );
        string memory metadata = string.concat(
            '{"name":"', nameText, '","image":"data:image/svg+xml;base64,', Base64.encode(bytes(svg)), '"}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(bytes(metadata)));
    }
}
// END inert embedded artwork
