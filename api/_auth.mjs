import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
export const ownerId='59341597';
export function headers(res){res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('Vary','Cookie');}
export function config(){const e=process.env; if(!e.GITHUB_CLIENT_ID||!e.GITHUB_CLIENT_SECRET||!e.GITHUB_DATA_TOKEN||!e.SESSION_SECRET||e.SESSION_SECRET.length<32||!e.APP_ORIGIN)throw Error('Server configuration incomplete'); const u=new URL(e.APP_ORIGIN); if(u.protocol!=='https:'||u.origin!==e.APP_ORIGIN)throw Error('Invalid origin'); return e;}
export function cookie(req,name){return (req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='))?.slice(name.length+1)||'';}
export function setCookie(name,value,maxAge){return name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+maxAge;}
export function sign(data,secret){const payload=Buffer.from(JSON.stringify(data)).toString('base64url');return payload+'.'+createHmac('sha256',secret).update(payload).digest('base64url');}
export function verify(token,secret){try{const [p,s,...extra]=token.split('.');if(extra.length||!p||!s)return null;const a=Buffer.from(s),b=Buffer.from(createHmac('sha256',secret).update(p).digest('base64url'));if(a.length!==b.length||!timingSafeEqual(a,b))return null;const d=JSON.parse(Buffer.from(p,'base64url').toString());return d.exp>Date.now()?d:null;}catch{return null;}}
export function authorized(req,e){const d=verify(cookie(req,'__Host-strength_session'),e.SESSION_SECRET);return d?.type==='session'&&d?.id===ownerId;}
export function nonce(){return randomBytes(32).toString('base64url');}
export function redirect(res,url){res.statusCode=302;res.setHeader('Location',url);res.end();}
export function json(res,status,data){headers(res);res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data));}
