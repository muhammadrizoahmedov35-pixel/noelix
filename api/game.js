import mysql from 'mysql2/promise';
import {createHash,randomBytes} from 'node:crypto';
let pool;
function getPool(){if(pool)return pool;const {NOELIX_DB_HOST:host,NOELIX_DB_PORT:port='4000',NOELIX_DB_USER:user,NOELIX_DB_PASSWORD:password,NOELIX_DB_NAME:database}=process.env;if(!host||!user||!password||!database)throw Error('NOELIX_CONFIG');pool=mysql.createPool({host,port:Number(port),user,password,database,ssl:{minVersion:'TLSv1.2',rejectUnauthorized:true},connectionLimit:3,queueLimit:10,connectTimeout:8000,multipleStatements:false});return pool}
const hash=v=>createHash('sha256').update(v).digest('hex');
const validId=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
const clampStars=v=>Number.isSafeInteger(v)?Math.max(0,Math.min(20,v)):0;
const parts=['Archa','O‘yinchoqlar','Yulduz'];
const view=p=>({id:p.id,name:p.name,stars:Number(p.stars),shield:Number(p.shield),wins:Number(p.wins),parts:parts.slice(0,Number(p.parts)),lostStage:Number(p.lost_stage)});
const pick='id,name,stars,shield,wins,parts,lost_stage,active';
async function state(db,p){const [targets]=await db.execute('SELECT p.id,p.name,p.wins FROM noelix_players p WHERE p.active=1 AND p.id<>? AND NOT EXISTS (SELECT 1 FROM noelix_visits v WHERE v.attacker=? AND v.target_id=p.id) ORDER BY p.updated_at DESC LIMIT 20',[p.id,p.id]);const [leaders]=await db.execute('SELECT name,wins FROM noelix_players WHERE active=1 ORDER BY wins DESC,updated_at ASC LIMIT 20',[]);return{ok:true,player:view(p),targets,leaders}}
function err(message,status=400){const e=new Error(message);e.status=status;return e}
async function tx(db,fn){const c=await db.getConnection();try{await c.beginTransaction();const result=await fn(c);await c.commit();return result}catch(e){await c.rollback();throw e}finally{c.release()}}
export function createHandler(poolProvider=getPool){return async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).json({error:'POST kerak'});
 const raw=req.headers.authorization||'';if(!/^Bearer [a-f0-9]{64}$/.test(raw))return res.status(401).json({error:'O‘yin sessiyasi kerak'});
 if(String(req.headers['content-type']||'').split(';')[0]!=='application/json')return res.status(415).json({error:'JSON kerak'});
 if(Number(req.headers['content-length']||0)>4096)return res.status(413).json({error:'So‘rov katta'});
 let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch{return res.status(400).json({error:'JSON xatosi'})}if(!b||typeof b!=='object')return res.status(400).json({error:'So‘rov noto‘g‘ri'});
 const token=hash(raw.slice(7));
 try{
 const db=poolProvider();let [matches]=await db.execute('SELECT '+pick+' FROM noelix_players WHERE token_hash=?',[token]);let player=matches[0];
 if(b.action==='join'){const name=String(b.name||'').trim();if(!name||name.length>24||/[\u0000-\u001f\u007f<>]/.test(name))throw err('Taxallus noto‘g‘ri');if(!player){const id=randomBytes(16).toString('hex');await db.execute('INSERT INTO noelix_players (id,token_hash,name,stars,shield,wins) VALUES (?,?,?,?,?,?)',[id,token,name,clampStars(b.stars),[-1,0,1,2,3].includes(b.shield)?b.shield:0,0]);[matches]=await db.execute('SELECT '+pick+' FROM noelix_players WHERE token_hash=?',[token]);player=matches[0]}else if(player.lost_stage){await db.execute('UPDATE noelix_players SET name=?,stars=?,lost_stage=0,active=1,parts=0 WHERE id=?',[name,clampStars(b.stars),player.id]);[matches]=await db.execute('SELECT '+pick+' FROM noelix_players WHERE id=?',[player.id]);player=matches[0]}return res.status(200).json(await state(db,player))}
 if(!player)throw err('Avval bellashuvga qo‘shiling',401);
 if(b.action==='state')return res.status(200).json(await state(db,player));
 if(b.action==='shield'){const cost={1:5,2:10,3:15}[b.type],val={1:1,2:3,3:-1}[b.type];if(!cost)throw err('Himoya turi noto‘g‘ri');const next=await tx(db,async c=>{const [rs]=await c.execute('SELECT '+pick+' FROM noelix_players WHERE id=? FOR UPDATE',[player.id]);const p=rs[0];if(p.lost_stage||p.stars<cost||p.shield===-1||(p.shield>0&&b.type!==3))throw err('Himoyani yoqib bo‘lmaydi',409);p.stars-=cost;p.shield=val;await c.execute('UPDATE noelix_players SET stars=?,shield=? WHERE id=?',[p.stars,p.shield,p.id]);return p});return res.status(200).json({ok:true,player:view(next)})}
 if(b.action==='raid'||b.action==='npc'){
  const npc=b.action==='npc',target=npc?String(b.target||''):b.target;
  if((npc?!/^npc-(?:0|[1-9]\d{0,7})-(?:[0-9]|1[0-9])$/.test(target):!validId(target)||target===player.id)||!['steal','destroy'].includes(b.choice))throw err('Nishon noto‘g‘ri');
  const result=await tx(db,async c=>{
   const lockIds=npc?[player.id]:[player.id,target].sort();const [rs]=await c.execute('SELECT '+pick+' FROM noelix_players WHERE id IN ('+lockIds.map(()=>'?').join(',')+') ORDER BY id FOR UPDATE',lockIds);
   const p=rs.find(x=>x.id===player.id),t=rs.find(x=>x.id===target);if(!p||p.lost_stage)throw err('Avval archangizni qayta yig‘ing',409);if(!npc&&(!t||!t.active))throw err('Bu uy mavjud emas',404);
   const [visited]=await c.execute('SELECT 1 FROM noelix_visits WHERE attacker=? AND target_id=?',[p.id,target]);if(visited.length)throw err('Bu virtual uyga avval kirgansiz',409);
   await c.execute('INSERT INTO noelix_visits (attacker,target_id) VALUES (?,?)',[p.id,target]);
   const npcRoll=parseInt(hash(p.id+target).slice(0,6),16)%100;
   const hit=npc?(npcRoll<65?'open':npcRoll<80?'empty':'protected'):t.lost_stage?'empty':t.shield!==0?'protected':'open';
   let result={ok:hit==='open',complete:false,restart:false};
   if(hit!=='open'){p.stars=Math.max(0,p.stars-1);if(!p.stars){p.lost_stage=1;p.parts=0;result.restart=true}if(!npc&&hit==='protected'&&t.shield>0)await c.execute('UPDATE noelix_players SET shield=shield-1 WHERE id=?',[t.id])}
   else{const lost=b.choice==='destroy'?1:[1,2,4][p.parts];if(!npc)await c.execute('UPDATE noelix_players SET lost_stage=?,shield=0 WHERE id=?',[lost,t.id]);if(b.choice==='steal'){p.parts++;if(p.parts>=3){p.parts=0;p.wins++;result.complete=true}}}
   await c.execute('UPDATE noelix_players SET stars=?,wins=?,parts=?,lost_stage=? WHERE id=?',[p.stars,p.wins,p.parts,p.lost_stage,p.id]);return {player:view(p),result};
  });return res.status(200).json({ok:true,...result})
 }
 throw err('Amal noto‘g‘ri')
 }catch(e){if(!e.status)console.error('Noelix API',e.code||e.message);return res.status(e.status||503).json({error:e.status?e.message:'Onlayn rejim uchun server yoki baza hali tayyor emas.'})}
}}
export default createHandler();
