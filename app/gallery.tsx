"use client"
import {useRef,useState} from 'react'
import {ChevronLeft,ChevronRight,ImageIcon,Maximize2,X} from 'lucide-react'
import {type Entry,thumb} from './model'
export function ProductGallery({product:p,children}:{product:Entry,children:React.ReactNode}){
  const [index,select]=useState(Math.max(0,p.photos.findIndex(Boolean)))
  const full=useRef<HTMLDialogElement>(null)
  const src=p.photos[index]||thumb(p)
  const valid=p.photos.map((s,i)=>s?i:-1).filter(n=>n>=0)
  function step(dir:number){select(valid[(valid.indexOf(index)+dir+valid.length)%valid.length])}
  return <div className="multi-photo">
    <div className="product-img">
      <button className="expand-photo" disabled={!valid.length} onClick={()=>full.current?.showModal()} aria-label="Enlarge photo"><img src={src} alt={p.title}/>{!!valid.length&&<Maximize2 size={19}/>}</button>
      {children}
    </div>
    <div className="thumbs">{p.photos.map((s,i)=><button key={i} disabled={!s} onClick={()=>select(i)} aria-label={'Photo '+(i+1)+(s?'':' unavailable')} aria-pressed={!!s&&i===index}>{s?<img alt="" src={s}/>:<ImageIcon size={22}/>}</button>)}</div>
    <dialog ref={full} aria-label="Product photos" className="zoom" onCancel={e=>{e.stopPropagation()}} onClick={e=>{e.stopPropagation();if(e.currentTarget===e.target)full.current?.close()}}>
      <button className="icon" aria-label="Close zoom" onClick={()=>full.current?.close()}><X/></button>
      <img src={src} alt={p.title}/>
      {valid.length>1&&<div className="controls"><button className="circle" aria-label="Previous photo" onClick={()=>step(-1)}><ChevronLeft/></button><button className="circle" aria-label="Next photo" onClick={()=>step(1)}><ChevronRight/></button></div>}
    </dialog>
  </div>
}
