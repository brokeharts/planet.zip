const {get,K,U}=require('./scr.cjs');const pop=x=>{let n=0;while(x){n+=x&1;x>>=1}return n};
// [op, args...] steps of one script
function parse(s){const w=s.map(v=>v&0xffff),o=[];let i=1,end=w.length;while(i<end){if(w[i]===0xfcbd){i++;continue}const n=pop(w[i]>>8);o.push([w[i],w.slice(i+1,i+1+n),i+1]);i+=1+n}return{h:w.slice(0,1),o,ok:i===end}}
const kind=(op)=>(op&0x8000)?((op&255)===1?'pic':(op&255)===0x10?'kid':(op&255)===0xe?'snd':0):0;
const sig=(e,i,d=3)=>{const p=parse(get(e,i));return p.o.map(([op,a])=>{const k=kind(op);return op.toString(16)+':'+a.map((v,j)=>j===0&&k?(k==='kid'&&d?'('+sig(e,v,d-1)+')':'#'):v).join(',')}).join(' ')};
const pics=(e,i,s=new Set)=>{for(const [op,a] of parse(get(e,i)).o){const k=kind(op);if(k==='pic')s.add(a[0]);if(k==='kid')pics(e,a[0],s)}return s};
const count=e=>{get(e,0);return K[e].a.length-1};
module.exports={parse,kind,sig,pics,count,get,K,U};
if(require.main===module){let bad=0,ops={};for(const e of['neon','glacier','water']){for(let i=0;i<count(e);i++){const p=parse(get(e,i));if(!p.ok)bad++;for(const[op,a]of p.o){const c=op&255;(ops[c]||=[0,new Set])[0]++;ops[c][1].add(op>>8)}}const R=K[e].R;let out=0;for(let i=0;i<count(e);i++)for(const[op,a]of parse(get(e,i)).o){const k=kind(op);if(k==='pic'&&a[0]>=R.entries.length||k==='kid'&&a[0]>=count(e))out++}console.log(e,count(e),'badly parsed',bad,'numbers out of range',out)}
console.log(Object.entries(ops).map(([c,[n,s]])=>`${(+c).toString(16)}:${n}`).join(' '))}
