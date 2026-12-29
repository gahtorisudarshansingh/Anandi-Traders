import { env } from 'cloudflare:workers'
import { eq, and } from 'drizzle-orm'
import { getDb } from '@/db'
import { orders } from '@/db/schema'
import { z } from 'zod'
import { storefront } from '@/lib/store'

export const dynamic = "force-dynamic"

const send = (value: object, status=200) => Response.json(value, {status, headers:{'cache-control':'no-store'}})
const fail = (error:string, status=400) => send({error},status)
export async function GET() { return send((await storefront()).settings) }

async function gateway(path: string, data?: object) {
  const response = await fetch("https://api.razorpay.com/v1/"+path, {
    method: data ? "POST" : "GET",
    headers: {
      'Content-Type':'application/json',
      Authorization:'Basic '+btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET),
    },
    signal:AbortSignal.timeout(14000),
    body:data ? JSON.stringify(data) : undefined,
  })
  if(!response.ok) throw new Error('Gateway unavailable')
  return await response.json() as Record<string, unknown>
}

async function signed(message:string, signature:string, secret:string) {
  if(!/^[a-f0-9]{64}$/i.test(signature)) return false
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['verify'])
  const bytes = new Uint8Array(signature.match(/../g)!.map(x=>parseInt(x,16)))
  return crypto.subtle.verify("HMAC", key, bytes, encoder.encode(message))
}

const createSchema = z.object({
  action:z.literal('create'),
  cart:z.record(z.string().regex(/^[a-z][a-z0-9-]{0,55}$/), z.number().int().min(1).max(999)),
  name:z.string().trim().min(2).max(80),
  phone:z.string().regex(/^[6-9]\d{9}$/),
  expected:z.number().int().positive(),
}).strict()
const verifySchema = z.object({
  action:z.literal('verify'),receipt:z.string().uuid(),
  razorpay_order_id:z.string().regex(/^order_[a-zA-Z0-9]+$/),
  razorpay_payment_id:z.string().regex(/^pay_[a-zA-Z0-9]+$/),
  razorpay_signature:z.string().length(64),
})
const paymentSchema = z.object({order_id:z.string(), id:z.string().regex(/^pay_[a-zA-Z0-9]+$/), status:z.literal('captured'), currency:z.literal('INR'), amount:z.number().int(), captured:z.literal(true)})
async function capture(data:unknown, expectedId?:string, paymentId?:string) {
  const parsed = paymentSchema.safeParse(data)
  if(!parsed.success) return fail('Capture not confirmed',409)
  const {order_id,id,amount} = parsed.data
  if((expectedId && expectedId!==order_id) || (paymentId && paymentId!==id)) return fail("Incorrect payment",409)
  const db = getDb()
  const row = await db.select().from(orders).where(eq(orders.orderId,order_id)).get()
  if (!row || row.amount!==amount || (row.paymentId && row.paymentId!==id)) return fail('Unmatched order',409)
  if(row.status==='pending'||row.status==='test_pending'){
    await db.update(orders).set({status:row.status==='test_pending'?'test_paid':'paid',paidAt:Date.now(),paymentId:id})
      .where(and(eq(orders.orderId,order_id),eq(orders.status,row.status)))
  }
  return send({paid:true,receipt:row.receipt})
}

export async function POST(req:Request) {
  try {
    if(!req.headers.get('content-type')?.startsWith('application/json')) return fail('JSON required',415)
    if(Number(req.headers.get('content-length') || 0)>32768) return fail('Too large',413)
    const raw = await req.text()
    if(raw.length>32768) return fail('Too large',413)
    const webhook = req.headers.get("x-razorpay-signature")
    if(webhook) {
      const secret = env.RAZORPAY_WEBHOOK_SECRET
      if(!secret || !await signed(raw,webhook,secret)) return fail("Invalid webhook",403)
      const event = JSON.parse(raw)
      return event.event==='payment.captured' ? await capture(event.payload?.payment?.entity) : send({ignored:true})
    }
    if(req.headers.get('sec-fetch-site')==='cross-site') return fail('Invalid origin',403)
    const parsed = z.union([createSchema,verifySchema]).safeParse(JSON.parse(raw))
    if(!parsed.success) return fail('Check the details and try again.')
    const data = parsed.data
    const {settings:{gateway:mode,prices},products}=await storefront()
    if(!env.RAZORPAY_KEY_SECRET || !env.RAZORPAY_KEY_ID || !env.DB) return fail("Online payment is unavailable.",503)
    const db = getDb()
    if(data.action==='verify'){
      const row = await db.select().from(orders).where(eq(orders.receipt,data.receipt)).get()
      const pid = data.razorpay_payment_id
      if(!row || row.orderId!==data.razorpay_order_id ||
        !await signed(row.orderId+'|'+pid,data.razorpay_signature,env.RAZORPAY_KEY_SECRET)) return fail('Invalid payment',403)
      return await capture(await gateway('payments/'+pid),row.orderId,pid)
    }
    if(mode==='off') return fail("Online payment is unavailable.",503)
    const lines = []
    let amount=0
    for(const [id,quantity] of Object.entries(data.cart)){
      const product=products.find(p=>p.id===id)
      if(!product || !prices[id]) return fail("Please confirm availability with the shop.",409)
      amount+=prices[id]*quantity
      lines.push({id,title:product.title,brand:product.brand,quantity,pricePaise:prices[id]})
    }
    if(!lines.length || amount!==data.expected || amount>10000000) return fail("Check current prices or request a bulk quote.",409)
    const receipt=crypto.randomUUID()
    const result=await gateway('orders',{amount,currency:'INR',receipt,notes:{fulfilment:"Store pickup",reference:receipt}})
    if(typeof result.id!=='string' || !/^order_[A-Za-z0-9]+$/.test(result.id) || result.amount!==amount || result.currency!=='INR') throw new Error('Gateway mismatch')
    await db.insert(orders).values({receipt, orderId:result.id, customer:data.name, phone:data.phone, amount, items:JSON.stringify(lines), status:mode==='test'?'test_pending':'pending', createdAt:Date.now()})
    return send({orderId:result.id, amount, key:env.RAZORPAY_KEY_ID, receipt})
  } catch(e) {
    return e instanceof SyntaxError ? fail("Check request format.") : fail("Unable to contact the payment service.",502)
  }
}
