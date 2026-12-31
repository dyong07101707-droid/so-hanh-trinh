import { createClient } from 'npm:@supabase/supabase-js@2.89.0'
const cors={'Access-Control-Allow-Origin':'https://dyong07101707-droid.github.io','Access-Control-Allow-Headers':'x-view-key','Access-Control-Allow-Methods':'GET, OPTIONS','Cache-Control':'no-store, private','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}
const reply=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}})
const projectUrl=Deno.env.get('SUPABASE_URL')||''
const secrets=Deno.env.get('SUPABASE_SECRET_KEYS')
const serviceKey=secrets?JSON.parse(secrets).default:Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const db=createClient(projectUrl,serviceKey,{auth:{persistSession:false}})
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors})
 if(req.method!=='GET')return reply(405,{error:'Chỉ hỗ trợ xem lịch trình.'})
 try{
 const key=req.headers.get('x-view-key')||''
 if(!/^[a-f0-9]{64}$/.test(key))return reply(403,{error:'Đường dẫn xem không hợp lệ hoặc đã thu hồi.'})
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))
 const digest=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
 const {data,error}=await db.from('journey_itinerary_share').select('snapshot').eq('token_digest',digest).is('revoked_at',null).maybeSingle()
 if(error)return reply(503,{error:'Chưa kết nối được nơi lưu lịch.'})
 if(!data)return reply(403,{error:'Đường dẫn xem không hợp lệ hoặc đã thu hồi.'})
 return reply(200,{trip:data.snapshot})
 }catch{return reply(503,{error:'Chưa kết nối được nơi lưu lịch.'})}
})