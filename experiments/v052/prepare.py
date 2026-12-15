"""START offline fixture assembly, only below the ignored v051 directory."""
import hashlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
REFERENCE = ROOT / 'protocol'
WORK = ROOT / 'local/v051'
REPORT = ROOT / 'docs/qualification-v052'
VARIANTS = ('A', 'Ap', 'B', 'C', 'Bc')
SIDE = ('B', 'Bc')
IPFS = 'hex"e30101701220' + '11' * 32 + '"'
IPNS = 'hex"e501017200240801122058' + '66' * 31 + '"'


def once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Expected a single anchor: {old}')
    return text.replace(old, new)


def derive_registry(text, variant):
    if variant == 'A':
        return text
    # Keep the original identity, catalog, issuance, transfer hook and renderer verbatim.
    start = text.index('    struct Website')
    end = text.index('    constructor() ERC721', start)
    text = text[:start] + text[end:]
    start = text.index('    function setWebsite')
    end = text.index('    // END permanent ownership', start)
    if variant in SIDE:
        signature = 'ownershipState(uint256 id) external view'
    else:
        policy = 'Compact' if variant == 'C' else 'Stamped'
        text = once(text, 'contract DomainRegistry is ERC721 {',
                    f'contract DomainRegistry is ERC721, {policy} {{')
        text = once(text, 'import {ERC721}', 'import {'+policy+'} from "./Records.sol";\nimport {ERC721}')
        signature = '_snapshot(uint256 id) internal view override'
        start = text.index('    function setWebsite')
        end = text.index('    // END permanent ownership', start)
    return (text[:start] + '    function ' + signature + ' returns (address, uint256) {\n'
            '        return (ownerOf(id), epoch[id]);\n    }\n\n' + text[end:])


def adapt(name, text, variant):
    """Adapt copied tests only. Keep the complete reference suite in A."""
    if variant == 'A':
        return text
    if name == 'Fixtures.sol':
        text = once(text, 'import {DemoCatalog}', 'import {IRecords} from "../src/Records.sol";\nimport {DemoCatalog}')
        text = once(text, '    DemoCatalog catalog;', '    IRecords layer;\n    DemoCatalog catalog;')
        # Shared callback now checks both fields in the new Forwarder regression.
        text = once(text, ' && bytes(domains.website(id)).length == 0', '')
        binding = 'address(domains)'
        if variant in SIDE:
            implementation = 'SeparateStamped' if variant == 'B' else 'SeparateCompact'
            binding = f'deploy("Records.sol:{implementation}", abi.encode(domains))'
        return once(text, '        catalog = domains.catalog();',
                    f'        layer = IRecords({binding});\n        catalog = domains.catalog();')
    if name == 'Review.t.sol':
        # Replace the URI-specific receiver, aging and scale cases with common dual-record probes.
        return text[:text.index('// START external')] + text[text.index('// START synthetic'):]
    if name == 'Security.t.sol':
        return text[:text.index('    function testFuzzRecordAndMetadataIsolation')] + '}\n// END fixed authority and input boundaries\n'
    if name == 'Qualification.t.sol':
        text = once(text, 'contract Lifecycle {', 'contract Lifecycle {\n    IRecords immutable layer;')
        text = once(text, 'import {Harness,', 'import {IRecords} from "../src/Records.sol";\nimport {Harness,')
        text = once(text, 'address initial) {', 'address initial, IRecords records) {\n        layer = records;')
        text = once(text, 'new Lifecycle(registrar, id, buyer)', 'new Lifecycle(registrar, id, buyer, layer)')
        text = once(text, 'registry.setWebsite(id, clear ? "" : "ipns://owned");',
                    'layer.setContent(id, generation, clear ? bytes("") : bytes('+IPNS+'));')
    if name == 'Ownership.t.sol':
        text = text[:text.index('    function testRecordsAndArt')] + text[text.index('    function testPaymentRace'):]
        for value, epoch in [('ipfs://abc123',1),('ipns://stale',1),('ipns://old',2),('ipns://fresh',3),('ipns://abc',1)]:
            text = once(text, f'domains.setWebsite(id, "{value}")', f'layer.setContent(id, {epoch}, {IPFS})')
    if name == 'Scale.t.sol':
        text = once(text, 'domains.setWebsite(id, "ipfs://first")', f'layer.setContent(id, 1, {IPFS})')
        text = once(text, 'domains.setWebsite(id, "ipns://second")', f'layer.setContent(id, 3, {IPNS})')
        text = once(text, 'keccak256("ipns://second")', 'keccak256('+IPNS+')')
    return text.replace('domains.website(id)', 'layer.content(id)')


def prepare(variant):
    if variant not in VARIANTS or not __debug__:
        raise ValueError('Use normal Python and a listed variant')
    project = WORK / variant
    if project.resolve() != project.absolute() or not project.is_relative_to(ROOT):
        raise ValueError('Untrusted work path')
    def save(relative, raw):
        target = project / relative
        if target.resolve() != target.absolute():
            raise ValueError('Invalid fixture target')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(raw if isinstance(raw, bytes) else raw.encode())
    baseline = (REFERENCE/'src/DomainRegistry.sol').read_bytes()
    assert hashlib.sha256(baseline.replace(b'\r\n', b'\n')).hexdigest() == 'ddf267301dcee901b3eedd52039a4e6d039ff1713c5e2c344d2ea6a879524540'
    save('foundry.toml', (REFERENCE/'foundry.toml').read_bytes())
    for src in (REFERENCE/'src').rglob('*.sol'):
        data = src.read_bytes()
        if src.name == 'DomainRegistry.sol' and variant != 'A':
            data = derive_registry(src.read_text(), variant)
        save(src.relative_to(REFERENCE), data)
    save('src/Records.sol', (HERE/'Records.sol').read_bytes())
    for source in (REFERENCE/'test').glob('*.sol'):
        save('test/'+source.name, adapt(source.name, source.read_text(), variant))
    separate = 'true' if variant in SIDE else 'false'
    legacy = 'true' if variant == 'A' else 'false'
    layer = 'SeparateCompact' if variant == 'Bc' else 'SeparateStamped'
    save('test/Flavor.sol', f"""// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
bool constant LEGACY = {legacy};
bool constant SIDE = {separate};
string constant LAYER = "Records.sol:{layer}";
""")
    for probe in HERE.glob('*.t.sol'):
        if variant == 'A' and probe.name != 'Measure.t.sol':
            continue
        save('test/'+probe.name, probe.read_bytes())
    return project
# END offline fixture assembly
