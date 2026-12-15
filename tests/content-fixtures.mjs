import { createHash, generateKeyPairSync, sign } from 'node:crypto';
const cat = (...items) => Buffer.concat(items.map(v => Buffer.from(v)));
const hex = s => Buffer.from(s, 'hex');
const num = n => n < 128 ? [n] : [128 + n % 128, n >> 7];
const field = (tag, data) => cat([tag], num(data.length), data);
function path(type, bytes) {
  const bits = [...bytes].map(b => b.toString(2).padStart(8, '0')).join('');
  return '/' + type + '/b' + bits.match(/.{1,5}/g).map(b =>
    'abcdefghijklmnopqrstuvwxyz234567'[parseInt(b.padEnd(5, '0'), 2)]).join('');
}
function block(body, codec = 112) {
  const digest = createHash('sha256').update(body).digest();
  const cid = cat(codec ? [1,codec,18,32] : [18,32],digest);
  return { cid, digest, body, frame: cat(num(cid.length + body.length),cid,body) };
}
const link = (child, name = '') => field(18, cat(field(10, child.cid), field(18, name)));
export function fixture(name = 'index.html', type = 1, extra = false, mismatch = false) {
  const a = block(Buffer.from('<script>'), 85);
  const b = block(field(10, cat([8,2], field(18,'hello'), [24,5])), 0);
  const file = block(cat(link(a), link(b), field(10,[8,2,24,13,32,8,32,mismatch ? 6 : 5])));
  const root = block(cat(link(file,name),extra ? link(file,name) : [],field(10,[8,type])));
  const header = cat([58], hex('a265726f6f747381d82a582500'),root.cid,hex('6776657273696f6e01'));
  return { car:cat(header,root.frame,file.frame,a.frame,b.frame), digest:root.digest, cid:path('ipfs',root.cid), leaf:b.frame };
}


// Deterministic tiny three-file tree. All paths are checked before selecting one file.
export function tree(format = 'dag', badNanos = false) {
  const wrap = (root, rest) => {
    const header = cat([22+root.cid.length],hex('a265726f6f747381d82a58'),[root.cid.length+1,0],root.cid,hex('6776657273696f6e01'));
    let cid = path('ipfs',root.cid);
    if (format === 'v0') {
      const base58Alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
      let n = BigInt('0x' + root.cid.toString('hex')), encodedCid = '';
      while (n) {
        encodedCid = base58Alphabet[Number(n % 58n)] + encodedCid;
        n /= 58n;
      }
      cid = '/ipfs/' + encodedCid;
    }
    return { cid, digest:root.digest, car:cat(header, root.frame,...rest.map(item => item.frame)) };
  };
  const page = block(Buffer.from('<script>hello'),85);
  if (format === 'raw') return wrap(page,[]);
  const asset = block(field(10,cat([8,0],field(18,'main'),[24,4])),0);
  const assets = block(cat(link(asset,'main.css'),field(10,[8,1])));
  const nested = block(Buffer.from('guide'),85);
  const docs = block(cat(link(nested,'index.html'),field(10,[8,1])));
  const meta = field(66,[8,42,21,0,0,0,badNanos ? 255 : 0]);
  const root = block(cat(link(assets,'assets'),link(docs,'docs'),link(page,'index.html'),
    field(10,cat([8,1,56,237,3],meta))),format === 'v0' ? 0 : 112);
  return wrap(root,[assets,asset,docs,nested,page]);
}

const pair = generateKeyPairSync('ed25519');
export const publisher = path('ipns', cat([1,114,0,36,8,1,18,32],pair.publicKey.export({ type:'spki', format:'der' }).subarray(-32)));
export function record(sequence, cid = fixture().cid, expiry = '2099-12-31T23:59:59.000000000Z') {
  const body = cat([165,99],'TTL',[1,101],'Value',[88,cid.length],cid,[104],'Sequence',[sequence,104],
    'Validity',[88,expiry.length],expiry,[108],'ValidityType',[0]);
  const sig = sign(null,cat('ipns-signature:',body), pair.privateKey);
  return cat(field(66,sig),field(74,body));
}
if (process.argv[2] === 'vectors') console.log(JSON.stringify({
  publisher, car:tree().car.toString('base64'), high:record(9,tree().cid).toString('base64'),
  low:record(8,tree().cid).toString('base64'), conflict:record(10,fixture().cid).toString('base64'),
  ten:record(10,tree().cid).toString('base64'), eleven:record(11,tree().cid).toString('base64')
}));
