import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '@/app/chatgpt-auth'
export async function isOwner(){
  const user=await getChatGPTUser()
  return !!(user?.userId && env.STORE_OWNER_EMAIL?.trim() && user.email.trim().toLowerCase()===env.STORE_OWNER_EMAIL.trim().toLowerCase())
}
export function noCache(data:unknown,status=200){
  return Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}})
}
export async function allowChange(req:Request){
  return req.headers.get('x-store-edit')==='1' && (req.headers.get('sec-fetch-site')||'same-origin')==='same-origin' && await isOwner()
}
