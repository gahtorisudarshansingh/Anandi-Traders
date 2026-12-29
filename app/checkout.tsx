"use client"
import { useState } from 'react'
import { CheckCircle2, CreditCard, MapPin, ShieldCheck, Store } from 'lucide-react'
import { type Cart, type Settings, money } from './catalog'
import { type ShopData, contact } from './model'
import { WhatsApp } from './art'

type Reply = {razorpay_order_id:string;razorpay_payment_id:string;razorpay_signature:string}
type Provider = new (options:object) => {open:()=>void}
type Result = {receipt:string,paid:boolean}
async function getProvider(): Promise<Provider>{
  const host=window as Window & {Razorpay?:Provider}
  if (!host.Razorpay) {
    await new Promise<void>((ok,fail)=>{
      const el=document.createElement('script')
      el.src='https://checkout.razorpay.com/v1/checkout.js'
      el.onload=()=>ok()
      el.onerror=()=>fail()
      document.head.appendChild(el)
    })
  }
  if(!host.Razorpay) throw Error('Unable to open payment')
  return host.Razorpay
}
async function request(data:object){
  const r=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  const parsed=await r.json() as {key:string,orderId:string,receipt:string,amount:number,paid?:boolean,error?:string}
  if(!r.ok) throw Error(parsed.error)
  return parsed
}
export function Checkout({data,cart,settings,total,lines,complete,dialog}:{
  data:ShopData;cart:Cart;settings:Settings;total:number;lines:string;complete:()=>void;finish?:()=>void;dialog: React.RefObject<HTMLDialogElement|null>
}) {
  const whatsapp=contact(data.copy),item=(id:string)=>data.products.find(x=>x.id===id),brand=data.copy.name+' '+data.copy.sub
  const [name,setName]=useState('')
  const [phone,setPhone]=useState('')
  const [notes,setNotes]=useState('')
  const [fulfil,setFulfil]=useState('pickup')
  const [busy,setBusy]=useState(false)
  const [issue,setIssue]=useState('')
  const [result,setResult]=useState<Result|null>(null)
  const online = !!total && total<=10000000 && settings.gateway!=='off' && fulfil==='pickup'
  const message="Hello "+brand+"! "+(name.trim()?"I'm "+name.trim()+". ":"")+"Please confirm prices and availability for:\n"+lines+
    "\n"+(fulfil==='pickup'?"I’d like to collect at the store.":"Please confirm delivery options and costs.")+(notes.trim()?"\n"+notes.trim():"")
  async function pay(e:React.FormEvent){
    e.preventDefault()
    if(!online || busy) return
    setBusy(true)
    setIssue('')
    try{
      const Provider=await getProvider()
      const order=await request({action:'create',cart,name,phone,expected:total})
      const restore=()=>{
        setBusy(false)
        if(dialog.current && !dialog.current.open) dialog.current.showModal()
      }
      const payment=new Provider({
        key:order.key,order_id:order.orderId,amount:order.amount,currency:'INR',name:brand,
        description:'Store pickup',prefill:{name,contact:'+91'+phone},
        theme:{color:'#e94b19'},modal:{ondismiss:restore},
        handler:async (data:Reply)=>{
          let paid=false
          try{paid=!!(await request({action:'verify',receipt:order.receipt,...data})).paid}
          catch { /* Show reference, never invite an unverified repeat charge. */ }
          setResult({receipt:order.receipt,paid})
          if(paid) complete()
          restore()
        }
      })
      dialog.current?.close()
      payment.open()
    }catch(e){
      if(dialog.current && !dialog.current.open) dialog.current.showModal()
      setBusy(false)
      setIssue(e instanceof Error && e.message.includes("prices")?e.message:'Couldn’t start the payment. Please try again or contact the shop.')
    }
  }
  if(result) return <div className="empty">
    <CheckCircle2 size={50}/><h3>{result.paid?(settings.gateway==='test'?'Test payment confirmed':'Payment received'):'Payment needs confirmation'}</h3>
    <p>{result.paid?'Please check with the store before collecting your order.':'Please do not pay again. Share this reference with the shop to check your payment.'}</p>
    <p className="reference">{result.receipt}</p>
    <a className="btn dark" href={whatsapp('Hello, please check my pickup order '+result.receipt)} target="_blank" rel="noreferrer"><WhatsApp/>Contact the shop</a>
  </div>
  return <div className="checkout">
    <div className="checkout-lines">
      {Object.entries(cart).map(([id,n])=><p key={id}><span>{item(id)?.title}</span><b>× {n}</b></p>)}
      <p><b>{total?'Total':'Final price'}</b><b>{total?money(total):'Confirmed by shop'}</b></p>
    </div>
    <div className="choices">
      <button aria-pressed={fulfil==='pickup'} onClick={()=>setFulfil('pickup')}><Store size={19}/>Store pickup</button>
      <button aria-pressed={fulfil==='delivery'} onClick={()=>setFulfil('delivery')}><MapPin size={19}/>Ask for delivery</button>
    </div>
    <p>{fulfil==='pickup'?''+data.copy.address+'. Wait for confirmation before visiting.':'Add your locality below. The shop will confirm delivery, timing and any extra charge.'}</p>
    <form onSubmit={pay}>
      <label>Your name{!online?' (optional)':''}<input required={online} minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Full name"/></label>
      {online&&<>
        <label>Mobile number<input required pattern="[6-9][0-9]{9}" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10-digit Indian number"/></label>
        <p className="small"><ShieldCheck size={18}/>The shop stores your order and contact details for pickup. Razorpay processes your payment.</p>
        <button className="btn brand wide" disabled={busy}><CreditCard size={20}/>{busy?'Processing…':(settings.gateway==='test'?'Test payment · ':'Pay online · ')+money(total)}</button>
        {issue&&<p role="alert">{issue}</p>}
      </>}
    </form>
    <label>Message for WhatsApp (optional)<textarea maxLength={450} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Class, subject, colours, delivery area…"/></label>
    <p>{!total?'The shop will confirm stock and prices on WhatsApp. ':''}{fulfil==='pickup'?'Pay in store with UPI or cash. ':''}Review the message in WhatsApp before sending.</p>
    <a className="btn dark wide" href={whatsapp(message)} target="_blank" rel="noreferrer"><WhatsApp/>Continue on WhatsApp</a>
  </div>
}
