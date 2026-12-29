"use client"
import {useCallback,useEffect,useState} from 'react'
import {Boxes,Tags,TicketPercent,LayoutTemplate,Contact,LogOut,Plus,ChevronLeft,Search,ClipboardList,Check,Save,RotateCcw,Trash2,ArrowUp,ArrowDown} from 'lucide-react'
import {Logo} from '../art'
import {money} from '../catalog'
import {enabledNow,priceFor,thumb,type StoreConfig,type Copy,type Entry,type Promo} from '../model'
import {api,Amount,Field,Toggle,Upload} from './fields'

type Order={receipt:string;customer:string;phone:string;amount:number;status:string;items:string;paymentId:string;createdAt:number}
const panels=[['Products',Boxes],['Categories',Tags],['Offers & sales',TicketPercent],['Storefront',LayoutTemplate],['Store details',Contact],['Orders',ClipboardList]] as const
const id=()=> 'p-'+crypto.randomUUID()
const emptyItem=():Entry=>({id:id(),brand:'',title:'New product',category:0,price:0,mrp:0,discount:0,image:0,photos:['','','',''],details:'',hidden:false,featured:false})
const message=(e:unknown)=>e instanceof Error?e.message:'Something went wrong. Please retry.'
const copyFields: [keyof Copy,string,boolean?,number?][]=[
  ['name','Brand',false,16],['sub','Brand subtitle',false,18],['location','Location label',false,38],['since','Since label',false,24],
  ['first','Headline, first line',false,25],['second','Headline, accent line',false,20],['intro','Introduction',true,240],
  ['shopLabel','Shop button',false,24],['bulkLabel','Enquiry button',false,24],['collection','Featured section title'],['bulkTitle','Wholesale heading'],
  ['bulkText','Wholesale description',true],['storyTitle','Story heading'],['award','Award caption'],['storyOne','Story, first paragraph',true],['storyTwo','Story, second paragraph',true],['photoNote','Product image note',true]
]
const details:[keyof Copy,string,boolean?,number?][]=[['phone','Primary number',false,10],['alternate','Second number',false,10],['whatsapp','WhatsApp number',false,10],['gst','GSTIN'],['address','Address',true],['coords','Map latitude, longitude'],['hours','Opening hours'],['closed','Closed days'],['rating','Google rating'],['ratingCount','Google review count'],['terms','Ordering, delivery and returns',true],['seoTitle','Browser and search title',true,110],['seoDescription','Search description',true,270]]
const labels:Record<string,string>={categories:'Category carousel',bulk:'Bulk section',about:'Our story',reviews:'Reviews',faq:'FAQs',visit:'Store directions',online:'Online payments'}

