// ZIP sin compresión (método 0) con validación estricta. Solo lee copias creadas por O&C (v0.1.1, v0.2.0 y v0.2.1).
export const LIM={files:2000,total:100e6,one:50e6,man:2e6};
const T=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
export const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0};
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
// Objeto sin prototipo: seguro para claves como "__proto__", "constructor" o "prototype".
export const nul=()=>Object.create(null);
// Clave de colisión: dos nombres con la misma clave no pueden convivir (mayúsculas/minúsculas y Unicode NFC/NFD).
export const keyOf=p=>p.normalize('NFC').toLowerCase();
const LONE=/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/;
export function checkPath(p){
 const invalidSegment=s=>{
  if(!s||s==='.'||s==='..'||s==='__proto__'||/[. ]$/.test(s)||/[<>:"|?*]/.test(s))return true;
  // Nombres de dispositivo reservados por Windows, incluso si llevan extensión.
  const base=s.split('.')[0].replace(/[ .]+$/,'').toUpperCase();
  return /^(CON|PRN|AUX|NUL|CONIN\\$|CONOUT\\$|COM[1-9¹²³]|LPT[1-9¹²³])$/.test(base);
 };
 if(typeof p!=='string'||!p||p.length>200||/^[\/\\]|^[A-Za-z]:|\\|[\x00-\x1f\x7f]/.test(p)||LONE.test(p)||p.split('/').some(invalidSegment))throw Error('Ruta no permitida o no portable: '+String(p).slice(0,60))}
export function checkCollisions(names){const m=new Map();for(const n of names){const k=keyOf(n);if(m.has(k))throw Error(`Nombres que solo se diferencian en mayúsculas/minúsculas o Unicode: «${m.get(k)}» y «${n}»`);m.set(k,n)}}
const DOS_DATE=0x0021; // 1980-01-01 (fecha DOS válida; los ZIP no guardan la fecha real)
export function zip(files){const parts=[],cd=[];let off=0,n=0;
 for(const[name,b]of Object.entries(files)){const nm=enc.encode(name),c=crc(b),l=b.length;
  if(l>=0xFFFFFFFF||off+30+nm.length+l>=0xFFFFFFFF||n>=0xFFFF)throw Error('ZIP demasiado grande (ZIP64 no admitido)');
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,DOS_DATE,true);h.setUint32(14,c,true);h.setUint32(18,l,true);h.setUint32(22,l,true);h.setUint16(26,nm.length,true);
  parts.push(new Uint8Array(h.buffer),nm,b);
  const d=new DataView(new ArrayBuffer(46));d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(14,DOS_DATE,true);d.setUint32(16,c,true);d.setUint32(20,l,true);d.setUint32(24,l,true);d.setUint16(28,nm.length,true);d.setUint32(42,off,true);
  cd.push(new Uint8Array(d.buffer),nm);off+=30+nm.length+l;n++}
 const cs=cd.reduce((s,x)=>s+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,n,true);e.setUint16(10,n,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'})}
const same=(a,b)=>{if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true};
export function unzip(u8){const n=u8.length;if(n<22)throw Error('ZIP demasiado pequeño');const v=new DataView(u8.buffer,u8.byteOffset,n);
 // El registro final debe terminar exactamente al final del archivo (longitud de comentario coherente).
 let e=-1;for(let i=n-22;i>=Math.max(0,n-22-65535);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===n){e=i;break}
 if(e<0)throw Error('ZIP incompleto: falta el final del archivo');
 const cnt=v.getUint16(e+10,true),csz=v.getUint32(e+12,true),cof=v.getUint32(e+16,true);
 if(cnt===0xFFFF||csz===0xFFFFFFFF||cof===0xFFFFFFFF)throw Error('ZIP64 no admitido');
 if(v.getUint16(e+8,true)!==cnt||v.getUint16(e+4,true)||v.getUint16(e+6,true))throw Error('ZIP multi-disco no admitido');
 if(cnt>LIM.files+1)throw Error('Demasiados archivos');if(cof+csz>e)throw Error('Directorio central fuera de rango');
 const o=nul(),seen=new Set(),rg=[],cend=cof+csz;let p=cof,tot=0;
 for(let i=0;i<cnt;i++){if(p+46>cend||v.getUint32(p,true)!==0x02014b50)throw Error('Directorio central dañado');
  const fl=v.getUint16(p+8,true),mt=v.getUint16(p+10,true),cc=v.getUint32(p+16,true),cs=v.getUint32(p+20,true),us=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),kl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true);
  if(p+46+nl+xl+kl>cend)throw Error('Directorio central dañado (entrada fuera de rango)');
  if(fl&1)throw Error('ZIP cifrado no admitido');
  if(fl&~0x800)throw Error('ZIP con características no admitidas (indicadores 0x'+fl.toString(16)+')');
  if(mt!==0||cs!==us)throw Error('ZIP comprimido: solo copias creadas por O&C');
  if(cs===0xFFFFFFFF||lo===0xFFFFFFFF)throw Error('ZIP64 no admitido');
  if(us>LIM.one||(tot+=us)>LIM.total+LIM.man)throw Error('Contenido demasiado grande');
  let nm;try{nm=dec.decode(u8.subarray(p+46,p+46+nl))}catch{throw Error('Nombre de archivo ilegible')}
  const sk=keyOf(nm);if(seen.has(sk))throw Error('Nombre duplicado: '+nm);seen.add(sk);
  if(lo+30>cof||v.getUint32(lo,true)!==0x04034b50)throw Error('Cabecera local dañada: '+nm);
  const lf=v.getUint16(lo+6,true),lm=v.getUint16(lo+8,true),lc=v.getUint32(lo+14,true),lcs=v.getUint32(lo+18,true),lus=v.getUint32(lo+22,true),ln=v.getUint16(lo+26,true),lx=v.getUint16(lo+28,true),s=lo+30+ln+lx;
  if(lf&~0x800)throw Error('Cabecera local con indicadores no admitidos: '+nm);
  if(lm!==0||lc!==cc||lcs!==cs||lus!==us||ln!==nl||!same(u8.subarray(lo+30,lo+30+ln),u8.subarray(p+46,p+46+nl)))throw Error('Cabeceras inconsistentes: '+nm);
  if(s+us>cof)throw Error('Datos fuera de rango: '+nm);
  rg.push([lo,s+us,nm]);
  const d=u8.slice(s,s+us);if(crc(d)!==cc)throw Error('CRC32 incorrecto: '+nm);
  o[nm]=d;p+=46+nl+xl+kl}
 if(p!==cend)throw Error('Directorio central inconsistente');
 rg.sort((a,b)=>a[0]-b[0]);for(let i=1;i<rg.length;i++)if(rg[i][0]<rg[i-1][1])throw Error('Entradas superpuestas: '+rg[i-1][2]+' / '+rg[i][2]);
 return o}
