import type { Copy } from './model'
import { Star } from 'lucide-react'

export function Logo({copy}:{copy?:Copy}){
  return <a className="logo" href={copy?'#home':'/'} aria-label={copy?copy.name+' '+copy.sub+' home':'Anandi Traders home'}>
    <img src={copy?.logo||'/favicon.svg'} alt="" width="51" height="51"/>
    <span>{copy?.name||'Anandi'}<small>{copy?.sub.toUpperCase()||'TRADERS'}</small></span>
  </a>
}

export function WhatsApp({size=21}:{size?:number}){
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.04 1a10.86 10.86 0 0 0-9.4 16.32L1.1 23l5.8-1.52A10.93 10.93 0 1 0 12.04 1zm0 20.02a9 9 0 0 1-4.62-1.26l-.33-.19-3.45.9.92-3.36-.21-.35A9.13 9.13 0 1 1 12.04 21.02z"/>
    <path d="M17.18 14.14c-.28-.14-1.64-.81-1.9-.9-.25-.1-.44-.14-.62.14-.19.28-.72.91-.89 1.1-.16.18-.32.21-.6.07-1.8-.9-2.99-1.61-4.18-3.64-.32-.56.32-.52.91-1.72.1-.18.05-.34-.02-.48l-.86-2.09c-.22-.54-.45-.46-.62-.47l-.53-.01c-.18 0-.49.07-.74.35-.26.28-.97.95-.97 2.32s1 2.7 1.14 2.88c.13.19 1.96 3 4.75 4.21 1.75.75 2.43.82 3.3.69.53-.08 1.64-.67 1.87-1.32.23-.65.23-1.2.16-1.32-.07-.11-.25-.18-.53-.32z"/>
  </svg>
}
export function Stars(){
  return <span className="stars" aria-hidden="true">{[1,2,3,4,5].map(n=><Star key={n} size={17} strokeWidth={1.5} fill="currentColor"/>)}</span>
}
export function Rating({copy}:{copy:Copy}){
  return <a href="#reviews" className="rating" aria-label={'Read reviews, rated '+copy.rating+' out of 5 on Google'}>
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84A11 11 0 0 0 12 23Z"/>
      <path fill="#FBBC05" d="M5.84 14.1a6.59 6.59 0 0 1 0-4.2V7.06H2.16a11.01 11.01 0 0 0 0 9.88l3.68-2.84Z"/>
      <path fill="#EA4335" d="M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.16 7.06L5.84 9.9c.87-2.6 3.3-4.53 6.16-4.53Z"/>
    </svg>
    <b>{copy.rating}</b><Stars/><span>{copy.ratingCount} Google reviews</span>
  </a>
}
export function Sticker(){
  return <svg role="img" aria-label="Wholesale and retail" className="sticker" viewBox="0 0 130 130">
    <circle cx="65" cy="65" r="62" fill="#ffdf43" stroke="#fff" strokeWidth="5"/>
    <circle cx="65" cy="65" r="58.5" fill="none" stroke="#211f1b" strokeWidth="2"/>
    <defs><path id="sticker-top" d="M21 66 a44 44 0 1 1 88 0"/><path id="sticker-bottom" d="M14 65 a51 51 0 0 0 102 0"/></defs>
    <g fill="#201f1c" textAnchor="middle" fontSize="13.4" fontWeight="850">
      <text letterSpacing="1.3"><textPath href="#sticker-top" startOffset="50%">WHOLESALE</textPath></text>
      <text fontSize="14" letterSpacing="3"><textPath href="#sticker-bottom" startOffset="50%">RETAIL</textPath></text>
      <path d="m18 62 2.2 4.8 5.2.6-4 3.5 1 5-4.7-2.4L13 76l1-5-3.7-3.5 5.3-.6Zm94 0 2.2 4.8 5.2.6-4 3.5 1 5-4.7-2.4L107 76l1-5-3.7-3.5 5.3-.6Z"/>
      <ellipse cx="54" cy="56" rx="4.5" ry="10"/><ellipse cx="76" cy="56" rx="4.5" ry="10"/>
      <path d="M37 73C46 98 83 100 93 72M33 75l8-5m47 0 9 4" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round"/>
    </g>
  </svg>
}
export function Rays(){
  return <svg className="rays" aria-hidden="true" width="42" height="43" viewBox="0 0 42 43" fill="none" stroke="currentColor" strokeWidth="4.8" strokeLinecap="round"><path d="M4 22 9 3M14 28 33 10M21 38 39 34"/></svg>
}
export function Swirl(){
  return <svg className="swirl" viewBox="0 0 240 120" fill="none" stroke="#211f1c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path className="flight" strokeDasharray="6 8" d="M3 72C27 114 98 117 101 75 104 42 49 59 78 88 101 110 139 97 174 48"/>
    <path fill="#fffdfa" strokeWidth="3" d="M144 30 230 5 195 80 181 46 144 30Z"/>
    <path fill="#ffd867" d="M181 46 230 5 172 40 167 68 185 57z"/>
    <path d="M167 68 181 46M230 5 181 46"/>
  </svg>
}
export function Collage(){
  return <div className="art" aria-label="Orange spiral notebook, pencil, pens and colourful stationery" role="img">
    <div className="scene" aria-hidden="true">
      <Swirl/>
      <div className="still">
        <img src="/images/hero.webp" fetchPriority="high" width="1448" height="1086" alt="" className="notebook"/>
        {['clip1','clip2','eraser','scissors','pens','marker'].map(n=><span key={n} className={'prop '+n}/>)}
      </div>
      <svg className="art-star" viewBox="0 0 80 80" fill="#ffdc43" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round">
        <path d="M35 3Q34 36 7 42Q31 41 35 74Q41 44 66 41Q39 37 35 3Z"/>
        <path d="M63 5Q63 15 54 17Q63 18 64 28Q65 19 74 17Q64 16 63 5Z" fill="currentColor" strokeWidth="2"/>
      </svg>
      <svg className="art-loop" viewBox="0 0 140 64" stroke="currentColor" strokeWidth="4.5" fill="none" strokeLinecap="round"><path d="M4 38c12-26 26-22 30 0s23 17 27-9 21-23 28-3 19 25 32-11"/></svg>
      <Sticker/>
    </div>
  </div>
}
