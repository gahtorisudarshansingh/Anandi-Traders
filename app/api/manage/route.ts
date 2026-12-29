import {z} from 'zod'
import {desc,eq} from 'drizzle-orm'
import {getDb} from '@/db'
import {orders, shop} from '@/db/schema'
import {readConfig,gatewayMode} from '@/lib/store'
import {isOwner,allowChange,noCache} from '@/lib/owner'
import {copyDefaults,type StoreConfig} from '@/app/model'

export const dynamic='force-dynamic'
const name=z.string().trim().min(1).max(95)
const key=z.string().regex(/^[a-z][a-z0-9-]{0,55}$/)
const image=z.string().regex(/^(?:|\/images\/(?:[0-9]{1,2}|bulk|hero|manoj|store|books|award|interior)\.webp|\/api\/media\/[0-9a-f-]{36})$/)
const color=z.string().regex(/^#[0-9a-f]{6}$/i)
const price=z.number().int().min(0).max(10000000).refine(n=>!n||n>=100)
const text=z.string().max(1600)
const phone=z.string().regex(/^[6-9][0-9]{9}$/)
const date=z.string().regex(/^(?:|\d{4}-\d\d-\d\d)$/)
const pairs=z.array(z.tuple([name,text])).max(100)
const template=Object.fromEntries(Object.keys(copyDefaults).map(k=>[k,text]))
const schema=z.object({
  products:z.array(z.object({
    id:key,title:name,brand:z.string().trim().max(80),details:text,category:z.number().int().min(0),
    image:z.number().int(),photos:z.tuple([image,image,image,image]),price,mrp:price,discount:z.number().min(0).max(99),hidden:z.boolean(),featured:z.boolean()
  })).max(1500),
  categories:z.array(z.object({name,color,image:z.number().int(),photo:image,hidden:z.boolean()})).min(1).max(150),
  offers:z.array(z.object({id:key,title:name,text,kind:z.enum(['percent','flat','message']),value:z.number().min(0).max(10000000),target:name,start:date,end:date,enabled:z.boolean()})).max(100),
  copy:z.object({...template,name,sub:name,first:name,second:name,logo:image,hero:image,pack:image,phone,alternate:phone,whatsapp:phone,
    coords:z.string().regex(/^-?\d{1,3}(\.\d+)?,\s*-?\d{1,3}(\.\d+)?$/),heroColor:color,background:color}),
  sections:z.record(z.boolean()),reviews:pairs,questions:pairs,
  gallery:z.array(z.tuple([image,name])).min(5).max(5)
})
const denied=()=>noCache({error:'Owner access required.'},403)
export async function GET(req:Request){
  if(!await isOwner())return denied()
  if(new URL(req.url).searchParams.get('view')==='orders'){
    const rows=await getDb().select().from(orders).orderBy(desc(orders.createdAt)).limit(150)
    return noCache({rows})
  }
  return noCache({...await readConfig(),mode:gatewayMode()})
}

export async function POST(req:Request){
  if(!await allowChange(req))return denied()
  if(!req.headers.get('content-type')?.startsWith('application/json'))return noCache({error:'Expected JSON.'},415)
  const body=await req.text()
  if(body.length>850000)return noCache({error:'Catalogue text exceeds the storage limit.'},413)
  let data
  try{data=JSON.parse(body)}catch{return noCache({error:'Could not read changes.'},400)}
  const cur=await readConfig(),db=getDb()
  const conflict=()=>noCache({error:'A newer version is available. Reload before editing again.'},409)
  if(data?.version!==cur.version)return conflict()
  const restore=data.restore===true
  const target=restore?(await db.select().from(shop).get())?.previous:null
  const parsed=schema.safeParse(target?JSON.parse(target):data.config)
  const reject=(error:string)=>noCache({error},400)
  if(!parsed.success)return reject('Check '+parsed.error.issues[0].path.join(' › ')+'. '+parsed.error.issues[0].message)
  const c=parsed.data as unknown as StoreConfig
  if(c.categories.some(x=>!x.hidden)===false)return reject('Keep at least one category visible.')
  if(new Set(c.products.map(p=>p.id)).size!==c.products.length)return reject('Duplicate product ID.')
  for (const p of c.products){
    if(!c.categories[p.category])return reject('Choose a category for '+p.title+'.')
    if(p.price&&p.mrp&&p.mrp<p.price)return reject('The MRP must cover the selling price for '+p.title+'.')
    if(p.discount && (!p.price||Math.round(p.price*(100-p.discount)/100)<100))return reject('Enter a price of at least ₹1 after discount for '+p.title+'.')
  }
  for (const o of c.offers){
    if (o.start && o.end && o.start>o.end)return reject('Check sale dates for '+o.title+'.')
    if ((o.kind==='percent'&&(o.value<=0||o.value>99))||(o.kind==='flat'&&(o.value<1||!Number.isInteger(o.value))))return reject('Check the discount for '+o.title+'.')
    if(o.target!=='all'&&!c.categories.some((_,i)=>o.target==='c:'+i)&&!c.products.some(p=>o.target==='p:'+p.id))return reject('Choose a valid sale target for '+o.title+'.')
  }
  const version=cur.version+1
  const values={id:1,config:JSON.stringify(c),previous:JSON.stringify(cur.config),version,updatedAt:Date.now()}
  const saved=await db.insert(shop).values(values).onConflictDoUpdate({target:shop.id,set:values,setWhere:eq(shop.version,cur.version)}).returning({version:shop.version}).get()
  if(!saved)return conflict()
  return noCache({version,config:c,previous:true})
}