export default function Studio({signOut,onExit}:{signOut:string;onExit?:()=>void}){
  const [draft,set]=useState<StoreConfig|null>(null),[saved,remember]=useState<StoreConfig|null>(null)
  const [version,rev]=useState(0),[previous,hasPrevious]=useState(false),[mode,setMode]=useState('')
  const [busy,wait]=useState(false),[uploads,num]=useState(0),[error,fail]=useState(''),[notice,say]=useState('')
  const [tab,go]=useState(0),[edit,choose]=useState(-1),[find,search]=useState(''),[orders,showOrders]=useState<Order[]>([])
  const dirty=!!draft&&draft!==saved
  const pending=(n:number)=>num(v=>v+n)
  const lock=!!uploads||busy
  function loaded(r:Record<string,unknown>){
    remember(r.config as StoreConfig);set(r.config as StoreConfig);rev(r.version as number);hasPrevious(!!r.previous)
    if(r.mode)setMode(String(r.mode))
  }
  const load=useCallback(()=>{fail('');api('').then(loaded).catch(e=>fail(message(e)))},[])
  useEffect(()=>{load()},[load])
  useEffect(()=>{
    const before=(e:BeforeUnloadEvent)=>{if(dirty||uploads){e.preventDefault();e.returnValue=true}}
    window.addEventListener('beforeunload',before)
    return ()=>window.removeEventListener('beforeunload',before)
  },[dirty,uploads])
  const ordersFetch=()=>api('?view=orders').then(r=>showOrders(r.rows as Order[])).catch(e=>fail(message(e)))
  function navigate(i:number,record=-1){
    if(lock)return
    go(i);choose(record);search('');say('');fail('');window.scrollTo({top:0})
    if(i===5)ordersFetch()
  }
  function mutate(fn:(d:StoreConfig)=>void){
    set(old=>{if(!old)return old;const next=structuredClone(old);fn(next);return next})
    say('');fail('')
  }
  async function save(restore=false){
    if(restore&&!confirm('Restore the previous saved version of the shop?'))return
    wait(true);say('');fail('')
    try{
      const response=await api('',restore?{version,restore:true}:{version,config:draft})
      loaded(response)
      if(restore)navigate(0)
      say(restore?'Previous shop restored.':'Changes saved to the shop.')
    }catch(e){fail(message(e))}
    finally{wait(false)}
  }
  if(!draft)return <div className="admin-gate paper"><div><Logo/><p>{error||'Opening your shop…'}</p>{error&&<button className="btn dark" onClick={load}>Try again</button>}</div></div>
  const d=draft,p=d.products[edit],c=d.categories[edit],offer=d.offers[edit]
  const saleList=d.offers.filter(o=>enabledNow(o))
  const patch=(changes:Partial<Entry>)=>mutate(x=>Object.assign(x.products[edit],changes))
  const updateOffer=(changes:Partial<Promo>)=>mutate(x=>Object.assign(x.offers[edit],changes))
  const update=(k:keyof Copy,v:string)=>mutate(x=>{x.copy[k]=v})
  function remove(){
    if(tab===1&&d.products.some(p=>p.category===edit))return fail('Move the products to another category first.')
    if(tab===1&&d.categories.length===1)return fail('Keep at least one category.')
    if(tab===1&&d.offers.some(o=>o.target==='c:'+edit)||tab===0&&d.offers.some(o=>o.target==='p:'+p.id))return fail('Remove or reassign the linked offer first.')
    if(!confirm('Remove this from your draft? Save changes to update the shop.'))return
    mutate(x=>{
      if(tab===0)x.products.splice(edit,1)
      if(tab===2)x.offers.splice(edit,1)
      if(tab===1){
        x.categories.splice(edit,1)
        for(const item of x.products)if(item.category>edit)item.category--
        for(const o of x.offers)if(o.target.startsWith('c:')&&+o.target.slice(2)>edit)o.target='c:'+(+o.target.slice(2)-1)
      }
    })
    navigate(tab)
  }
  function add(){
    if(tab===0){
      const itm=emptyItem();mutate(x=>x.products.unshift(itm));navigate(0,0)
    }else if(tab===1){
      mutate(x=>x.categories.push({name:'New category',image:0,photo:'',color:'#e7eeff',hidden:false}));navigate(1,d.categories.length)
    }else{
      const uid=id()
      mutate(x=>x.offers.unshift({id:uid,title:'New offer',text:'',kind:'percent',value:10,target:'all',start:'',end:'',enabled:false}))
      navigate(2,0)
    }
  }
  function shift(index:number,step:number){
    const to=index+step
    mutate(x=>{
      const list=tab===0?x.products:tab===1?x.categories:x.offers
      const swap=(n:number)=>n===index?to:n===to?index:n
      ;[list[index],list[to]]=[list[to],list[index]]
      if(tab===1){
        x.products.forEach(p=>p.category=swap(p.category))
        x.offers.forEach(o=>{if(o.target.startsWith('c:'))o.target='c:'+swap(+o.target.slice(2))})
      }
    })
  }
  function form(fields:typeof copyFields){return fields.map(([k,label,long,limit])=><Field key={k} label={label} value={d.copy[k]} long={long} limit={limit} on={v=>update(k,v)}/>)}
  function pairEditor(key:'reviews'|'questions',title:string){
    return <div className="block"><h3>{title}</h3>{d[key].map(([a,b],i)=><div key={i} className="pair">
      <Field label={key==='reviews'?'Reviewer':'Question'} value={a} limit={95} on={v=>mutate(x=>x[key][i][0]=v)}/>
      <Field label={key==='reviews'?'Review':'Answer'} long value={b} on={v=>mutate(x=>x[key][i][1]=v)}/>
      <button className="minor" onClick={()=>mutate(x=>x[key].splice(i,1))}>Remove</button>
    </div>)}<button className="plain-btn" onClick={()=>mutate(x=>x[key].push(['','']))}><Plus size={17}/>Add {key==='reviews'?'review':'question'}</button></div>
  }
  const list=tab===0?d.products:tab===1?d.categories:d.offers
  const subject=['product','category','offer'][tab]
  const editor=edit>=0&&tab<3
  const filtered=list.map((_,i)=>i).filter(i=>!find.trim()||(tab===0?[d.products[i].title,d.products[i].brand,d.categories[d.products[i].category]?.name].join(' '):tab===1?d.categories[i].name:d.offers[i].title).toLowerCase().includes(find.trim().toLowerCase()))
  return <main className="studio">
    <aside>
      <Logo/><span className="owner-tag">{onExit?'Owner demo':'Owner dashboard'}</span>
      <div className="studio-nav">{panels.map(([title,Icon],i)=><button key={title} disabled={lock} aria-pressed={tab===i} onClick={()=>navigate(i)}><Icon size={19}/>{title}</button>)}</div>
      <a className="log-out" href={signOut} target="_top" onClick={e=>{if(onExit){e.preventDefault();if(!dirty||confirm('Discard unsaved changes and sign out?'))onExit()}}}><LogOut size={18}/>Sign out</a>
    </aside>
    <div className="workspace">
      <div className="toolbar">
        <a href={onExit?'../':'/'} target="_blank" rel="noreferrer" className="text-link">View shop</a>
        <span className="save-state">{uploads?'Uploading…':dirty?'Unsaved changes':'Saved'}</span>
        {dirty&&<button className="minor" disabled={lock} onClick={()=>{if(confirm('Discard all unsaved changes?')){set(saved);navigate(tab)}}}>Discard</button>}
        <button className="btn dark" onClick={()=>save()} disabled={!dirty||lock}><Save size={18}/>{busy?'Saving…':'Save changes'}</button>
      </div>
      {(error||notice)&&<div className={error?'issue':'saved'} role="status">{!error&&<Check size={18}/>}{error||notice}<button aria-label="Dismiss" onClick={()=>{say('');fail('')}}>×</button></div>}
      <fieldset disabled={lock} className="editor-area">
        {editor&&<button className="back-list" onClick={()=>navigate(tab)}><ChevronLeft size={19}/>All {panels[tab][0].toLowerCase()}</button>}
        <div className="editor-title"><h1>{editor?'Edit '+subject:panels[tab][0]}</h1>
          {tab<3&&!editor&&<button className="btn brand" onClick={add}><Plus size={18}/>Add {subject}</button>}
          {editor&&<button className="remove-btn" onClick={remove}><Trash2 size={16}/>Delete</button>}
          {tab===5&&<button className="plain-btn" onClick={ordersFetch}>Refresh</button>}
        </div>
        {!editor&&tab<3&&<>
          {tab===2&&<div className="block"><Field label="Announcement above the header" value={d.copy.announcement} limit={200} on={v=>update('announcement',v)}/><p>Leave blank to hide the announcement. Active offers appear above the header and link to eligible products.</p></div>}
          <div className="block records">
            <div className="record-search"><Search size={19}/><input type="search" placeholder={'Search '+panels[tab][0].toLowerCase()} value={find} onChange={e=>search(e.target.value)}/><b>{filtered.length}</b></div>
            {filtered.map(i=>{
              const item=d.products[i],cat=d.categories[i],o=d.offers[i]
              const amount=tab===0?priceFor(item,saleList):0
              const title=tab===0?item.title:tab===1?cat.name:o.title
              const hidden=tab===0?item.hidden||d.categories[item.category].hidden:tab===1?cat.hidden:!o.enabled
              const info=tab===0?[item.brand,d.categories[item.category].name].filter(Boolean).join(' · '):tab===1?d.products.filter(p=>p.category===i).length+' products':o.kind==='message'?'Announcement':(o.kind==='flat'?money(o.value):o.value+'%')+' off'
              return <div key={i} className="record">
                <button className="record-open" onClick={()=>navigate(tab,i)}>
                  {tab===2?<TicketPercent size={30}/>:<img alt="" src={tab===0?thumb(item):cat.photo||'/product.svg'} style={{background:tab===1?cat.color:''}}/>}
                  <div><strong>{title||'Untitled'}</strong><small>{info}</small></div>
                  {tab===0&&<b>{amount?money(amount):'Enquiry'}</b>}
                  <span className={'state '+(hidden?'inactive':'')}>{hidden?(tab===2?'Off':'Hidden'):tab===2&&!enabledNow(o)?'Inactive':'Active'}</span>
                </button>
                <div className="sorting">
                  <button disabled={i===0} aria-label={'Move '+title+' up'} onClick={()=>shift(i,-1)}><ArrowUp size={15}/></button>
                  <button disabled={i===list.length-1} aria-label={'Move '+title+' down'} onClick={()=>shift(i,1)}><ArrowDown size={15}/></button>
                </div>
              </div>
            })}
            {!filtered.length&&<p className="blank">{find?'No results.':tab===2?'Add your first sale or special offer.':'No items yet.'}</p>}
          </div>
        </>}
        {editor&&tab===0&&<>
          <div className="block fields">
            <Field label="Product name" limit={95} value={p.title} on={title=>patch({title})}/>
            <Field label="Brand or collection" limit={80} value={p.brand} on={brand=>patch({brand})}/>
            <label className="field span">Category<select value={p.category} onChange={e=>patch({category:+e.target.value})}>{d.categories.map((c,i)=><option key={i} value={i}>{c.name}{c.hidden?' (hidden)':''}</option>)}</select></label>
            <Field label="Description, size and pack contents" long value={p.details} on={details=>patch({details})}/>
            <Toggle label="Show in shop" value={!p.hidden} on={v=>patch({hidden:!v})}/>
            <Toggle label="Feature on homepage" value={p.featured} on={featured=>patch({featured})}/>
          </div>
          <div className="block"><h3>Product photos</h3><p>The first filled slot is the cover. Select any slot to upload a JPG, PNG or WebP.</p>
            <div className="uploads">{p.photos.map((url,i)=><Upload key={i} url={url} pending={pending} label={'Photo '+(i+1)} on={v=>mutate(x=>x.products[edit].photos[i]=v)}/>)}</div>
          </div>
          <div className="block"><h3>Pricing</h3><div className="fields">
            <Amount label="MRP (₹)" value={p.mrp} on={mrp=>patch({mrp})}/>
            <Amount label="Selling price (₹)" value={p.price} on={price=>patch({price})}/>
            <Amount label="Extra discount (%)" percent value={p.discount} on={discount=>patch({discount})}/>
            <div className="price-result">Current price<strong>{p.price?money(priceFor(p,saleList)):'Enquiry only'}</strong></div>
          </div><p>Enter the unit price including tax. Leave it empty for a quote. The lowest eligible price wins. Offers never stack.</p></div>
        </>}
        {editor&&tab===1&&<div className="block fields">
          <Field label="Category name" value={c.name} limit={40} on={v=>mutate(x=>x.categories[edit].name=v)}/>
          <Field type="color" label="Background" value={c.color} on={v=>mutate(x=>x.categories[edit].color=v)}/>
          <Upload label="Cover" pending={pending} url={c.photo} on={v=>mutate(x=>x.categories[edit].photo=v)}/>
          <Toggle label="Show category and its products" value={!c.hidden} on={v=>mutate(x=>x.categories[edit].hidden=!v)}/>
        </div>}
        {editor&&tab===2&&<div className="block">
          <div className="fields">
            <Field label="Offer title" value={offer.title} limit={95} on={title=>updateOffer({title})}/>
            <Toggle label="Enable offer" value={offer.enabled} on={enabled=>updateOffer({enabled})}/>
            <Field label="Banner message" value={offer.text} long limit={240} on={text=>updateOffer({text})}/>
            <label className="field">Discount type<select value={offer.kind} onChange={e=>updateOffer({kind:e.target.value as Promo['kind'],value:0})}><option value="percent">Percentage off</option><option value="flat">Fixed amount off each unit</option><option value="message">Message only</option></select></label>
            {offer.kind!=='message'&&<Amount key={offer.kind} label={offer.kind==='percent'?'Discount (%)':'Amount off (₹)'} value={offer.value} percent={offer.kind==='percent'} on={value=>updateOffer({value})}/>}
            <label className="field span">Applies to<select value={offer.target} onChange={e=>updateOffer({target:e.target.value})}><option value="all">Entire shop</option>
              <optgroup label="Categories">{d.categories.map((c,i)=><option key={i} value={'c:'+i}>{c.name}</option>)}</optgroup>
              <optgroup label="Products">{d.products.map(p=><option key={p.id} value={'p:'+p.id}>{p.title} · {p.brand}</option>)}</optgroup>
            </select></label>
            <Field label="Start date (IST)" type="date" value={offer.start} on={start=>updateOffer({start})}/>
            <Field label="End date (IST)" type="date" value={offer.end} on={end=>updateOffer({end})}/>
          </div>
          <p>Leave either date blank for an open-ended sale. Both dates are inclusive. Discounts apply to priced items only and cannot reduce a unit below ₹1.</p>
        </div>}
        {tab===3&&<>
          <div className="block"><h3>Visible sections</h3><div className="fields">{Object.keys(labels).filter(k=>k!=='online').map(k=><Toggle key={k} label={labels[k]} value={d.sections[k]} on={v=>mutate(x=>x.sections[k]=v)}/>)}</div></div>
          <div className="block"><h3>Design & imagery</h3><div className="fields">{(['heroColor','background'] as const).map(k=><Field key={k} label={k==='background'?'Paper colour':'Accent colour'} type="color" value={d.copy[k]} on={v=>update(k,v)}/>)}</div>
            <div className="uploads">{(['logo','hero','pack'] as const).map((k,i)=><Upload key={k} label={['Logo','Hero','Wholesale'][i]} url={d.copy[k]} pending={pending} on={v=>update(k,v)}/>)}</div>
            <p>Empty logo and hero slots use the original pencil mark and animated notebook artwork.</p>
          </div>
          <div className="block fields">{form(copyFields)}</div>
          <div className="block"><h3>Store gallery</h3>{d.gallery.map(([src,label],i)=><div className="gallery-edit" key={i}>
            <Upload pending={pending} label={'Image '+(i+1)} url={src} on={v=>mutate(x=>x.gallery[i][0]=v||'/images/'+['manoj','store','interior','award','books'][i]+'.webp')}/>
            <Field label="Caption" value={label} limit={95} on={v=>mutate(x=>x.gallery[i][1]=v)}/>
          </div>)}</div>
          {pairEditor('questions','Frequently asked questions')}{pairEditor('reviews','Customer reviews')}
        </>}
        {tab===4&&<>
          <div className="block"><h3>Checkout</h3><Toggle label={onExit?'Show sample UPI and card options':'Allow online payments when configured'} value={d.sections.online} on={v=>mutate(x=>x.sections.online=v)}/>
            {onExit?<p>Sample orders are saved in this browser only. No payments are processed.</p>:<p>{mode==='off'?'Razorpay keys are not configured. Customers can request prices or order via WhatsApp.':'Razorpay is in '+mode+' mode.'} Merchant credentials stay in server settings.</p>}</div>
          <div className="block"><h3>Contact & search</h3><p>Enter ten-digit Indian phone numbers. Update the FAQs and store description when hours or contact details change.</p><div className="fields">{form(details)}</div></div>
          <div className="block"><h3>Version history</h3><p>Version {version}. Restore the shop as it was just before the last save. This does not affect order records.</p>
            <button className="plain-btn" disabled={!previous||dirty} onClick={()=>save(true)}><RotateCcw size={16}/>Restore previous version</button></div>
        </>}
        {tab===5&&<div className="block"><p>{onExit?'Sample orders in this browser, newest first. Choose Refresh to see new orders.':'Last 150 online orders, newest first. WhatsApp enquiries stay in WhatsApp.'}</p>{orders.length===0&&<p className="blank">No orders yet.</p>}
          {orders.map(o=><details key={o.receipt}><summary>{o.customer} · {o.amount?money(o.amount):'Quote'} · {o.status.replace('_',' ')}</summary>
            <p>{new Date(o.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST {o.phone&&<a className="text-link" href={'tel:+91'+o.phone}>{o.phone}</a>}</p>
            {(JSON.parse(o.items) as {title:string;quantity:number;pricePaise:number}[]).map((line,i)=><p key={i}>{line.quantity} × {line.title} · {line.pricePaise?money(line.pricePaise)+' each':'By enquiry'}</p>)}
            <p>Reference {o.receipt} {o.paymentId}</p>
          </details>)}
        </div>}
      </fieldset>
    </div>
  </main>
}
