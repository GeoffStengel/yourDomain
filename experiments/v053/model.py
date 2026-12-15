"""START finite record model. Compare versioned storage to literal erasure."""
from collections import deque
from itertools import product
from typing import NamedTuple

if not __debug__:
    raise SystemExit("Assertions required")

# The two holders can approve one another account-wide. A third actor can receive
# a token approval and initiate transfers. Only the holders receive this token.
class State(NamedTuple):
    holder: int
    generation: int
    approval: int
    grants: int
    stamps: tuple
    visible: tuple

def check(mutation=None):
    empty = (0, 0)
    initial = State(0, 1, -1, 0, (empty, empty), empty)
    queue = deque([initial])
    seen = {initial}
    count = 0

    def schedule(next_state):
        if next_state not in seen:
            seen.add(next_state)
            queue.append(next_state)

    while queue:
        s = queue.popleft()
        resolved = tuple(value if tag == s.generation else 0 for tag, value in s.stamps)
        if mutation == 'fallback' and not resolved[0]:
            resolved = (s.holder + 1, resolved[1])
        assert resolved == s.visible, 'read differs from erased reference'
        # Abstract valid grants only. Each account may toggle its own grant at any time.
        for holder in range(2):
            schedule(s._replace(grants=s.grants ^ (1 << holder)))
            count += 1
        for target in (-1, 0, 1, 2):
            if target != s.holder:
                schedule(s._replace(approval=target))
                count += 1
        for actor in range(3):
            delegated = actor == s.approval or (actor == 1-s.holder and bool(s.grants & (1 << s.holder)))
            if s.generation < 3 and (actor == s.holder or delegated):
                for recipient in range(2):
                    after = State(recipient, s.generation + (mutation != 'skip increment'),
                                  s.approval if mutation == 'retain approval' else -1,
                                  s.grants, s.stamps, empty)
                    assert after.approval == -1
                    schedule(after)
                    count += 1
            for field, expected, value in product(range(2), range(1, 5), range(2)):
                count += 1
                allowed = (s.holder == actor or (mutation == 'delegate' and delegated)) and (
                    expected == s.generation or mutation == 'ignore expectation')
                assert allowed == (actor == s.holder and expected == s.generation), 'wrong write authority'
                if not allowed:
                    continue
                stamps, visible = list(s.stamps), list(s.visible)
                stamps[field] = (expected, value)
                if mutation == 'retag sibling':
                    stamps[1-field] = (expected, stamps[1-field][1])
                visible[field] = value
                schedule(s._replace(stamps=tuple(stamps), visible=tuple(visible)))
    return len(seen), count

print('reachable states, transition attempts', check())
for change in ('fallback', 'skip increment', 'retain approval', 'delegate', 'ignore expectation', 'retag sibling'):
    try:
        check(change)
    except AssertionError as failure:
        print('detected', change, str(failure))
    else:
        raise RuntimeError('Undetected negative control: ' + change)
# END finite record model
