"""START projections of the v0.5.5 verification units, independent of the product build."""
import json
import re
import sys
import tomllib
from pathlib import Path
from hashlib import sha256

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'experiments/v055'))
import harness

profile = tomllib.loads((ROOT / 'protocol/foundry.toml').read_text())['profile']['default']
solc = Path(profile['solc'])
package = solc.parents[1] / 'openzeppelin'
z3 = ROOT / 'local/v055/z3-4.15.4/z3.exe'
previous = json.loads((ROOT / 'docs/qualification-v055/formal.json').read_bytes())
pins = json.loads((ROOT / 'protocol/pins.json').read_bytes())


def digest(data):
    return sha256(data).hexdigest()


if not __debug__:
    raise RuntimeError('Assertions required')
assert digest(solc.read_bytes()) == pins['tools']['bin/solc.exe']
assert digest(z3.read_bytes()) == '7216cbdf7160d014a8f7032af033a17512448199cf4f464c09302d8869c2288d'
once = harness.once


def ownership(original=False):
    text = harness.ownership(package)
    assert digest(text.encode()) == previous['Ownership']['sourceSha256']
    # Inline the single-id projection. Every access in these paths uses the input token.
    start = text.index('    mapping(')
    end = text.index('    function _msgSender', start)
    text = text[:start] + """    address internal holderValue;
    address internal approvedValue;
    bool internal operatorValue;
""" + text[end:]
    text = text.replace('_owners[tokenId]', 'holderValue').replace('_tokenApprovals[tokenId]', 'approvedValue')
    text = text.replace('_operatorApprovals[owner][operator]', 'operatorValue')
    # These two unchecked balance writes cannot affect the projected return or success predicate.
    text, count = re.subn(r'            unchecked \{\s*_balances\[\w+\] [+-]= 1;\s*\}', '', text)
    assert count == 2
    start = text.index('    function setup(')
    end = text.index('    function _update(', text.index('contract Ownership is Token'))
    text = text[:start] + """}
contract Ownership is Token {
    uint256 public generation;

    function setup(address holder, address single, bool grant, uint256 initial) external {
        holderValue = holder;
        approvedValue = single;
        operatorValue = grant;
        generation = initial;
    }

""" + text[end:]
    text = text.replace('epoch[id]', 'generation')
    # Eliminate only the error data unsupported by SMTChecker. Keep every rejecting branch.
    text, count = re.subn(r'revert ERC721\w+\([^;]*\);', 'require(false);', text)
    assert count == 8 and 'mapping(' not in text
    if not original:
        # v055 pulled only the update override. Include the newly integrated caller check too.
        hook = harness.function(harness.source('DomainRegistry.sol'), '_msgSender(')
        text = once(text, '    function transferStep(', hook + '    function transferStep(')
    return text


def record_lengths():
    text = records()
    # Content is observed only through its length in the two target assertions.
    # No restriction on length. Preserve the full destination and both 256-bit versions.
    text = text[:text.index('    // Exact binary')] + '}\n' + text[text.index('// END owner-only'):]
    text = text.replace('bytes calldata pointer', 'uint256 pointer')
    text = text.replace('bytes pointer', 'uint256 pointer')
    text = text.replace('returns (bytes memory)', 'returns (uint256)')
    text = once(text, 'return "";', 'return 0;')
    return once(text, 'content(id).length', 'content(id)')


def stamps():
    # The stamps do not depend on the value written or the result of any getter.
    # Prove a strictly stronger transfer postcondition before composing with reading().
    return harness.HEADER + """
contract Stamps {
    uint256 private current;
    uint256 private paymentVersion;
    uint256 private contentVersion;

    function writePayment(uint256 expected) external {
        require(expected == current);
        paymentVersion = expected;
    }
    function writeContent(uint256 expected) external {
        require(expected == current);
        contentVersion = expected;
    }
    function change() external {
        ++current;
        assert(paymentVersion < current && contentVersion < current); // both_strictly_older
    }
}
"""


def induction():
    # A successful set stores the checked expected generation. Accept changes
    # from ANY actor, even before mint, so every real field write is included.
    return harness.HEADER + """
contract Versions {
    uint256 private current;
    uint256 private paymentVersion;
    uint256 private contentVersion;
    address private destination;
    uint256 private size;

    function step(uint8 op, uint256 expected, address value, uint256 length) external {
        if (op == 0) {
            require(expected == current);
            paymentVersion = expected;
            destination = value;
        } else if (op == 1) {
            require(expected == current);
            contentVersion = expected;
            size = length;
        } else {
            ++current;
            assert((paymentVersion == current ? destination : address(0)) == address(0)); // payment_reset
            assert((contentVersion == current ? size : 0) == 0); // content_reset
        }
        assert(paymentVersion <= current && contentVersion <= current); // stamp_bound
    }
}
"""


def reading():
    # Read actual getter branches with arbitrary stored bytes at the inductive cut.
    text = harness.source('Records.sol')
    prefix = text[text.index('    struct Payment'):text.index('    mapping(')]
    for kind in ('Payment', 'Content'):
        label = kind.lower()
        getter = harness.function(text[text.index('abstract contract Stamped'):], label+'(')
        getter = once(getter, 'uint256 id) external view', kind+' memory item, uint256 current) private pure')
        getter = once(getter, '        (, uint256 current) = _snapshot(id);\n', '')
        getter = once(getter, '        '+kind+' storage item = '+label+'s[id];\n', '')
        prefix += getter
    return harness.HEADER + 'contract Reading {\n' + prefix + """
    function check(uint256 current, uint256 paymentVersion, uint256 contentVersion,
                   address destination, bytes calldata pointer) external pure {
        require(paymentVersion <= current && contentVersion <= current);
        ++current;
        assert(payment(Payment(paymentVersion, destination), current) == address(0)); // payment_reset
        assert(content(Content(contentVersion, pointer), current).length == 0); // content_reset
    }
}
"""


def records():
    text = harness.records()
    assert digest(text.encode()) == previous['Records']['sourceSha256']
    # Omit already-qualified intermediate assertions, never either original reset assertion.
    text = '\n'.join(line for line in text.splitlines() if
                     not ('assert(' in line and '_reset' not in line) and
                     'uint256 sibling =' not in line and '(address holder, uint256 current)' not in line)
    for kind, field in [('Payment', 'payments'), ('Content', 'contents'),
                        ('address', 'holders'), ('uint256', 'epochs')]:
        text = once(text, 'mapping(uint256 => ' + kind + ')', kind)
        text = text.replace(field + '[id]', field)
    assert 'mapping(' not in text
    # Any byte string can be submitted in this overapproximation, including every accepted payload.
    text = once(text, '        _validate(pointer);', '')
    return text
# END projections
