import { env } from 'cloudflare:workers'
import { baseConfig, publicStore, type StoreConfig } from '@/app/model'
import { getDb } from '@/db'
import { shop } from '@/db/schema'

export function gatewayMode(){
  if(!env.RAZORPAY_KEY_SECRET || !env.DB) return 'off'
  const key=env.RAZORPAY_KEY_ID||''
  return key.startsWith('rzp_live_')?'live':key.startsWith('rzp_test_')?'test':'off'
}
export async function readConfig(){
  const row = env.DB ? await getDb().select().from(shop).get() : undefined
  if(row) return {config:JSON.parse(row.config) as StoreConfig,version:row.version,previous:!!row.previous}
  const config=baseConfig()
  try{
    const prices=JSON.parse(env.SHOP_PRICES_PAISE||'{}')
    for(const p of config.products){
      const price=prices?.[p.id]
      if(Number.isSafeInteger(price)&&price>=100&&price<=10000000)p.price=price
    }
  }catch{}
  return {config,version:0,previous:false}
}
export async function storefront(){return publicStore((await readConfig()).config,gatewayMode())}

