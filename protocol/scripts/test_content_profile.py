"""START research vectors only. No runtime integration or content retrieval."""
from hashlib import sha256
import unittest

# Minimal binary envelopes including the two-byte namespace.
IPFS = bytes.fromhex("e30101701220")
IPNS = bytes.fromhex("e5010172002408011220")


def proposed_shape(value):
    return any(len(value) == len(prefix) + 32 and value.startswith(prefix) for prefix in (IPFS, IPNS))


class NarrowProfile(unittest.TestCase):
    def test_binary_lengths(self):
        digest = sha256(b"synthetic").digest()
        # Public Ed25519 basepoint encoding used only for structural tests.
        public = bytes.fromhex("58"+"66"*31)
        for prefix, data, length in [(IPFS,digest,38),(IPNS,public,42)]:
            value = prefix + data
            self.assertEqual(len(value), length)
            self.assertTrue(proposed_shape(value))
            self.assertFalse(proposed_shape(value[:-1]))
            self.assertFalse(proposed_shape(value+b"/"))
            for i in range(len(prefix)):
                changed = bytearray(value)
                changed[i] ^= 1
                self.assertFalse(proposed_shape(changed))

    def test_wrong_form(self):
        for data in (b"", b"ipfs://a", b"ipns://a", b"bafy", bytes(129),
                     bytes.fromhex("e3810001701220")+bytes(32),
                     bytes.fromhex("e30101551220")+bytes(32),
                     bytes.fromhex("e50101721220")+bytes(32)):
            self.assertFalse(proposed_shape(data))

    def test_shape_cannot_prove_valid_content_or_key(self):
        self.assertTrue(proposed_shape(IPNS+bytes(32)))
        self.assertTrue(proposed_shape(IPFS+bytes(32)))


if __name__ == "__main__":
    unittest.main()
# END research vectors
