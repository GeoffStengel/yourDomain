"""Owner checkout only. Read-only favicon, candidate and local guard checks. No staging."""
import hashlib
import io
from pathlib import Path
import runpy
import subprocess
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
ICON = '36cba18fc2ffb66dea7df4e3495b56f8c8842998d528fb2b8740694be339fe0f'
GUARD = '188ea6a40ce4db7ba17595f8afa50cac94308c6bf29ff80f358f7f5f5a326faa'


def git(*args):
    return subprocess.check_output(['git', '--no-optional-locks', *args], cwd=ROOT)


class Publication(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        script = ROOT / '.git/hooks/guard.py'
        if not script.is_file() or hashlib.sha256(script.read_bytes()).hexdigest() != GUARD:
            raise RuntimeError('Review the local guard before executing it')
        cls.guard = runpy.run_path(str(script))
        cls.icon = (ROOT / 'favicon.svg').read_bytes()

    def test_exact_icon_only(self):
        self.assertEqual(hashlib.sha256(self.icon).hexdigest(), ICON)
        self.assertEqual(git('hash-object', '--path=favicon.svg', 'favicon.svg'),
                         git('hash-object', '--no-filters', 'favicon.svg'))
        self.guard['inspect']([('favicon.svg', self.icon)])
        for name in ('photos/favicon.svg', 'ICON.svg', 'favicon.SVG', 'other.svg', './favicon.svg'):
            with self.assertRaises(SystemExit):
                self.guard['safe'](name, self.icon)
        for changed in (None, b'', self.icon+b' ', self.icon.replace(b'#42f5da', b'#42f5db'),
                        b'<svg><script/></svg>', b'<svg onload="x"/>', b'<svg><image href="x"/></svg>'):
            with self.assertRaises(SystemExit):
                self.guard['safe']('favicon.svg', changed)

    def test_local_history_blob(self):
        # Exercise only the guard's parsing, with synthetic objects and no network or Git writes.
        outgoing = self.guard['outgoing']
        tip, oid = '1'*40, '2'*40
        for valid in (False, True):
            def fixture(command, *args):
                if command == 'rev-parse':
                    return b'false\n'
                if command == 'rev-list':
                    return tip.encode()
                if command == 'ls-tree':
                    return b'100644 blob ' + oid.encode() + b'\tfavicon.svg\0'
                if command == 'cat-file':
                    if args[0] == '-t':
                        return b'commit'
                    if args[0] == 'commit':
                        return b'fixture'
                    self.assertEqual(args, ('blob', oid))
                    return self.icon if valid else self.icon+b' '
                raise AssertionError(command)
            update = 'refs/heads/master ' + tip + ' refs/heads/master ' + '0'*40
            with patch.dict(outgoing.__globals__, git=fixture), patch.object(sys, 'stdin', io.StringIO(update)):
                # With no remote arguments the final destination check must still reject the fixture.
                with self.assertRaisesRegex(SystemExit, 'no approved remote' if valid else 'unreviewed format'):
                    outgoing()

    def test_existing_exclusions_and_oversize(self):
        private = ['.env', '.aws/test', 'private/a.txt', 'local/review-v083/baseline.zip',
                   'local/review-v083/after.json', 'local/review-v090/start.zip', 'local/review-v091/start.zip',
                   'local/v050/moop-runtime.hex', 'local/yourdomain-browser-test/Local State',
                   'protocol/foundry.toml', 'protocol/cache/state.json',
                   'protocol/out/x.json', 'screenshots/home.png', 'broadcast/tx.json', 'x.key', 'node_modules/x.js']
        self.assertEqual(len(git('check-ignore', '--', *private).splitlines()), len(private))
        for name in private:
            with self.assertRaises(SystemExit):
                self.guard['safe'](name, self.icon)
        for data in (b'a\0b', b'x'*2000001):
            with self.assertRaises(SystemExit):
                self.guard['inspect']([('x.txt', data)])

    def test_owner_controls(self):
        hooks = ROOT / '.git/hooks'
        self.assertEqual(Path(git('config', '--get', 'core.hooksPath').decode().strip()).resolve(), hooks.resolve())
        entries = {
            'pre-commit': 'b44060d82c17d46eb0b6a7e2612934165570e02de259ad54c57d7533ca9a4482',
            'pre-push': '2b1256d8864b260f0b17319ac70afd5ab93d77628deda93780aa9e7cc9ba4b50',
            'commit-msg': '000fde72564f2fcf1db929ec22a88818871431b9612755d652686a03a26d4eeb',
        }
        for name, digest in entries.items():
            self.assertEqual(hashlib.sha256((hooks / name).read_bytes()).hexdigest(), digest)
        # Check the configured destination locally. Do not log its value or initiate any transport.
        url = git('config', '--get-all', 'remote.origin.url').decode().splitlines()
        self.assertTrue(len(url) == 1 and ['origin', *url] == (hooks / 'approved-remote.txt').read_text().splitlines())
        self.assertFalse(git('diff', '--cached', '--name-only'))
        for value in (b'AK' + b'IA' + b'X' * 16, b'0x' + b'a' * 64):
            with self.assertRaises(SystemExit):
                self.guard['inspect']([('sample.txt', value)])

    def test_current_candidates(self):
        initial = git('ls-files', '-s', '-z')
        self.assertFalse(git('ls-files', '-ci', '--exclude-standard', '-z'))
        names = git('ls-files', '--cached', '--others', '--exclude-standard', '-z').decode().split('\0')[:-1]
        self.assertEqual(len(names), len({name.casefold() for name in names}))
        self.assertIn('favicon.svg', names)
        for name in names:
            file = ROOT / name
            self.assertTrue(file.is_file() and not file.is_symlink() and file.resolve().is_relative_to(ROOT))
        self.guard['inspect']((name, (ROOT / name).read_bytes()) for name in names)
        self.assertEqual(git('ls-files', '-s', '-z'), initial)
        print('Guard inspected', len(names), 'current source candidates. Index unchanged.')


if __name__ == '__main__':
    unittest.main(verbosity=2)
