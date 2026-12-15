"""Disposable, serialized Anvil actions. No browser-supplied calldata, signing or RPC."""
import re
import secrets
import threading
import time

from lab_records import details, encode_pointer
from local_reader import (ACCOUNTS, CHAIN, NFT, REG, SUFFIXES, TAG, UNIT, Reader,
                          dynamic, isolated_node, require, word)

GENESIS = '0x34db628597c11034f087fc5c8f959c6b2334ae0877cd6aa9cdd5605ab58f4b49'
GAS_PRICE = 3_000_000_000
SELECTORS = {'commit': (REG, 'f14fcbc8'), 'reveal': (REG, '37389df2'),
             'payment': (NFT, 'd29fae84'), 'website': (NFT, '257fb18e'), 'transfer': (NFT, '23b872dd')}


class Reject(ValueError):
    """Only fixed, public explanations may be sent to the browser."""


def ensure(condition, message):
    if not condition:
        raise Reject(message)


def split_name(name):
    require(isinstance(name, str) and name.count('.') == 1)
    label, suffix = name.split('.')
    require(re.fullmatch('[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])', label)
            and not label.startswith('xn--') and suffix in SUFFIXES)
    return label, SUFFIXES.index(suffix) + 1


class Lab(Reader):
    # START verified chain transitions
    def __init__(self, child, port):
        super().__init__(child, port)
        self.lock = threading.Lock()
        self.tip = GENESIS
        self.height = 100
        self.pending = {}
        self.reviews = {}
        self.names = {'studio.example'}
        self.blocked = False

    def head(self):
        require(self.rpc('eth_chainId') == CHAIN)
        block = self.rpc('eth_getBlockByNumber', 'latest', False)
        require(block['hash'] == self.tip and block['number'] == hex(self.height))
        return self.tip

    def verify(self):
        super().verify()
        require(self.rpc('eth_getBlockByNumber', '0x64', False)['hash'] == GENESIS)
        for selector, value in [('a395e16d', 120), ('f2f62b30', 86400)]:
            require(self.view(REG, selector) == word(value))

    def view(self, address, selector, args=''):
        require(address in (REG, NFT) and selector in (
            'a395e16d', 'f2f62b30', '9818a8c8', 'c18dd493', 'baa0b806', 'c87b56dd', '70a08231'))
        data = self.rpc('eth_call', {'to': address, 'data': '0x' + selector + args}, 'latest')
        require(isinstance(data, str) and re.fullmatch('0x(?:[a-f0-9]{64})+', data))
        return data[2:]

    def timestamp(self):
        return int(self.rpc('eth_getBlockByNumber', 'latest', False)['timestamp'], 16)

    def advance(self, tx):
        block = self.rpc('eth_getBlockByNumber', 'latest', False)
        require(block['parentHash'] == self.tip and block['number'] == hex(self.height + 1))
        require(block['transactions'] == ([tx] if tx else []))
        self.tip = block['hash']
        self.height += 1
        self.verify()

    def request_tx(self, account, plan):
        action, args, value = plan
        target, selector = SELECTORS[action]
        require(account in ACCOUNTS and 0 <= value <= UNIT // 2 and (not value or action == 'reveal'))
        require(re.fullmatch('(?:[0-9a-f]{64})+', args))
        return dict(to=target, data='0x' + selector + args, value=hex(value),
                    gasPrice=hex(GAS_PRICE), chainId=CHAIN, **{'from': account})

    def estimate(self, tx):
        units = int(self._transport('eth_estimateGas', tx), 16)
        require(21000 <= units <= 1200000)
        return units

    def send(self, account, plan, limit):
        tx = self.request_tx(account, plan)
        ensure(self.estimate(tx) <= limit, 'Gas changed. Review again.')
        require(int(self._transport('eth_getBalance', account, 'latest'), 16)
                >= limit * GAS_PRICE + plan[2])
        tx['gas'] = hex(limit)
        self.verify()
        # Ambiguous submission or readback locks writes. Never auto-resubmit.
        self.blocked = True
        txid = self._transport('eth_sendTransaction', tx)
        require(re.fullmatch('0x[a-f0-9]{64}', txid))
        receipt = self._transport('eth_getTransactionReceipt', txid)
        self.advance(txid)
        require(receipt['transactionHash'] == txid and receipt['blockHash'] == self.tip
                and receipt['from'] == account and receipt['to'] == tx['to'])
        actual = self._transport('eth_getTransactionByHash', txid)
        require(actual['hash'] == txid and actual['blockHash'] == self.tip
                and actual['gasPrice'] == tx['gasPrice'] == receipt['effectiveGasPrice']
                and 21000 <= int(receipt['gasUsed'], 16) <= limit)
        require(actual['input'] == tx['data'] and actual['value'] == tx['value']
                and actual['chainId'] == CHAIN and actual['gas'] == tx['gas']
                and actual['from'] == account and actual['to'] == tx['to'])
        if receipt['status'] == '0x0':
            self.blocked = False
            raise Reject('Transaction reverted. Refresh and review before trying again. Test gas was spent.')
        require(receipt['status'] == '0x1')
        return dict(transaction=txid, gas=int(receipt['gasUsed'], 16))
    # END verified chain transitions

    # START bidder-bound commit and reveal
    def commitment(self, account, name, discounted, fee):
        label, extension = split_name(name)
        deadline = self.timestamp() + 86400
        body = (word(extension) + word(224) + word(account) + secrets.token_hex(32)
                + word(discounted) + word(fee) + word(deadline) + dynamic(label))
        key = self.view(REG, '9818a8c8', word(account) + word(64) + body)
        # Reconstruct the qualified digest from the canonical identity and intent.
        commit_tag = self.rpc('web3_sha3', '0x' + b'YourDomain:Commit:v1'.hex())
        token = self.rpc('web3_sha3', '0x' + TAG + word(extension) + word(96) + dynamic(label))
        encoded = ''.join(map(word, (commit_tag, CHAIN, REG, NFT, token, account))) + body[128:448]
        require(len(key) == 64 and self.rpc('web3_sha3', '0x' + encoded) == '0x' + key)
        return dict(body=body, key=key, fee=fee, deadline=deadline, discounted=discounted, name=name)

    def progress(self, account):
        pending = self.pending.get(account)
        if not pending:
            return None
        data = self.view(REG, 'c18dd493', word(account) + pending['key'])
        require(data == word(pending['stamp']) + word(pending['height']))
        elapsed = max(int(time.monotonic() - pending['started']), self.timestamp() - pending['stamp'])
        return dict(height=pending['height'], name=pending['name'], fee=str(pending['fee']), discounted=pending['discounted'],
                    remaining=max(0, 120 - elapsed),
                    expires=max(0, min(86400, pending['deadline'] - pending['stamp']) - elapsed))

    def price(self, account, name, discounted):
        label, extension = split_name(name)
        row = self.snapshot(account, label)['rows'][extension-1]
        ensure(not row['owner'], 'This name is already registered. Search again.')
        fee = row['discounted' if discounted else 'standard']
        ensure(fee, 'Discount unavailable. Check your balance or choose standard pricing.')
        return int(fee)

    def plan(self, account, action, name, value, draft=None):
        if action == 'commit':
            ensure(account not in self.pending, 'Finish or cancel your pending registration first.')
            require(value in ('standard', 'discount'))
            fee = self.price(account, name, value == 'discount')
            intent = draft or self.commitment(account, name, value == 'discount', fee)
            ensure(intent['fee'] == fee, 'Price changed. Review again.')
            return ('commit', intent['key'], 0), intent
        if action == 'reveal':
            progress = self.progress(account)
            ensure(progress and progress['name'] == name and not value, 'Registration missing. Refresh.')
            ensure(progress['expires'], 'Commitment expired. Cancel it and start again.')
            ensure(not progress['remaining'], 'Wait two minutes after the first step.')
            intent = self.pending[account]
            ensure(self.price(account, name, intent['discounted']) == intent['fee'], 'Pricing changed.')
            # Anvil mines on demand. Materialize elapsed wall time, never skip the waiting period.
            if self.timestamp() < intent['stamp'] + 120:
                self.verify()
                self._transport('evm_mine', intent['stamp'] + 120)
                self.advance(None)
            return ('reveal', word(32) + intent['body'], intent['fee']), intent
        return self.manage(account, action, name, value)

    def record(self, account, name, metadata=False):
        label, i = split_name(name)
        row = self.lookup(label, i, account, False)
        ensure(row['owner'] == account, 'Ownership changed. Only the current owner can manage this name.')
        return details(self, row, metadata)

    def manage(self, account, action, name, value):
        row = self.record(account, name)
        token = row['token'][2:]
        prefix = token + word(int(row['epoch']))
        if action == 'payment':
            ensure(not value or value in ACCOUNTS, 'Choose a local test account.')
            args = prefix + word(value or 0)
        elif action == 'website':
            try:
                pointer = encode_pointer(value)
            except ValueError:
                raise Reject('Use a canonical /ipfs/b… or /ipns/b… root in the supported profile.')
            args = prefix + word(96) + word(len(pointer)) + pointer.hex().ljust(64*((len(pointer)+31)//32), '0')
        elif action == 'transfer':
            ensure(value in ACCOUNTS and value != account, 'Choose a different local test owner.')
            args = word(account) + word(value) + token
        else:
            raise Reject('Unsupported action.')
        return (action, args, 0), dict(name=name, before=row, value=value)

    def check_records(self, account, action, intent):
        before, value = intent['before'], intent['value']
        owner = value if action == 'transfer' else account
        row = self.record(owner, intent['name'])
        require(row['token'] == before['token'])
        if action == 'transfer':
            require(int(row['epoch']) == int(before['epoch']) + 1)
            require(row['payment'] is None and row['content'] == '')
        else:
            require(row['epoch'] == before['epoch'])
            require(row['payment'] == ((value or None) if action == 'payment' else before['payment']))
            require(row['content'] == (value if action == 'website' else before['content']))

    def readback(self, account, action, intent):
        name = intent['name']
        if action == 'commit':
            data = self.view(REG, 'c18dd493', word(account) + intent['key'])
            require(data == word(self.timestamp()) + word(self.height))
            intent.update(stamp=self.timestamp(), height=self.height, started=time.monotonic())
            self.pending[account] = intent
            return
        if action != 'reveal':
            return self.check_records(account, action, intent)
        require(self.view(REG, 'c18dd493', word(account) + intent['key']) == word(0) * 2)
        label, i = split_name(name)
        row = self.lookup(label, i, account, False)
        require(row['owner'] == account and row['payment'] is None)
        require(details(self, row)['content'] == '' and row['epoch'] == '1')
        self.names.add(name)
        del self.pending[account]
    # END bidder-bound commit and reveal

    # START serialized two-step confirmation
    def describe(self, account, label):
        result = self.snapshot(account, label)
        for row in result['rows']:
            if row['owner']:
                details(self, row)
        if not label:
            holdings = []
            for name in sorted(self.names):
                base, i = split_name(name)
                row = self.lookup(base, i, account, False)
                if row['owner'] == account:
                    holdings.append(details(self, row, True))
            require(self.view(NFT, '70a08231', word(account)) == word(len(holdings)))
            result.update(holdings=holdings, accounts=ACCOUNTS)
        result.update(pending=self.progress(account), blocked=self.blocked)
        self.head()
        return result

    def dispatch(self, request):
        with self.lock:
            require(type(request) is dict and type(request.get('index')) is int)
            index = request['index']
            require(0 <= index < len(ACCOUNTS))
            account = ACCOUNTS[index]
            op = request['op']
            if op == 'read':
                require(set(request) == {'op', 'index', 'label'})
                return self.describe(account, request['label'])
            self.verify()
            ensure(not self.blocked, 'Submission uncertain. Writes locked. Inspect ownership and restart the lab.')
            if op == 'cancel':
                require(set(request) == {'op', 'index', 'name', 'height'} and type(request['height']) is int)
                current = self.pending.get(account)
                ensure(current and current['name'] == request['name'] and current['height'] == request['height'],
                       'Registration changed. Refresh.')
                del self.pending[account]
                self.reviews.pop(account, None)
                return dict(canceled=True)
            if op == 'review':
                require(set(request) == {'op', 'index', 'action', 'name', 'value'})
                action, name, value = request['action'], request['name'], request['value']
                require(all(isinstance(s, str) for s in (action, name, value)))
                split_name(name)
                plan, intent = self.plan(account, action, name, value)
                units = self.estimate(self.request_tx(account, plan))
                limit = units * 5 // 4 + 5000
                ticket = secrets.token_hex(24)
                review = dict(ticket=ticket, name=name, action=action, account=account, value=value,
                              gas=units, maxGasWei=str(limit * GAS_PRICE), payable=str(plan[2]),
                              fee=str(intent.get('fee', 0)))
                self.reviews[account] = (review.copy(), time.monotonic(), self.tip, plan, intent, limit, value)
                return review
            require(op == 'confirm' and set(request) == {'op', 'index', 'review'})
            review = self.reviews.get(account)
            ensure(review and review[0] == request['review'], 'Review no longer active. Refresh first.')
            _, created, block, plan, intent, limit, value = self.reviews.pop(account)
            ensure(time.monotonic() - created < 60 and block == self.tip, 'Review expired. Check the latest price.')
            current, _ = self.plan(account, plan[0], intent['name'], value, intent)
            ensure(current == plan, 'Details changed. Review again.')
            result = self.send(account, plan, limit)
            self.readback(account, plan[0], intent)
            self.blocked = False
            return result
    # END serialized two-step confirmation
