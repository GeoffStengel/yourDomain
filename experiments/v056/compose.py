"""START full-width transition model and induction checks. No network or EVM execution."""
import json
from verify import work, run
from units import z3, digest

# One local step before any callback. An account grant for the current owner and caller
# is arbitrary on every step. It cannot come from an absent owner.
model = """
(set-logic QF_AUFBV)
(set-option :timeout 2500)
(define-sort Word () (_ BitVec 256))
(define-sort Addr () (_ BitVec 160))
(define-sort Accounts () (Array Word Addr))
(define-sort Words () (Array Word Word))
(define-fun nil () Addr (_ bv0 160))
(define-fun zero () Word (_ bv0 256))
(define-fun one () Word (_ bv1 256))
(declare-const owners Accounts)
(declare-const approvals Accounts)
(declare-const epochs Words)
(declare-const payStamp Words)
(declare-const contentStamp Words)
(declare-const destinations Accounts)
(declare-const lengths Words)
(declare-const id Word)
(declare-const watch Word)
(declare-const caller Addr)
(declare-const from Addr)
(declare-const to Addr)
(declare-const registry Addr)
(declare-const registrar Addr)
(declare-const operatorGrant Bool)
(declare-const expected Word)
(declare-const newLength Word)
(declare-const op (_ BitVec 3))
(define-fun mint () Bool (= op #b000))
(define-fun transfer () Bool (= op #b001))
(define-fun payment () Bool (= op #b010))
(define-fun content () Bool (= op #b011))
(define-fun approve () Bool (= op #b100))
; Other opcodes stutter on this projection, including changes to owner-wide grants.
(define-fun move () Bool (or mint transfer))
(define-fun prior () Addr (select owners id))
(define-fun oldEpoch () Word (select epochs id))
(define-fun tokenGrant () Addr (select approvals id))
(define-fun active () Bool (distinct prior nil))
(define-fun auth () Addr (ite mint nil caller))
(define-fun delegate () Bool (and active operatorGrant))
(define-fun guard () Bool (distinct caller nil))
(define-fun permitted () Bool (or (= auth nil) (= auth prior) delegate (= auth tokenGrant)))
(define-fun nextEpoch () Word (bvadd oldEpoch one))
; The input invariant is quantified by checking its base and preservation at arbitrary watch.
(define-fun valid ((i Word) (os Accounts) (ap Accounts) (es Words) (ps Words) (cs Words)) Bool
 (and (bvule (select ps i) (select es i)) (bvule (select cs i) (select es i))
      (=> (= (select os i) nil) (and (= (select ap i) nil) (= (select es i) zero)))))
(define-fun initial () Bool
 (and (= (select epochs watch) zero) (= (select owners watch) nil) (= (select approvals watch) nil)
      (= (select payStamp watch) zero) (= (select contentStamp watch) zero)))
(define-fun before ((i Word)) Bool (valid i owners approvals epochs payStamp contentStamp))
; These conditions model completed actions. Fee, catalog, timing and pointer validation
; are omitted, admitting more actions. Nonzero recipients include self-transfers.
(define-fun ok () Bool
 (and (before id) (before watch)
      (=> move (and (distinct to nil) (distinct to registry) (distinct oldEpoch (bvnot zero)) permitted))
      (=> mint (and (= caller registrar) (distinct caller nil) (= prior nil)))
      (=> transfer (and guard (= prior from)))
      (=> approve (and guard active (or (= caller nil) (= caller prior) delegate)))
      (=> (or payment content) (and active (= caller prior) (= expected oldEpoch)))))
(define-fun o () Accounts (ite move (store owners id to) owners))
(define-fun a () Accounts
 (ite (and move active) (store approvals id nil) (ite approve (store approvals id to) approvals)))
(define-fun e () Words (ite move (store epochs id nextEpoch) epochs))
(define-fun p () Words (ite payment (store payStamp id expected) payStamp))
(define-fun c () Words (ite content (store contentStamp id expected) contentStamp))
(define-fun d () Accounts (ite payment (store destinations id to) destinations))
(define-fun l () Words (ite content (store lengths id newLength) lengths))
(define-fun pay ((i Word) (es Words) (ps Words) (ds Accounts)) Addr
 (ite (= (select ps i) (select es i)) (select ds i) nil))
(define-fun size ((i Word) (es Words) (cs Words) (ls Words)) Word
 (ite (= (select cs i) (select es i)) (select ls i) zero))
"""

