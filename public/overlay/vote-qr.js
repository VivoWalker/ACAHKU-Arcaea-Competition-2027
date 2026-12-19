// ISO QR Model 2, version 9-L, byte mode. Two RS blocks, mask 0, four-module quiet zone.
window.voteQR = function (canvas, link) {
  const bytes = new TextEncoder().encode(link);
  if (bytes.length > 230) throw Error('Voting link too long');
  const bits = [];
  function push(n,length) {
    for (let i=length-1;i>=0;i--) bits.push((n>>i)&1);
  }
  push(4,4);
  push(bytes.length,8);
  bytes.forEach(b=>push(b,8));
  push(0,4);
  for (let pad=0;bits.length<232*8;pad++) push(pad%2 ? 17 : 236,8);
  const data = Array.from({length:232},(_,i)=>bits.slice(i*8,i*8+8).reduce((a,b)=>2*a+b,0));
  function mul(a,b) {
    let r=0;
    while (b) {
      if (b&1) r ^= a;
      a = (a<<1) ^ (a&128 ? 0x11d : 0);
      b >>= 1;
    }
    return r;
  }
  let generator=[1], power=1;
  for (let i=0;i<30;i++) {
    generator.push(0);
    for (let j=i+1;j>0;j--) generator[j] ^= mul(generator[j-1],power);
    power=mul(power,2);
  }
  const blocks = [data.slice(0,116),data.slice(116)];
  for (const block of blocks) {
    const ec = Array(30).fill(0);
    for (const byte of block) {
      const factor = byte ^ ec.shift();
      ec.push(0);
      for (let i=0;i<30;i++) ec[i] ^= mul(factor,generator[i+1]);
    }
    block.push(...ec);
  }
  bits.length=0;
  for (let i=0;i<146;i++) for (const block of blocks) push(block[i],8);
  const n=53, matrix=Array.from({length:n},()=>Array(n).fill(null));
  const set=(x,y,on)=>{ if (matrix[y] && x>=0 && x<n) matrix[y][x]=!!on; };
  for (let i=0;i<n;i++) { set(i,6,i%2===0); set(6,i,i%2===0); }
  function square(x,y,size) {
    for (let i=-size;i<=size;i++) for (let j=-size;j<=size;j++) {
      const d=Math.max(Math.abs(i),Math.abs(j));
      set(x+i,y+j,size===4 ? d!==2 && d!==4 : d!==1);
    }
  }
  square(3,3,4); square(n-4,3,4); square(3,n-4,4);
  for (const x of [6,26,46]) for (const y of [6,26,46])
    if (x===26 || y===26 || (x===46 && y===46)) square(x,y,2);
  function bch(value,poly,length) {
    let rem=value;
    for (let i=0;i<length;i++) rem=(rem<<1)^((rem>>(length-1))?poly:0);
    return (value<<length)|rem;
  }
  const version=bch(9,0x1f25,12);
  for (let i=0;i<18;i++) {
    const a=n-11+i%3,b=Math.floor(i/3);
    set(a,b,(version>>i)&1); set(b,a,(version>>i)&1);
  }
  const format=bch(8,0x537,10)^0x5412;
  for (let i=0;i<15;i++) {
    const on=(format>>i)&1;
    if (i<8) set(8,i<6?i:i+1,on);
    else set(i===8?7:14-i,8,on);
    if (i<8) set(n-i-1,8,on);
    else set(8,n-15+i,on);
  }
  set(8,n-8,1);
  let k=0, up=true;
  for (let right=n-1;right>0;right-=2) {
    if (right===6) right--;
    for (let j=0;j<n;j++) {
      const y=up?n-1-j:j;
      for (const x of [right,right-1]) if (matrix[y][x]===null) set(x,y,bits[k++]^((x+y)%2===0));
    }
    up=!up;
  }
  canvas.width=canvas.height=(n+8)*6;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='white'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='black';
  matrix.forEach((row,y)=>row.forEach((on,x)=>{ if (on) ctx.fillRect((x+4)*6,(y+4)*6,6,6); }));
};
