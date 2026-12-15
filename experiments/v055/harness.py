"""START source-linked Solidity verification units. No protocol files are written."""
from pathlib import Path
import json
from hashlib import sha256

ROOT = Path(__file__).resolve().parents[2]
PROJECT = ROOT / 'protocol'
REFERENCE = json.loads((ROOT / 'docs/integration-v054/results.json').read_bytes())


def source(name):
    return (PROJECT / 'src' / name).read_text(encoding='utf8')


def once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(old)
    return text.replace(old, new)


def function(text, name):
    start = text.index('    function ' + name)
    return text[start:text.index('\n    }', start) + 6] + '\n'


HEADER = '// SPDX-License-Identifier: MIT\npragma solidity 0.8.39;\n'


def ownership(package):
    # Preserve actual ERC-721 predicates, error branches, state writes and the registry hook.
    def upstream(relative):
        data = (package / relative).read_bytes()
        assert sha256(data).hexdigest() == REFERENCE['dependencies'][relative]
        return data.decode()

    erc = upstream('token/ERC721/ERC721.sol')
    subset = HEADER + """abstract contract Token {
    event Transfer(address indexed from, address indexed to, uint256 indexed id);
    event Approval(address indexed owner, address indexed spender, uint256 indexed id);
    error ERC721InvalidReceiver(address receiver);
    error ERC721InvalidSender(address sender);
    error ERC721InvalidApprover(address approver);
    error ERC721NonexistentToken(uint256 tokenId);
    error ERC721InsufficientApproval(address spender, uint256 tokenId);
    error ERC721IncorrectOwner(address sender, uint256 tokenId, address owner);
"""
    subset += erc[erc.index('    mapping('):erc.index('    /**', erc.index('    mapping('))]
    subset += function(upstream('utils/Context.sol'), '_msgSender(')
    for name in ('ownerOf(', '_requireOwned(', '_ownerOf(', '_getApproved(', 'isApprovedForAll(',
                 '_isAuthorized(', '_checkAuthorized(', '_approve(address to, uint256 tokenId, address auth, bool',
                 '_update(', '_mint(', 'transferFrom('):
        subset += function(erc, name)
    # A nondeterministic test setup allows any account grant and token approval.
    subset += """
    function setup(uint256 id, address holder, address delegate, address single, bool grant) external {
        _owners[id] = holder;
        _operatorApprovals[holder][delegate] = grant;
        _tokenApprovals[id] = single;
    }
}
contract Ownership is Token {
    mapping(uint256 => uint256) public epoch;
"""
    subset += function(source('DomainRegistry.sol'), '_update(')
    return subset + """
    function transferStep(uint256 id, address from, address to) external {
        address prior = ownerOf(id);
        bool allowed = msg.sender == prior || _getApproved(id) == msg.sender || isApprovedForAll(prior,msg.sender);
        uint256 beforeEpoch = epoch[id];
        transferFrom(from,to,id);
        assert(allowed && prior == from); // authorized_transfer
        assert(ownerOf(id) == to && _getApproved(id) == address(0)); // moved_and_cleared
        assert(epoch[id] == beforeEpoch + 1); // transfer_generation
    }

    function mintStep(uint256 id, address to) external {
        address previous = _ownerOf(id);
        _mint(to,id);
        assert(previous == address(0) && ownerOf(id) == to); // no_double_mint
    }
}
"""


def authorization(package):
    # Exact OZ auth functions with arbitrary grant storage. Only error data is erased.
    token = ownership(package)
    text = token[:token.index('    function _msgSender(')]
    for name in ('_getApproved(', 'isApprovedForAll(', '_isAuthorized(', '_checkAuthorized('):
        text += function(token, name)
    text = once(text, 'revert ERC721NonexistentToken(tokenId);', 'require(false);')
    text = once(text, 'revert ERC721InsufficientApproval(spender, tokenId);', 'require(false);')
    return text.replace('abstract contract Token', 'contract Token') + """
    function probe(address holder, address caller, address single, bool grant, uint256 id) external {
        _operatorApprovals[holder][caller] = grant;
        _tokenApprovals[id] = single;
        bool expected = caller != address(0) && (caller == holder || grant || caller == single);
        assert(_isAuthorized(holder, caller, id) == expected); // exact_predicate
        _checkAuthorized(holder, caller, id);
        assert(expected); // rejection_guard
    }
}
"""


