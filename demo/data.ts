import {baseConfig, type StoreConfig} from '../app/model'

export const topic='anandi-traders-pages-v1'
export const session=topic+'-presenter'
export const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel(topic):null

function seed(){
  const c=baseConfig()
  const amounts=[45,10,120,799,95,5,185,165,30,140,95,220,475,65,40,175,210,85,499,110,65,350,25,245]
  c.products.forEach((p,i)=>{p.price=amounts[i]*100})
  c.categories.push({name:'Medals',image:0,color:'#fbe7b6',photo:'/images/medal-2.webp',hidden:false})
  c.products.push({
    id:'medals',title:'Medals & trophies',brand:'Awards',details:'Gold-tone medal with a blue ribbon for sports days and school events.',
    category:c.categories.length-1,image:0,photos:['/images/medal-1.webp','/images/medal-2.webp','',''],
    price:40000,mrp:50000,discount:10,hidden:false,featured:false
  })
  c.copy.bulkText='Putting together a class set, a school list or supplies for the office? Build a list and review the quantities in one place.'
  c.copy.terms='This is an independent stationery shop demonstration. All prices are illustrative. Practise checkout here without placing an order, sending a message or making a payment.'
  c.copy.photoNote='Illustrative prices and product images. Try a sample checkout with any item.'
  c.questions=[
    ['Can I try ordering from the catalogue?', 'Yes. Add a product to your cart, select checkout and complete a sample order. No real purchase is made.'],
    ['How do bulk lists work?', 'Add items to the cart, adjust the quantities, then choose Get a bulk quote to prepare your list.'],
    ['Where are my selections saved?', 'Your cart, wishlist and sample orders stay in this browser. No personal or payment details are needed.'],
    ['Where is Anandi Traders?',c.copy.address],
    ['When is the shop open?',c.copy.hours+'. '+c.copy.closed+'.']
  ]
  return c
}
type State={config:StoreConfig,version:number,previous:StoreConfig|null}
const initial=():State=>({config:seed(),version:0,previous:null})

let opening:Promise<IDBDatabase>|undefined
function database(){
  if(!opening)opening=new Promise<IDBDatabase>((ok,fail)=>{
    const req=indexedDB.open(topic,1)
    req.onupgradeneeded=()=>req.result.createObjectStore('data')
    req.onerror=()=>fail(req.error)
    req.onsuccess=()=>ok(req.result)
  })
  return opening
}
// Read, compare and save in one transaction so concurrent editors can't lose updates.
async function access<T>(key:string,fallback:()=>T,update?:(current:T)=>T):Promise<T>{
  const db=await database()
  return new Promise<T>((ok,fail)=>{
    const tx=db.transaction('data',update?'readwrite':'readonly')
    const store=tx.objectStore('data')
    const req=store.get(key)
    let value:T
    req.onsuccess=()=>{
      try{
        value=req.result??fallback()
        if(update){value=update(value);store.put(value,key)}
      }catch(error){tx.abort();fail(error)}
    }
    tx.oncomplete=()=>ok(value)
    tx.onabort=()=>fail(new Error('Save failed. Check browser storage or try a smaller image.'))
  })
}
export async function readShop(){
  try{return await access('shop',initial)}catch{return initial()}
}
export async function saveShop(version:number,config?:StoreConfig){
  const state=await access('shop',initial,old=>{
    if(old.version!==version)throw Error('The shop has been updated in another tab. Refresh to see the latest changes.')
    const next=config??old.previous
    if(!next)throw Error('No earlier version is available.')
    if(!next.categories.some(g=>!g.hidden)||next.categories.some(g=>!g.name.trim()))throw Error('Name each category and keep one visible.')
    for(const p of next.products){
      if(!p.title.trim()||!next.categories[p.category])throw Error('Enter a name and choose a category for every item.')
      if(p.price<0||p.mrp<0||p.price>10000000||p.mrp>10000000||(p.mrp && p.mrp<p.price))throw Error('Check MRP and selling price for '+p.title+'.')
      if(p.discount<0||p.discount>99||(p.discount&&!p.price))throw Error('Check the discount for '+p.title+'.')
    }
    for(const o of next.offers){
      if(!o.title.trim()||(o.start&&o.end&&o.start>o.end))throw Error('Check the title and dates for each offer.')
      if(o.kind!=='message'&&(o.value<=0||(o.kind==='percent'&&o.value>99)))throw Error('Enter a valid discount for '+o.title+'.')
    }
    if(!next.copy.name.trim()||!next.copy.first.trim()||!next.copy.second.trim())throw Error('Enter the store name and headline.')
    return {config:next,version:old.version+1,previous:old.config}
  })
  channel?.postMessage('shop')
  try{localStorage.setItem(topic+'-revision',String(state.version))}catch{}
  return state
}
type Order={receipt:string;customer:string;phone:string;amount:number;status:string;items:string;paymentId:string;createdAt:number}
export const readOrders=()=>access<Order[]>('orders',()=>[])
export async function placeOrder(lines:object[],amount:number,fulfil:string,method:string){
  const receipt='AT-'+crypto.randomUUID().slice(0,8).toUpperCase()
  const order:Order={receipt,customer:'Sample customer',phone:'',amount,status:method,items:JSON.stringify(lines),paymentId:fulfil,createdAt:Date.now()}
  await access<Order[]>('orders',()=>[],rows=>[order,...rows].slice(0,150))
  channel?.postMessage('orders')
  return receipt
}
