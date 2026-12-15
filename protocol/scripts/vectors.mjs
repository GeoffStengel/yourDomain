// START independent Ethereum Keccak and ABI vectors, no external packages
import assert from 'node:assert/strict';
const rotations = [0,1,62,28,27,36,44,6,55,20,3,10,43,25,39,41,45,15,21,8,18,2,61,56,14];
const constants = [
  0x1n,0x8082n,0x800000000000808an,0x8000000080008000n,0x808bn,0x80000001n,
  0x8000000080008081n,0x8000000000008009n,0x8an,0x88n,0x80008009n,0x8000000an,
  0x8000808bn,0x800000000000008bn,0x8000000000008089n,0x8000000000008003n,
  0x8000000000008002n,0x8000000000000080n,0x800an,0x800000008000000an,
  0x8000000080008081n,0x8000000000008080n,0x80000001n,0x8000000080008008n
];
function rotate(value,count) {
  const bits=BigInt(count);
  return BigInt.asUintN(64,(value<<bits)|(value>>(64n-bits)));
}
function keccak(input) {
  const bytes=Buffer.alloc(Math.ceil((input.length+1)/136)*136);
  input.copy(bytes);
  bytes[input.length]=1;
  bytes[bytes.length-1]|=128;
  const state=Array(25).fill(0n);
  for(let offset=0;offset<bytes.length;offset+=136) {
    for(let i=0;i<17;i++)state[i]^=bytes.readBigUInt64LE(offset+i*8);
    for(const constant of constants) {
      const column=Array(5).fill(0n), moved=[];
      for(let i=0;i<25;i++)column[i%5]^=state[i];
      for(let i=0;i<25;i++) {
        const x=i%5,y=Math.floor(i/5);
        const corrected=state[i]^column[(x+4)%5]^rotate(column[(x+1)%5],1);
        moved[y+5*((2*x+3*y)%5)]=rotate(corrected,rotations[i]);
      }
      for(let i=0;i<25;i++) {
        const row=i-i%5;
        state[i]=moved[i]^(~moved[row+(i+1)%5]&moved[row+(i+2)%5]);
      }
      state[0]^=constant;
    }
  }
  const output=Buffer.alloc(32);
  for(let i=0;i<4;i++)output.writeBigUInt64LE(state[i],8*i);
  return output;
}
assert.equal(keccak(Buffer.alloc(0)).toString('hex'),'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470');
const word=value=>Buffer.from(value.toString(16).padStart(64,'0'),'hex');
const tag=keccak(Buffer.from('YourDomain:TopLevel:v1'));
const vectors=[[1,'abc'],[1,'a-2'],[2,'abc'],[1,'longname'],[1,'z'.repeat(63)]].map(([extension,label])=>{
  const data=Buffer.alloc(Math.ceil(label.length/32)*32);
  data.write(label);
  const encoded=Buffer.concat([tag,word(extension),word(96),word(label.length),data]);
  const id='0x'+keccak(encoded).toString('hex');
  return {extension,label,encoded:encoded.toString('hex'),id,decimal:BigInt(id).toString()};
});
console.log(JSON.stringify(vectors,null,2));
// END independent Ethereum Keccak and ABI vectors