def records(inductive=False):
    # Keep both setters, validation, storage types and getter expressions from the integrated file.
    text = source('Records.sol')
    for field, other in [('Payment', 'contents'), ('Content', 'payments')]:
        text = once(text, '        ' + field.lower() + 's[id] = ' + field + '(',
                    '        uint256 sibling = ' + other + '[id].version;\n        ' +
                    field.lower() + 's[id] = ' + field + '(')
        label = field.lower()
        text = once(text, '        emit ' + field + 'Changed', f"""        (address holder, uint256 current) = _snapshot(id);
        assert(holder == msg.sender && current == expected); // {label}_authority
        assert({other}[id].version == sibling); // {label}_sibling_unchanged
        emit {field}Changed""")
    text = once(text, '        emit ContentChanged', """        assert(pointer.length == 0 || pointer.length == 38 || pointer.length == 42); // allowed_lengths
        emit ContentChanged""")
    expression = next(line.strip()[7:] for line in text.splitlines() if 'return item.version ==' in line)
    text = once(text, '        return ' + expression,
                '        address result = ' + expression + """
        assert(result == address(0) || (result == item.destination && item.version == current)); // explicit_payment
        return result;""")
    for kind in ('address', 'bytes memory'):
        text = once(text, 'external view returns (' + kind + ') {', 'public view returns (' + kind + ') {')
    if inductive:
        # Visibility changes only inside the proof unit, to inspect the prestate.
        text = text.replace(' private payments;', ' internal payments;')
        text = text.replace(' private contents;', ' internal contents;')
    text += """
contract Records is Stamped {
    mapping(uint256 => address) holders;
    mapping(uint256 => uint256) epochs;
    function change(uint256 id, address recipient) external {
        require(recipient != address(0));
        holders[id] = recipient;
        ++epochs[id];
        assert(payment(id) == address(0)); // payment_reset
        assert(content(id).length == 0); // content_reset
    }
    function _snapshot(uint256 id) internal view override returns (address, uint256) {
        require(holders[id] != address(0));
        return (holders[id],epochs[id]);
    }
}
"""
    if inductive:
        text = once(text, '        ++epochs[id];', '''        uint256 previous = epochs[id];
        bool pastPayment = payments[id].version <= previous;
        bool pastContent = contents[id].version <= previous;
        ++epochs[id];''')
        text = once(text, 'assert(payment(id)', 'assert(!pastPayment || payment(id)')
        text = once(text, 'assert(content(id)', 'assert(!pastContent || content(id)')
    return text


def mint(package):
    # _update returns the pre-update owner. Quantify over all such values.
    body = function(ownership(package), '_mint(')
    body = once(body, 'revert ERC721InvalidReceiver(address(0));', 'require(false);')
    body = once(body, 'revert ERC721InvalidSender(address(0));', 'require(false);')
    return HEADER + """contract Mint {
    address private prior;
    function _update(address, uint256, address) internal view returns (address) { return prior; }
    function probe(address owner, address to, uint256 id) external {
        prior = owner;
        _mint(to,id);
        assert(owner == address(0) && to != address(0)); // mint_only_when_unowned
    }
""" + body + '}\n'


def profile_check():
    return HEADER + """contract Profile {
    function probe(bytes calldata pointer) external pure {
        _validate(pointer);
        assert(pointer.length == 0 || pointer.length == 38 || pointer.length == 42); // size_gate
        if (pointer.length == 38) {
            assert(bytes6(pointer) == hex"e30101701220"); // ipfs_envelope
        }
        if (pointer.length == 42) {
            assert(bytes10(pointer) == hex"e5010172002408011220"); // ipns_envelope
        }
    }
""" + function(source('Records.sol'), '_validate(') + '}\n'


