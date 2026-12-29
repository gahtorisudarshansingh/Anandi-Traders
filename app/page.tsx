import Shop from './shop'
import {storefront} from '@/lib/store'
import {cache} from 'react'
const load=cache(storefront)
export const dynamic='force-dynamic'
export async function generateMetadata(){
  const {copy:c}=await load()
  return {title:c.seoTitle,description:c.seoDescription,icons:{icon:c.logo||'/favicon.svg'},openGraph:{title:c.seoTitle,description:c.seoDescription,images:[c.hero||'/images/hero.webp']}}
}
export default async function Home(){
  const data=await load()
  const c=data.copy
  const [latitude,longitude]=c.coords.split(',').map(Number)
  const info = {'@context':'https://schema.org','@type':'Store',name:c.name+' '+c.sub,telephone:'+91'+c.phone,address:c.address,geo:{'@type':'GeoCoordinates',latitude,longitude},paymentAccepted:'Cash, UPI'}
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(info).replace(/</g,'\\u003c')}}/><Shop data={data}/></>
}
