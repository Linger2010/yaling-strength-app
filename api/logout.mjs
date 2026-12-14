import {headers,setCookie,json} from './_auth.mjs';
export default function handler(req,res){headers(res);if(req.method!=='POST')return json(res,405,{error:'Method not allowed'});res.setHeader('Set-Cookie',setCookie('__Host-strength_session','',0));return json(res,200,{ok:true});}