def economics():
    registrar = source('Registrar.sol')
    constants = '\n'.join(line for line in registrar.splitlines() if ' constant ' in line and
                          ('discountBps' in line or 'minimumMoopBalance' in line))
    # The only modeled boundary is the external token observation, including arbitrary failure.
    eligible = function(registrar, '_eligible(')
    return (HEADER + 'contract Economics {\n' + constants + '\n' + function(registrar, '_rate(') +
            function(registrar, '_fee(') + """
    bool valid;
    uint256 observed;
    function _eligible(address) private view returns (bool) {
        bool success = valid;
        uint256 balanceValue = observed;
""" + eligible[eligible.index('        return success'):]+"""
    function check(uint256 length, bool request, bool ok, uint256 size, uint256 amount) external {
        valid = ok && size == 32;
        observed = amount;
        uint256 fee = _fee(length, request);
        uint256 tier = length == 3 ? 500 : length == 4 ? 200 : length == 5 ? 75 :
                       length == 6 ? 40 : length == 7 ? 20 : 10;
        assert(length >= 3 && fee == tier * (request ? 9e14 : 1e15)); // fixed_rates
        assert(10 * fee >= 9 * _rate(length)); // ten_percent_cap
        assert(!request || (ok && size == 32 && amount >= 1e18)); // moop_threshold
    }
}
""")


def catalog():
    text = source('DomainRegistry.sol')
    text = HEADER + text[text.index('contract DemoCatalog'):text.index('// END canonical naming')]
    text = once(text, '        require(extension >', '''        uint256 prior = activatedAtBlock[extension];
        require(extension >''')
    return once(text, '        emit Added', '''        assert(prior == 0); // write_once
        assert(activatedAtBlock[extension] > 0); // positive_height
        emit Added''')


def lifecycle():
    # Model the reveal boundary. Sender-specific keys and ID binding are abstract inputs.
    reg = source('Registrar.sol')
    domain = source('DomainRegistry.sol')
    constants = '\n'.join(line for line in reg.splitlines() if ' constant ' in line and 'Age' in line)
    pending = reg[reg.index('    struct Pending'):reg.index('    event Committed')]
    cleanup = function(reg, 'clearExpired(')
    cleanup = once(cleanup, '        Pending memory entry', '''        address beforeOwner = holders[watched];
        Pending memory entry''')
    cleanup = once(cleanup, '        emit Expired', '''        assert(holders[watched] == beforeOwner); // cleanup_frame
        assert(pending[sender][key].height == 0); // cleanup_deleted
        emit Expired''')
    return (HEADER + 'contract Lifecycle {\n' + constants + '\n' + pending +
            '    event Expired(address indexed sender, bytes32 indexed digest);\n' + """
    mapping(uint256 => address) private holders;
    uint256 private watched;
    function prepare(bytes32 key, uint64 height, uint64 timestamp, uint256 id) external {
        watched = id;
        pending[msg.sender][key] = Pending(timestamp, height);
    }
""" + cleanup + """
    function consume(bytes32 key, uint256 activation) external {
        Pending memory entry = pending[msg.sender][key];
        require(entry.height > activation);
        delete pending[msg.sender][key];
        assert(pending[msg.sender][key].height <= activation); // replay_blocked
    }
    uint8 public constant minimumLength = 3;
    function issueStep(address registrar, uint256 id, bytes calldata label, address owner) external {
        address prior = holders[id];
""" + next(line for line in domain.splitlines() if '"issuance"' in line) + """
        require(holders[id] == address(0), "taken");
        holders[id] = owner;
        assert(msg.sender == registrar && label.length >= 3 && prior == address(0)); // issuer_and_short_names
    }
}
""")
# END source-linked Solidity verification units
