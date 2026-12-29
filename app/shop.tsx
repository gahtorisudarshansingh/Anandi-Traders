"use client"
import {useEffect, useRef, useState, type CSSProperties} from 'react'
import {Search, Heart, ShoppingBag, ChevronDown, Menu, X, MapPin, ChevronLeft, ChevronRight, Minus, Plus, Trash2, Phone, Check, Clock3, Award, FileText, PackageOpen, BookOpen, Navigation, Boxes, ShoppingCart} from 'lucide-react'
import { type Cart, money } from './catalog'
import {type ShopData, type Entry as Product, type Copy, contact, thumb, phoneText} from './model'
import {ProductGallery} from './gallery'
import {Logo, WhatsApp, Stars, Rating, Rays, Collage} from './art'
import {Checkout} from './checkout'

// The Pages bundle is compiled separately from the server application.
declare const __PROJECT_DEMO__: boolean
const IS_PROJECT_PREVIEW=typeof __PROJECT_DEMO__!=='undefined' && __PROJECT_DEMO__
const sourceURL='https://github.com/gahtorisudarshansingh/Anandi-Traders'

type Panel = 'cart'|'checkout'|'wish'|'detail'|'search'|'bulk'|'menu'|'info'|'photo'
const headings:Record<Panel,string> = {cart:'Your cart',checkout:IS_PROJECT_PREVIEW?'Cart preview':'Checkout',wish:'Wishlist',detail:'Product details',search:'Search the shop',bulk:IS_PROJECT_PREVIEW?'Bulk list preview':'Bulk enquiry',menu:'Menu',info:IS_PROJECT_PREVIEW?'About this project':'Ordering & privacy',photo:'Inside Anandi Traders'}

