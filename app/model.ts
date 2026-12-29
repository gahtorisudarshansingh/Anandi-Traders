import {products, categories, reviews, questions, picture, type Product, type Settings} from './catalog'

export type Photos = [string,string,string,string]
export type Entry = Product & {photos:Photos; price:number; mrp:number; discount:number; hidden:boolean; featured:boolean}
export type Group = {name:string; color:string; image:number; photo:string; hidden:boolean}
export type Promo = {id:string; title:string; text:string; kind:'percent'|'flat'|'message'; value:number; target:string; start:string; end:string; enabled:boolean}
export const copyDefaults = {
  name:'Anandi', sub:'Traders', logo:'', hero:'', pack:'/images/bulk.webp',
  location:'Haldwani, Uttarakhand', since:'Since 2017', first:'Stationery for', second:'big ideas.',
  intro:'From everyday notebooks to art and office supplies, shop your favourites at retail and wholesale prices.',
  shopLabel:'Shop Now', bulkLabel:'Bulk Enquiry', collection:'Everyday essentials',
  bulkTitle:'Buying in bulk?', bulkText:'Send your list and quantities for a tailored quote. We supply schools, coaching centres, offices and retailers across Haldwani.',
  storyTitle:'Meet Manoj da.',storyOne:'Since 2017, Anandi Traders has served Haldwani from Unchapul. You’ll find us under the Stationery Hub sign at Ginwal Complex.',
  storyTwo:'Whether you need a single red pen, the right NCERT edition or registers for a whole school, Manoj Kumar Tamta and his team can help you put the list together.',
  address:'Ginwal Complex, near Shiv Mandir, Unchapul Chauraha, Kaladhungi Road, Haldwani, Uttarakhand 263139',
  phone:'9536865844', alternate:'8958205755', whatsapp:'9536865844', gst:'05ATKPT3069K1Z5',
  hours:'Sunday – Friday · 9 am – 8 pm', closed:'Saturday · Closed', coords:'29.2257994,79.4974459',
  rating:'4.8', ratingCount:'23', award:'Pidilite ASF Star Dealer · 2021–22',
  photoNote:'Product images are illustrative. Ask the shop for current colours, sizes and pack prices.',
  terms:'Unpriced items are available by enquiry. Confirm stock, delivery charges, returns and exchanges with the shop before ordering. A WhatsApp enquiry does not reserve stock or take payment.',
  heroColor:'#ff571d', background:'#fffbf3', announcement:'', seoTitle:'Anandi Traders | Stationery Hub in Haldwani',
  seoDescription:'Shop school books, notebooks, pens, art materials and office supplies at Anandi Traders, Unchapul, Haldwani. Retail and wholesale enquiries welcome.',
}
export type Copy=typeof copyDefaults
export type StoreConfig={products:Entry[];categories:Group[];offers:Promo[];copy:Copy;reviews:string[][];questions:string[][];gallery:string[][];sections:Record<string,boolean>}
export const baseConfig=():StoreConfig=>({
  products:products.map(p=>({...p,photos:[picture(p.image),'','',''],price:0,mrp:0,discount:0,hidden:false,featured:false})),
  categories:categories.map(c=>({...c,photo:picture(c.image),hidden:false})),offers:[],copy:{...copyDefaults},reviews,questions,
  gallery:[['/images/manoj.webp','Manoj Tamta at the counter'],['/images/store.webp','Stationery Hub at Ginwal Complex'],['/images/interior.webp','Inside the Unchapul shop'],['/images/award.webp','Pidilite Star Dealer award, 2021–22'],['/images/books.webp','CBSE question banks and NCERT books']],
  sections:{categories:true,bulk:true,about:true,reviews:true,faq:true,visit:true,online:true},
})
export const bannerDate=(day:string,end=false)=>Date.parse(day+(end?'T23:59:59.999':'T00:00:00')+'+05:30')
export const enabledNow=(o:Promo,now=Date.now())=>o.enabled&&(!o.start||bannerDate(o.start)<=now)&&(!o.end||now<=bannerDate(o.end,true))
export const applies=(offer:Promo,p:Entry)=>offer.target==='all'||offer.target==='c:'+p.category||offer.target==='p:'+p.id
export function priceFor(p:Entry,offers:Promo[]){
  if(!p.price)return 0
  let price=Math.round(p.price*(100-p.discount)/100)
  for(const o of offers)if(applies(o,p)&&o.kind!=='message'){
    const sale=o.kind==='percent'?Math.round(p.price*(100-o.value)/100):p.price-o.value
    if(sale>=100) price=Math.min(price,sale)
  }
  return price>=100?price:p.price
}
export const thumb=(p:Entry)=>p.photos.find(Boolean)||'/product.svg'
export const publicStore=(raw:StoreConfig, gateway:Settings['gateway'],now=Date.now())=>{
  const active=raw.offers.filter(o=>enabledNow(o,now))
  const cats=raw.categories.filter(c=>!c.hidden)
  const prices:Record<string,number>={}
  const visible=raw.products.filter(p=>!p.hidden&&!raw.categories[p.category]?.hidden)
  const products=visible.map(p=>{
    const price=priceFor(p,active)
    if(price)prices[p.id]=price
    return {...p,category:cats.indexOf(raw.categories[p.category])}
  }).sort((a,b)=>Number(b.featured)-Number(a.featured))
  const offers=active.map(o=>({title:o.title,text:o.text,products:visible.filter(p=>applies(o,p)).map(p=>p.id)})).filter(o=>o.products.length)
  const settings:Settings={gateway:raw.sections.online&&Object.keys(prices).length?gateway:'off',prices}
  return {products,categories:cats,offers,settings,copy:raw.copy,sections:raw.sections,reviews:raw.reviews,questions:raw.questions,gallery:raw.gallery}
}
export type ShopData=ReturnType<typeof publicStore>
export const phoneText=(phone:string)=>'+91 '+phone.slice(0,5)+' '+phone.slice(5)
export const contact=(copy:Copy)=>(message:string)=>'https://wa.me/91'+copy.whatsapp+'?text='+encodeURIComponent(message)

