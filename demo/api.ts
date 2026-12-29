import {session,readOrders,readShop,saveShop} from './data'
import type {StoreConfig} from '../app/model'
export async function api(path:string,body?:object|Blob):Promise<Record<string,unknown>>{
  if(sessionStorage.getItem(session)!=='open')throw Error('Open the owner demo to continue.')
  if(path==='/photo' && body instanceof Blob){
    if(body.type!=='image/webp'||body.size>4194304)throw Error('Try a smaller photo.')
    const url=await new Promise<string>((ok,fail)=>{
      const reader=new FileReader()
      reader.onload=()=>ok(String(reader.result))
      reader.onerror=()=>fail(Error('Could not read photo.'))
      reader.readAsDataURL(body)
    })
    return {url}
  }
  if(path==='?view=orders')return {rows:await readOrders()}
  const changes=body as {version:number;config?:StoreConfig;restore?:boolean}|undefined
  const state=changes?await saveShop(changes.version,changes.restore?undefined:changes.config):await readShop()
  return {...state,previous:!!state.previous,mode:'demo'}
}