const countOf=(value:number)=>Math.max(1,Math.min(999,Math.trunc(value)||1))
function Counter({n,set,name}:{n:number,set:(v:number)=>void,name:string}){
  const [draft,setDraft]=useState<string|null>(null)
  return <div className="counter">
    <button type="button" aria-label={'Decrease '+name} disabled={n<=1} onClick={()=>set(n-1)}><Minus size={16}/></button>
    <input aria-label={'Quantity of '+name} inputMode="numeric" type="number" min="1" max="999" value={draft??n} onChange={e=>{const v=e.target.value;setDraft(v===''?'':null);if(v!=='')set(countOf(+v))}} onBlur={()=>setDraft(null)} onFocus={e=>e.target.select()}/>
    <button type="button" aria-label={'Increase '+name} disabled={n>=999} onClick={()=>set(n+1)}><Plus size={16}/></button>
  </div>
}
function Bulk({lines,copy}:{lines:string;copy:Copy}){
  const whatsapp=contact(copy)
  const [name,setName]=useState(''), [org,setOrg]=useState('School'), [list,setList]=useState(lines)
  const message="Hello "+copy.name+" "+copy.sub+", I’d like a wholesale quote.\n"+org+(name.trim()?' · '+name.trim():'')+"\n"+list.trim()+"\nPlease confirm wholesale rates, availability and lead time."
  return <div className="bulk-form">
    <p>Send us your list for wholesale prices. You can also attach a photo of a school list in WhatsApp.</p>
    <label>Buying for<select value={org} onChange={e=>setOrg(e.target.value)}>{['School','Coaching centre','Office','Retail shop','Personal use','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Name or organisation (optional)<input value={name} maxLength={80} onChange={e=>setName(e.target.value)} placeholder="Your name or organisation"/></label>
    <label>Items and quantities<textarea maxLength={1400} rows={6} placeholder="For example, 20 long registers and 10 small notebooks" value={list} onChange={e=>setList(e.target.value)}/></label>
    <a className="btn dark wide" href={whatsapp(message)} target="_blank" rel="noreferrer"><WhatsApp/>Continue on WhatsApp</a>
    <p className="small">Review and send the message in WhatsApp. You can request a GST invoice there too.</p>
  </div>
}

export default function Shop({data}:{data:ShopData}){
  const {products,categories,settings,copy:c,reviews,questions,gallery:photos,sections,offers}=data
  const item=(id:string)=>products.find(x=>x.id===id)
  const whatsapp=contact(c),maps="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.coords)
  const [offer,setOffer]=useState(-1)
  const sale = offers[offer]
  const shortName=c.name+' '+c.sub
  function promo(p:Product){
    const now=settings.prices[p.id]
    const orig=Math.max(p.mrp,p.price)
    const percent=now?Math.floor((orig-now)*100/orig):0
    return percent>0?<span className="discount">{percent}% off</span>:null
  }
  const [cart,setCart]=useState<Cart>({}),[wish,setWish]=useState<string[]>([])
  const [ready,setReady]=useState(false)

  const [panel,setPanel]=useState<Panel|null>(null),[prior,setPrior]=useState<Panel|null>(null)
  const [current,setCurrent]=useState(products[0]),[qty,setQty]=useState(1)
  const [query,setQuery]=useState(''),[category,setCategory]=useState(-1),[more,setMore]=useState(false)
  const [drop,setDrop]=useState(false),[review,setReview]=useState(0),[photo,setPhoto]=useState(0)
  const [active,setActive]=useState('home'),[toast,setToast]=useState('')
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
  const dialog=useRef<HTMLDialogElement>(null), rail=useRef<HTMLDivElement>(null), menu=useRef<HTMLDivElement>(null)
  const search=useRef<HTMLInputElement>(null)
  const entries=Object.entries(cart)
  const count=Object.values(cart).reduce((a,b)=>a+b,0)
  const lines=entries.map(([id,n])=>n+' × '+item(id)?.title+(item(id)?.brand?' ('+item(id)?.brand+')':'')).join('\n')
  const total=entries.every(([id])=>settings.prices[id])?entries.reduce((n,[id,q])=>n+settings.prices[id]*q,0):0
  const matches=products.filter(p=>(category<0||p.category===category)&&(!sale||sale.products.includes(p.id)))
  const results=products.filter(p=>query.trim().toLowerCase().split(/\s+/).every(term=>
    [p.title,p.brand,categories[p.category].name,p.details].join(' ').toLowerCase().includes(term.replace(/s$/,''))))
  useEffect(()=>{
    if(!IS_PROJECT_PREVIEW)try {
      const data=JSON.parse(localStorage.getItem('anandi-v1')||'{}')
      const valid:Cart={}
      for(const p of products)if(Number.isInteger(data.cart?.[p.id])&&data.cart[p.id]>0)valid[p.id]=countOf(data.cart[p.id])
      setCart(valid)
      setWish(products.filter(p=>data.wish?.includes(p.id)).map(p=>p.id))
    }catch{}
    setReady(true)

    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}
    }),{threshold:0.06})
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
    function dismiss(e:PointerEvent){if(!menu.current?.contains(e.target as Node))setDrop(false)}
    function esc(e:KeyboardEvent){if(e.key==='Escape')setDrop(false)}
    function position(){
      const areas=['home','categories','products','bulk','about','visit']
      const section=areas.filter(id=>(document.getElementById(id)?.getBoundingClientRect().top??Infinity)<window.innerHeight*.32).pop()||'home'
      setActive(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-8?'visit':section==='products'?'categories':section)
    }
    position()
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('keydown',esc)
    window.addEventListener('scroll',position,{passive:true})
    return ()=>{observer.disconnect();document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',esc);window.removeEventListener('scroll',position);clearTimeout(timer.current)}
  },[])
  useEffect(()=>{if(ready&&!IS_PROJECT_PREVIEW)try{localStorage.setItem('anandi-v1',JSON.stringify({cart,wish}))}catch{}},[ready,cart,wish])
  useEffect(()=>{
    if(panel){
      if(!dialog.current?.open)dialog.current?.showModal()
      document.body.style.overflow='hidden'
      dialog.current?.querySelector('.sheet-body')?.scrollTo(0,0)
      if(panel==='search')search.current?.focus()
      else dialog.current?.querySelector<HTMLButtonElement>('.close')?.focus({preventScroll:true})
    }else{
      dialog.current?.close()
      document.body.style.overflow=''
    }
    return ()=>{document.body.style.overflow=''}
  },[panel])
  function show(v:Panel|null){if(v==='search'&&panel!=='detail')setQuery('');setDrop(false);setToast('');setPrior(null);setPanel(v)}
  function shop(id=-1,saleIndex=-1){
    setOffer(saleIndex)
    show(null);setCategory(id);setMore(true)
    requestAnimationFrame(()=>document.getElementById('products')?.scrollIntoView({block:'start'}))
  }
  function inspect(p:Product){setCurrent(p);setQty(1);setPrior(panel);setPanel('detail')}
  function notify(text:string){
    setToast(text);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),3100)
  }
  function setQuantity(id:string,q:number){
    setCart(c=>{const next={...c}; if(q>0)next[id]=countOf(q);else delete next[id];return next})
  }
  function add(p:Product,n=1){
    setQuantity(p.id,(cart[p.id]||0)+n)
    if(panel)show('cart')
    else notify(p.title+' added')
  }
  function save(id:string){
    const has=wish.includes(id)
    setWish(has?wish.filter(x=>x!==id):[...wish,id])
    if(!panel)notify(has?'Removed from wishlist':'Saved to wishlist')
  }
  function fav(p:Product){
    const saved=wish.includes(p.id)
    return <button className={'fav circle '+(saved?'liked':'')} aria-pressed={saved} aria-label={(saved?'Remove from wishlist, ':'Save to wishlist, ')+p.title} onClick={()=>save(p.id)}><Heart size={20} fill={saved?'currentColor':'none'}/></button>
  }
  function slide(dir:number){
    const el=rail.current!
    if(el.children.length<2)return
    const loop=dir<0?el.scrollLeft<5:Math.ceil(el.scrollLeft+el.clientWidth)>=el.scrollWidth-5
    const step=(el.children[1] as HTMLElement).offsetLeft-(el.children[0] as HTMLElement).offsetLeft
    el.scrollTo({left:loop?(dir<0?el.scrollWidth:0):el.scrollLeft+step*(window.innerWidth<701?1:2)*dir,behavior:'smooth'})
  }
  const navLinks=[['bulk','Bulk Orders'],['about','About Us'],['visit','Visit Store']].filter(([id])=>sections[id])
  const empty=(title:string,detail:string)=><div className="empty"><ShoppingBag size={46}/><h3>{title}</h3><p>{detail}</p><button className="btn brand" onClick={()=>shop()}>Shop stationery</button></div>
  const listItems=(ps:Product[])=><div className="list">{ps.map(p=><div className="row" key={p.id}>
    <button className="row-photo" onClick={()=>inspect(p)}><img src={thumb(p)} alt={p.title}/></button>
    <button className="row-info" onClick={()=>inspect(p)}><small>{p.brand}</small><b>{p.title}</b>{settings.prices[p.id]?money(settings.prices[p.id]):null}</button>
    {panel==='wish'&&fav(p)}
    <button className="circle dark" aria-label={'Add '+p.title+' to cart'} onClick={()=>add(p)}><Plus size={20}/></button>
  </div>)}</div>
  return <div className="store-shell" style={{'--orange':c.heroColor,'--cream':c.background} as CSSProperties}>
    <a className="skip" href="#products">Skip to products</a>
    {IS_PROJECT_PREVIEW&&<div className="project-note"><span>Interactive demo · No orders or payments</span><a href="https://anandi-traders-haldwani.brainypetunia.chatgpt.site/" target="_blank" rel="noreferrer">Live website</a><a href={sourceURL} target="_blank" rel="noreferrer">Source code</a></div>}
    {c.announcement&&<div className="announcement">{c.announcement}</div>}
    {offers.length>0&&<div className="sale-strip">{offers.map((o,i)=><button key={i} onClick={()=>shop(-1,i)}><b>{o.title}</b> {o.text} <u>Shop offer</u></button>)}</div>}
    <header>
      <div className="wrap head">
        <button aria-label="Open menu" className="mobile-menu icon" onClick={()=>show('menu')}><Menu/></button>
        <Logo copy={c}/>
        <nav aria-label="Main">
          <a className={active==='home'?'active':''} href="#home">Home</a>
          <div className="drop" ref={menu}>
            <button className={active==='categories'?'active':''} aria-expanded={drop} onClick={()=>setDrop(!drop)}>Shop <ChevronDown size={16}/></button>
            {drop&&<div className="dropdown">
              <button onClick={()=>shop()}><ShoppingBag size={18}/>Shop all products</button>
              {categories.map((c,i)=><button key={i} onClick={()=>shop(i)}><img src={c.photo||"/product.svg"} alt=""/>{c.name}</button>)}
            </div>}
          </div>
          {navLinks.map(([id,label])=><a key={id} className={active===id?'active':''} href={'#'+id}>{label}</a>)}
        </nav>
        <div className="tools">
          <button aria-label="Search products" className="icon" onClick={()=>show('search')}><Search/></button>
          <button aria-label={'Wishlist, '+wish.length+(' item'+(wish.length===1?'':'s'))} className="icon wishlist" onClick={()=>show('wish')}><Heart/>{wish.length>0&&<i/>}</button>
          <button className="cart-btn dark" aria-label={'Cart, '+count+' item'+(count===1?'':'s')} onClick={()=>show('cart')}><ShoppingBag size={20}/><span>Cart</span><b key={count}>{count}</b></button>
        </div>
      </div>
    </header>
    <main>
      <section className="hero paper" id="home" onPointerMove={e=>{
        if(e.pointerType!=='mouse')return
        const a=e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--x',String(e.clientX/a.width-.5))
        e.currentTarget.style.setProperty('--y',String((e.clientY-a.top)/a.height-.5))
      }} onPointerLeave={e=>{e.currentTarget.style.setProperty('--x','0');e.currentTarget.style.setProperty('--y','0')}}>
        <div className="wrap hero-in">
          <div className="copy">
            <div className="location"><MapPin size={17} strokeWidth={2.6}/> {c.location} <i/> {c.since}</div>
            <h1 className={c.first.length>15||c.second.length>14?'long-title':''}>{c.first}<br/><em>{c.second}<svg viewBox="0 0 360 26" fill="none" aria-hidden="true"><path pathLength="1" d="M5 20 Q141 -7 351 13 Q215 9 111 22" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/></svg><Rays/></em></h1>
            <p>{c.intro}</p>
            <div className="actions">
              <button className="btn brand" onClick={()=>shop()}><ShoppingBag size={21}/>{c.shopLabel}</button>
              <button className="btn outline" onClick={()=>show('bulk')}>{IS_PROJECT_PREVIEW?<Boxes size={22}/>:<WhatsApp size={22}/>}{c.bulkLabel}</button>
            </div>
            {sections.reviews&&reviews.length>0&&<Rating copy={c}/>}
          </div>
          {c.hero?<img src={c.hero} className="hero-replacement" alt={shortName}/>:<Collage/>}
        </div>
      </section>
      {sections.categories&&<section className="wrap categories" id="categories">
        <div className="section-head"><h2>Shop by category<Rays/></h2>
          <div className="controls"><button className="circle" aria-label="Previous categories" onClick={()=>slide(-1)}><ChevronLeft/></button><button className="circle" aria-label="Next categories" onClick={()=>slide(1)}><ChevronRight/></button></div>
        </div>
        <div className="rail" ref={rail}>
          {categories.map((c,i)=><button className="category" key={i} style={{'--bg':c.color,'--i':i} as CSSProperties} onClick={()=>shop(i)}>
            <img src={c.photo||"/product.svg"} width="280" height="210" alt=""/><span>{c.name}</span>
          </button>)}
        </div>
      </section>}
      <section className="wrap pick reveal" id="products">
        <div className="section-head">
          <h2>{sale?sale.title:category>=0?categories[category].name:more?'All products':c.collection}</h2>
          {category<0&&!more?<button className="text-link" onClick={()=>shop()}>View all products</button>:
            <button aria-label="Search catalogue" className="circle" onClick={()=>show('search')}><Search size={20}/></button>}
        </div>
        {more&&<div className="filters">{['All',...categories.map(c=>c.name)].map((c,i)=><button key={c} aria-pressed={!sale&&category===i-1} onClick={()=>{setOffer(-1);setCategory(i-1)}}>{c}</button>)}</div>}
        {matches.length===0&&<p>Ask the shop about items in this category. <button className="text-link" onClick={()=>show('bulk')}>Send your list</button></p>}
        <div className="grid" key={category+':'+offer}>
          {matches.slice(0,more?products.length:8).map((p,i)=><article key={p.id} className="product" style={{'--i':i%4} as CSSProperties}>
            <button className="product-link" onClick={()=>inspect(p)}>
              <div className="product-img"><img src={thumb(p)} loading="lazy" alt=""/>{promo(p)}</div>
              <small>{p.brand}</small><h3>{p.title}</h3>
            </button>
            {fav(p)}
            <div className="buy">
              {settings.prices[p.id]?<b className="actual-price">{money(settings.prices[p.id])}{Math.max(p.mrp,p.price)>settings.prices[p.id]&&<del>{money(Math.max(p.mrp,p.price))}</del>}</b>:<button className="ask" onClick={()=>inspect(p)}>{IS_PROJECT_PREVIEW?'Details':'Get price'}</button>}
              <button className="add" aria-label={'Add '+p.title+' to cart'} onClick={()=>add(p)}>{cart[p.id]?<Check size={17}/>:<Plus size={17}/>} {cart[p.id]?'Add more':'Add to cart'}</button>
            </div>
          </article>)}
        </div>
        <p className="note">{c.photoNote}</p>
        {!more&&<button className="btn outline" onClick={()=>setMore(true)}>Browse all products</button>}
      </section>
      {sections.bulk&&<section id="bulk" className="paper">
        <div className="wrap two reveal">
          <div className="bulk-art"><img loading="lazy" src={c.pack||"/images/bulk.webp"} alt="Box of notebooks, pens and pencils"/><Rays/></div>
          <div>
            <span className="eyebrow"><Boxes/>Wholesale orders</span>
            <h2>{c.bulkTitle}</h2>
            <p>{c.bulkText}</p>
            <div className="points"><span><PackageOpen/>Bulk rates</span><span><FileText/>GST invoices</span></div>
            <button className="btn dark" onClick={()=>show('bulk')}>{IS_PROJECT_PREVIEW?<><Boxes/>Preview a bulk list</>:<><WhatsApp/>Request a quote</>}</button>
          </div>
        </div>
      </section>}
      {sections.about&&<section id="about" className="wrap two reveal">
        <div>
          <span className="eyebrow"><BookOpen/>Our story</span>
          <h2>{c.storyTitle}</h2>
          <p>{c.storyOne}</p>
          <p>{c.storyTwo}</p>
          <button className="award" onClick={()=>{setPhoto(3);show('photo')}}><Award/>{c.award}</button>
        </div>
        <div className="gallery">{photos.slice(0,3).map(([src,alt],i)=><button key={src} onClick={()=>{setPhoto(i);show('photo')}}><img loading="lazy" src={src} alt={alt}/></button>)}</div>
      </section>}
      {sections.reviews&&reviews.length>0&&<section id="reviews" className="reviews reveal">
        <div className="wrap">
          <Stars/>
          <blockquote key={review}>“{reviews[review][1]}”</blockquote>
          <b>{reviews[review][0]}</b><span>Google review</span>
          <div className="controls">
            <button aria-label="Previous review" className="circle" onClick={()=>setReview((review+reviews.length-1)%reviews.length)}><ChevronLeft/></button>
            <button aria-label="Next review" className="circle" onClick={()=>setReview((review+1)%reviews.length)}><ChevronRight/></button>
          </div>
        </div>
      </section>}
      {sections.faq&&questions.length>0&&<section className="wrap faq reveal" id="faq">
        <h2>Good to know<Rays/></h2>
        <div>{questions.map(([q,a])=><details key={q}><summary>{q}<Plus size={21}/></summary><p>{a}</p></details>)}</div>
      </section>}
      {sections.visit&&<section id="visit" className="paper">
        <div className="wrap visit reveal">
          <div><h2>Visit the store</h2><p>{c.address}</p></div>
          <div><h3><Clock3/>Opening hours</h3><p>{c.hours}<br/>{c.closed}</p></div>
          <div className="contact"><a className="btn brand" href={maps} target="_blank" rel="noreferrer"><Navigation size={19}/>Get directions</a>
            <a className="btn outline" href={'tel:+91'+c.phone}><Phone size={18}/>{phoneText(c.phone)}</a></div>
        </div>
      </section>}
    </main>
    <footer><div className="wrap">
      <div className="foot-top"><Logo copy={c}/><div><b>Shop</b><button onClick={()=>shop()}>All products</button><button onClick={()=>show('bulk')}>Bulk orders</button><button onClick={()=>show('wish')}>Wishlist</button></div>
      <div><b>Help</b>{sections.faq&&<a href="#faq">FAQs</a>}{sections.visit&&<a href="#visit">Find the shop</a>}<button onClick={()=>show('info')}>{IS_PROJECT_PREVIEW?'About this project':'Ordering & privacy'}</button></div>
      {IS_PROJECT_PREVIEW?<div><b>Project</b><a href={sourceURL}>GitHub repository</a><a href="#home">Back to top</a></div>:<div><b>Contact</b><a href={'tel:+91'+c.phone}>{phoneText(c.phone)}</a><a href={'tel:+91'+c.alternate}>{phoneText(c.alternate)}</a><a href={whatsapp('Hello '+shortName+'! I have a stationery enquiry.')} target="_blank" rel="noreferrer">WhatsApp</a></div>}</div>
      <div className="foot-base"><span>© {new Date().getFullYear()} {shortName}</span><span>GSTIN {c.gst}</span></div>
    </div></footer>
    <div className={'toast '+(toast?'on':'')} role="status">
      {toast&&<><Check size={19}/>{toast}<button onClick={()=>show(toast.includes('wishlist')?'wish':'cart')}>{toast.includes('wishlist')?'View list':'View cart'}</button></>}
    </div>
    <dialog ref={dialog} className={panel==='photo'?'photo-dialog':''} aria-label={panel?headings[panel]:''} onCancel={e=>{e.preventDefault();show(null)}} onClick={e=>{if(e.target===dialog.current)show(null)}}>
      {panel&&<div className="sheet">
        <div className="sheet-head">
          {(panel==='checkout'||(panel==='detail'&&prior))&&<button className="icon" aria-label="Back" onClick={()=>show(panel==='checkout'?'cart':prior)}><ChevronLeft/></button>}
          <h2>{headings[panel]}</h2>
          <button className="close icon" aria-label="Close panel" onClick={()=>show(null)}><X/></button>
        </div>
        <div className="sheet-body" key={panel}>
          {panel==='menu'&&<div className="mobile-links">
            <a href="#home" onClick={()=>show(null)}>Home</a>
            <button onClick={()=>shop()}>Shop all products</button>
            {navLinks.map(([id,label])=><a key={id} href={'#'+id} onClick={()=>show(null)}>{label}</a>)}
            <button onClick={()=>show('wish')}>Wishlist ({wish.length})</button>
            <button onClick={()=>show('bulk')}>{IS_PROJECT_PREVIEW?<><Boxes/>Bulk list</>:<><WhatsApp/> Bulk enquiry</>}</button></div>}
          {panel==='bulk'&&(IS_PROJECT_PREVIEW?<div className="checkout">
            <p>This preview shows how quantities from the cart become a wholesale list. Nothing is sent to the shop.</p>
            <div className="checkout-lines example-list">
              {lines||'Example list\n20 × School notebook\n10 × Ballpoint pen\n5 × Watercolour set'}
            </div>
            <button className="btn brand wide" onClick={()=>shop()}>Explore catalogue</button>
          </div>:<Bulk lines={lines} copy={c}/>)}
          {panel==='cart'&&(count?<><div className="list">{entries.map(([id,n])=>{
            const p=item(id)!
            return <div className="row" key={id}>
              <button className="row-photo" onClick={()=>inspect(p)}><img src={thumb(p)} alt={p.title}/></button>
              <div className="row-info"><small>{p.brand}</small><b>{p.title}</b><Counter name={p.title} n={n} set={v=>setQuantity(id,v)}/></div>
              <div className="remove">{settings.prices[id]?money(n*settings.prices[id]):null}<button className="icon" aria-label={'Remove '+p.title} onClick={()=>setQuantity(id,0)}><Trash2 size={18}/></button></div>
            </div>
          })}</div><button className="text-link keep" onClick={()=>show(null)}>Continue shopping</button></>:empty('Your cart is empty','Add stationery to make a shopping list or request a quote.'))}
          {panel==='checkout'&&(IS_PROJECT_PREVIEW?<div className="checkout">
            <div className="checkout-lines example-list">{lines}</div>
            <p>You’ve reached the end of the demo. No order was placed and no payment details are collected.</p>
            <button className="btn dark wide" onClick={()=>show('cart')}>Edit cart</button>
            <button className="btn outline wide" onClick={()=>shop()}>Browse catalogue</button>
          </div>:<Checkout data={data} dialog={dialog} cart={cart} lines={lines} total={total} settings={settings} complete={()=>setCart({})}/>)}
          {panel==='wish'&&(wish.length?listItems(wish.map(id=>item(id)!)):empty('Save your favourites','Tap the heart on a product to keep it here for later.'))}
          {panel==='search'&&<>
            <label className="search-input"><Search size={22}/><input ref={search} type="search" aria-label="Search by product or brand" placeholder="Search notebooks, DOMS, NCERT…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
            <p className="small" aria-live="polite">{query.trim()?results.length+' matching products':'Explore the catalogue'}</p>
            {results.length?listItems(results):<div className="empty"><p>{IS_PROJECT_PREVIEW?'No matches. Try a different product or brand.':'Can’t find it? Send the shop your list.'}</p><button className="btn dark" onClick={()=>show('bulk')}>{IS_PROJECT_PREVIEW?'Preview a list':'Ask the shop'}</button></div>}
          </>}
          {panel==='detail'&&<div className="detail">
            <ProductGallery product={current}>{fav(current)}{promo(current)}</ProductGallery>
            <small>{current.brand}</small><h3>{current.title}</h3>
            <p>{current.details}</p>
            <div className="detail-line"><b>{settings.prices[current.id]?money(settings.prices[current.id]*qty):'Price on request'}</b>
              <Counter name={current.title} n={qty} set={setQty}/></div>
            <button className="btn brand wide" onClick={()=>add(current,qty)}><ShoppingBag size={19}/>Add to cart</button>
            {!IS_PROJECT_PREVIEW&&<a className="btn outline wide" href={whatsapp("Hello "+shortName+"! Please share the price and stock for "+qty+" × "+current.title+" ("+current.brand+").")} target="_blank" rel="noreferrer"><WhatsApp/>Check price & stock</a>}
            <p className="small">{c.photoNote}</p>
          </div>}
          {panel==='photo'&&<div className="photo"><img src={photos[photo][0]} alt={photos[photo][1]}/><p>{photos[photo][1]}</p>
            <div className="controls"><button className="circle" aria-label="Previous photo" onClick={()=>setPhoto((photo+photos.length-1)%photos.length)}><ChevronLeft/></button><button className="circle" aria-label="Next photo" onClick={()=>setPhoto((photo+1)%photos.length)}><ChevronRight/></button></div></div>}
          {panel==='info'&&IS_PROJECT_PREVIEW&&<div className="info"><h3>Anandi Traders</h3><p>Try the product search, category filters, image galleries, wishlist and shopping cart. This GitHub Pages project runs in your browser. Your selections reset when you reload.</p><p>The production app keeps owner access, enquiries and payments separate from this demo.</p><a className="btn dark" href={sourceURL}>View the project</a></div>}
          {panel==='info'&&!IS_PROJECT_PREVIEW&&<div className="info"><h3>Prices & fulfilment</h3><p>{c.terms}</p>
            <h3>Your information</h3><p>This browser stores your wishlist and cart. Clear site data to remove both. WhatsApp opens with a draft you can review before sending to the shop.</p>
            <p>For online pickup payments, the store records your name, mobile number, items, total and payment reference for fulfilment. Razorpay collects payment details. For order changes or data enquiries, call the shop.</p>
            <a className="btn outline" href={'tel:+91'+c.phone}><Phone size={18}/>{phoneText(c.phone)}</a></div>}
        </div>
        {panel==='cart'&&count>0&&<div className="cart-base">
          <div><b>{count} {count===1?'item':'items'}</b><b>{total?money(total):'Price on request'}</b></div>
          {IS_PROJECT_PREVIEW?<p>Review the sample cart. Ordering is disabled in this demo.</p>:!total&&<p>Confirm the total and stock with the shop before paying.</p>}
          <button className="btn brand wide" onClick={()=>show('checkout')}><ShoppingCart size={20}/>{IS_PROJECT_PREVIEW?"Preview checkout":"Checkout"}</button>
          <button className="btn outline wide" onClick={()=>show('bulk')}>{IS_PROJECT_PREVIEW?<><Boxes/>Preview bulk list</>:<><WhatsApp/>Get a bulk quote</>}</button>
        </div>}
      </div>}
    </dialog>
  </div>
}
