import {env} from 'cloudflare:workers'
import {allowChange,noCache} from '@/lib/owner'

export async function POST(req:Request){
  if(!await allowChange(req))return noCache({error:'Owner access required.'},403)
  if(!env.BUCKET)return noCache({error:'Photo storage is unavailable.'},503)
  const max=4*1024*1024
  if(Number(req.headers.get('content-length')||0)>max)return noCache({error:'Please choose a smaller image.'},413)
  const bytes=new Uint8Array(await req.arrayBuffer())
  const magic=(a:number,b:number)=>String.fromCharCode(...bytes.subarray(a,b))
  if(bytes.length>max||bytes.length<32||magic(0,4)!=='RIFF'||magic(8,12)!=='WEBP'||!['VP8 ','VP8L','VP8X'].includes(magic(12,16)))return noCache({error:'Use a JPG, PNG or WebP photo up to 4 MB after compression.'},415)
  const id=crypto.randomUUID()
  await env.BUCKET.put('photos/'+id,bytes,{httpMetadata:{contentType:'image/webp'}})
  return noCache({url:'/api/media/'+id})
}
