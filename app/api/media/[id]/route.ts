import {env} from 'cloudflare:workers'
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params
  if(!env.BUCKET||!/^[a-f0-9-]{36}$/.test(id))return new Response(null,{status:404})
  const file=await env.BUCKET.get('photos/'+id)
  if(!file)return new Response(null,{status:404})
  return new Response(file.body as unknown as BodyInit,{headers:{'Content-Type':'image/webp','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'",'Cache-Control':'public,max-age=31536000,immutable'}})
}