claims = {
    'invariant_preserved': '(valid watch o a e p c)',
    'authorized_transfer': '''(=> transfer (and active (= prior from) (distinct caller nil)
                             (or (= caller prior) (= caller tokenGrant) delegate)))''',
    'moved_and_cleared': '(=> transfer (and (= (select o id) to) (= (select a id) nil)))',
    'transfer_generation': '''(=> move (and (= (select e id) (bvadd oldEpoch one))
                            (bvugt (select e id) oldEpoch)))''',
    'no_double_mint': '(=> mint (and (= prior nil) (= (select o id) to)))',
    'payment_reset': '(=> move (= (pay id e p d) nil))',
    'content_reset': '(=> move (= (size id e c l) zero))',
    'payment_frame': '(=> payment (= (size id e c l) (size id epochs contentStamp lengths)))',
    'content_frame': '(=> content (= (pay id e p d) (pay id epochs payStamp destinations)))',
    'approval_authority': '(=> approve (and (distinct caller nil) (or (= caller prior) delegate)))',
    'other_id_frame': '''(=> (distinct watch id)
        (and (= (select o watch) (select owners watch)) (= (select a watch) (select approvals watch))
             (= (select e watch) (select epochs watch)) (= (select p watch) (select payStamp watch))
             (= (select c watch) (select contentStamp watch)) (= (select d watch) (select destinations watch))
             (= (select l watch) (select lengths watch))))'''
}

# Positive reachability controls prevent successful implications due to empty transition classes.
covers = {
    'owner_self': '(and transfer (= prior to) (= prior caller))',
    'single_only': '(and transfer (not delegate) (distinct caller prior) (= caller tokenGrant))',
    'operator_only': '(and transfer delegate (distinct caller prior) (distinct caller tokenGrant))',
    'mint': 'mint',
    'payment': 'payment',
    'content': 'content',
    'approval': 'approve',
    'both_live': '''(and transfer (distinct (pay id epochs payStamp destinations) nil)
                         (distinct (size id epochs contentStamp lengths) zero))''',
    'boundary': '(and transfer (= oldEpoch (bvsub (bvnot zero) one)))'
}
results = {}


def check(name, spec, queries):
    problem = spec + ''.join('(push 1)\n(assert ' + expr + ')\n(check-sat)\n(pop 1)\n' for expr in queries.values())
    output = run([z3, '-in', '-smt2', '-T:10', '-memory:256'], problem, 13).splitlines()
    assert len(output) == len(queries), output
    results[name] = dict(sha256=digest(problem.encode()), answers=dict(zip(queries, output)))
    print(name, dict(zip(queries, output)), flush=True)


bad = {name: '(and ok (not ' + expr + '))' for name, expr in claims.items()}
check('violations', model, {'base': '(and initial (not (before watch)))', **bad})
check('witnesses', model, {name: '(and ok ' + expr + ')' for name, expr in covers.items()})
check('unpatched', model.replace('(define-fun guard () Bool (distinct caller nil))', '(define-fun guard () Bool true)'),
      {'previous_assertion': '''(and ok transfer active (= caller nil) (distinct tokenGrant nil)
                                  (not operatorGrant) (distinct prior to))''',
       'zero_approval': '(and ok approve (= caller nil) (distinct to nil))',
       'zero_from': '(and ok transfer (= caller nil) (not active))'})
check('mutation', model.replace('nextEpoch () Word (bvadd oldEpoch one)', 'nextEpoch () Word oldEpoch'),
      {name:bad[name] for name in ('transfer_generation', 'payment_reset', 'content_reset')})
for section, data in results.items():
    expected = 'unsat' if section == 'violations' else 'sat'
    assert all(v == expected for v in data['answers'].values())
(work/'composition.json').write_bytes((json.dumps(results, indent=2, sort_keys=True)+'\n').encode())
# END full-width transition model and induction checks
