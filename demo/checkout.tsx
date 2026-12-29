import {useState} from 'react'
import {Store,Truck,CheckCircle2,CreditCard,ShoppingBag,Smartphone,ShieldCheck} from 'lucide-react'
import {type Cart,money} from '../app/catalog'
import type {ShopData} from '../app/model'
import {placeOrder,readShop} from './data'
import {publicStore} from '../app/model'

export function Checkout({cart,data,total,complete,dialog,finish}:{
  cart:Cart;data:ShopData;total:number;complete:()=>void;dialog:React.RefObject<HTMLDialogElement|null>;finish:()=>void
}){
  const [pickup,collect]=useState(true)
  const [method,pay]=useState('UPI')
  const [receipt,confirm]=useState('')
  const [busy,saving]=useState(false),[issue,fail]=useState('')
  const online=data.settings.gateway==='test' && total>0
  const shipping=pickup||!total?0:4000
  const amount=total+shipping
  const lines=Object.entries(cart).map(([id,quantity])=>({id,quantity,title:data.products.find(p=>p.id===id)?.title||'',pricePaise:data.settings.prices[id]||0}))
  const chosen=online?method:'In person'
  async function submit(){
    if(busy||!lines.length)return
    saving(true)
    try{
      const latest=publicStore((await readShop()).config,'test')
      if(lines.some(l=>!latest.products.some(p=>p.id===l.id)||(latest.settings.prices[l.id]||0)!==l.pricePaise)){
        fail('The catalogue has changed. Refresh to review your cart.');return
      }
      const id=await placeOrder(lines,amount,pickup?'Store pickup':'Local delivery',!total?'Quote requested':chosen==='In person'?'Pay in person':'Simulated '+chosen)
      confirm(id)
      complete()
      dialog.current?.querySelector('.sheet-body')?.scrollTo(0,0)
    }catch{fail('Could not save the example order. Enable browser storage and try again.')}
    finally{saving(false)}
  }
  if(receipt)return <div role="status" className="empty receipt">
    <CheckCircle2 size={54}/><h3>Demo complete</h3>
    <p>Saved to the owner’s Orders tab in this browser. No money was taken and nothing was sent to the shop.</p>
    <b className="reference">{receipt}</b>
    <button className="btn brand" onClick={finish}><ShoppingBag size={19}/>Continue shopping</button>
  </div>
  return <div className="checkout">
    <div className="checkout-lines">{lines.map(line=><p key={line.id}><span>{line.quantity} × {line.title}</span><b>{line.pricePaise?money(line.quantity*line.pricePaise):'Quote'}</b></p>)}
    {!!shipping&&<p><span>Sample delivery fee</span><b>{money(shipping)}</b></p>}
    <p><b>Total</b><b>{amount?money(amount):'Request a quote'}</b></p></div>
    <h3 className="step-title">How would you like it?</h3>
    <div className="choices"><button aria-pressed={pickup} onClick={()=>collect(true)}><Store size={18}/>Store pickup</button><button aria-pressed={!pickup} onClick={()=>collect(false)}><Truck size={18}/>Delivery</button></div>
    <p className="fulfil-note">{pickup?data.copy.address:'Example delivery to Haldwani, Uttarakhand 263139'}</p>
    {online&&<><h3 className="step-title">Payment method</h3><div className="choices payment">{[['UPI',Smartphone],['Card',CreditCard],['In person',Store]].map(([title,Icon])=><button key={String(title)} aria-pressed={method===title} onClick={()=>pay(String(title))}><Icon size={17}/>{String(title)}</button>)}</div></>}
    <p className="small safe"><ShieldCheck size={20}/>Demo checkout only. No payment or personal details are needed.</p>
    <button className="btn brand wide" disabled={busy} onClick={submit}>{busy?'Saving…':!amount?'Try a sample quote':'Place demo order · '+money(amount)}</button>
    {issue&&<p role="alert">{issue}</p>}
  </div>
}
