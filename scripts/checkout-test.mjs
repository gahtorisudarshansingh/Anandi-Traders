// Offline contract test. The application route runs against a fresh in-memory
// SQLite database and a simulated Razorpay service. No network requests are made.
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createHmac, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { drizzle } from 'drizzle-orm/sqlite-proxy'

const sqlite = new DatabaseSync(':memory:')
sqlite.exec(readFileSync('./drizzle/0000_lazy_loa.sql','utf8'))
sqlite.exec(readFileSync('./drizzle/0001_nifty_nico_minoru.sql','utf8'))
const env = { DB: {}, SHOP_PRICES_PAISE: JSON.stringify({calco:3200, pens:1500, pencils:-1}) }
const db = drizzle(async (query,params,method)=>{
  const stmt = sqlite.prepare(query)
  stmt.setReturnArrays(true)
  return {rows: method==='run' ? (stmt.run(...params),[]) : method==='get' ? stmt.get(...params) : stmt.all(...params)}
})
const payment = { id:'pay_local123', order_id:'order_local123', amount:7900, captured:true, status:'captured', currency:'INR' }
const calls=[]
const fakeFetch=async (url,options)=>{
  calls.push(url)
  if(url==='https://api.razorpay.com/v1/orders'){
    const {amount,currency,receipt} = JSON.parse(options.body)
    assert.equal(amount,7900)
    assert.equal(currency,'INR')
    assert.ok(receipt)
    return Response.json({id:payment.order_id,amount,currency,receipt})
  }
  assert.equal(url,'https://api.razorpay.com/v1/payments/'+payment.id)
  return Response.json(payment)
}
const bundle=await build({
  entryPoints:['app/api/checkout/route.ts'],platform:'node',format:'cjs',
  bundle:true,write:false,
  plugins:[{name:'isolated-test',setup(b){
    b.onResolve({filter:/^(cloudflare:workers|@\/db)$/},args=>({path:args.path,namespace:'mock'}))
    b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const env = testEnv; export const getDb=()=>testDb;'}))
  }}]
})
const mod={exports:{}}
new Function('module','testEnv','testDb','fetch',bundle.outputFiles[0].text)(mod,env,db,fakeFetch)
const {GET,POST}=mod.exports
const post=(data,headers={})=>POST(new Request('http://localhost/api/checkout',{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(data)}))
const order = {action:'create',cart:{calco:2,pens:1},expected:7900,name:'Test Buyer',phone:'9000000000'}
assert.deepEqual(await (await GET()).json(),{prices:{calco:3200,pens:1500},gateway:'off'})
assert.equal((await post(order)).status,503)
env.RAZORPAY_KEY_SECRET=randomUUID()
env.RAZORPAY_KEY_ID='rzp_test_local'
env.RAZORPAY_WEBHOOK_SECRET=randomUUID()
assert.equal((await (await GET()).json()).gateway,'test')
for(const invalid of [{cart:{}},{cart:{invented:1}},{cart:{calco:-1}},{cart:{calco:1.5}},{cart:{books:1}},{expected:1},{phone:'invalid'}]){
  assert.ok([400,409].includes((await post({...order,...invalid})).status))
}
assert.equal(calls.length,0)
const response=await post(order)
assert.equal(response.status,200)
const {receipt,orderId,amount}=await response.json()
assert.equal(amount,7900)
const status=()=>sqlite.prepare('SELECT status FROM shop_orders WHERE receipt=?').get(receipt).status
assert.equal(status(),'test_pending')
const sign=(text,secret)=>createHmac('sha256',secret).update(text).digest('hex')
const verify={action:'verify',receipt,razorpay_payment_id:payment.id,razorpay_order_id:orderId,razorpay_signature:sign(orderId+'|'+payment.id,env.RAZORPAY_KEY_SECRET)}
assert.equal((await post({...verify,razorpay_signature:'0'.repeat(64)})).status,403)
assert.equal((await post({...verify,razorpay_order_id:'order_other'})).status,403)
for(const failure of [{captured:false},{status:'authorized'},{currency:'USD'},{amount:12000},{order_id:'order_bad'}]){
  const previous={...payment}
  Object.assign(payment,failure)
  assert.equal((await post(verify)).status,409)
  Object.assign(payment,previous)
}
assert.equal(status(),'test_pending')
assert.equal((await (await post(verify)).json()).paid,true)
assert.equal(status(),'test_paid')
const event={event:'payment.captured',payload:{payment:{entity:payment}}}
assert.equal((await post(event,{'x-razorpay-signature':'invalid'})).status,403)
const headers={'x-razorpay-signature':sign(JSON.stringify(event),env.RAZORPAY_WEBHOOK_SECRET)}
assert.equal((await post(event,headers)).status,200)
assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM shop_orders').get().n,1)
console.log('Passed: disabled mode, pricing, quantities, totals, signature, currency, capture, test order and duplicate callback.')
sqlite.close()
