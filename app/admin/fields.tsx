"use client"
import {useRef,useState} from 'react'
import {ImagePlus, LoaderCircle, X} from 'lucide-react'

export function Field({label,value,on,long=false,type='text',limit=1600}:{label:string,value:string,on:(value:string)=>void,long?:boolean,type?:string,limit?:number}){
  return <label className={'field '+(long?'span':'')}>{label}
    {long?<textarea rows={3} value={value} onChange={e=>on(e.target.value)} maxLength={limit}/>:<input type={type} value={value} onChange={e=>on(e.target.value)} maxLength={limit}/>}
  </label>
}
export function Amount({label,value,on,percent=false}:{label:string;value:number;on:(n:number)=>void;percent?:boolean}){
  const divisor=percent?1:100
  const [edit,set]=useState<string|null>(null)
  return <label className="field">{label}
    <input type="number" inputMode="decimal" step="0.01" min="0" max={percent?99:100000}
      placeholder={percent?'0':'—'} value={edit??(value?value/divisor:'')} onChange={e=>{set(e.target.value);on(Math.round((+e.target.value||0)*100)*divisor/100)}} onBlur={()=>set(null)}/>
  </label>
}
export function Toggle({label,value,on}:{label:string;value:boolean;on:(b:boolean)=>void}){
  return <label className="toggle"><input type="checkbox" checked={value} onChange={e=>on(e.target.checked)}/><span/>{label}</label>
}
export async function api(path:string,body?:object|Blob){
  const photo=body instanceof Blob
  const res=await fetch('/api/manage'+path,{method:body?'POST':'GET',cache:'no-store',
    headers:{'x-store-edit':'1','content-type':photo?'image/webp':'application/json'},
    body:photo?body:body?JSON.stringify(body):undefined})
  const result=await res.json().catch(()=>({error:'The server could not save your changes.'})) as Record<string,unknown>
  if(!res.ok||result.error)throw Error(String(result.error||'Request failed. Please try again.'))
  return result
}
export function Upload({url,label,on,pending}:{url:string,label:string,on:(s:string)=>void,pending:(n:number)=>void}){
  const input=useRef<HTMLInputElement>(null)
  const [error,setError]=useState(''),[busy,setBusy]=useState(false)
  async function send(file?:File){
    if(!file)return
    setError('');setBusy(true);pending(1)
    try{
      if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>20000000)throw Error('Choose a JPG, PNG or WebP under 20 MB.')
      const bitmap=await createImageBitmap(file)
      const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height))
      const canvas=document.createElement('canvas')
      canvas.width=Math.max(1,Math.round(bitmap.width*scale))
      canvas.height=Math.max(1,Math.round(bitmap.height*scale))
      canvas.getContext('2d')!.drawImage(bitmap,0,0,canvas.width,canvas.height)
      bitmap.close()
      const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',.9))
      if(!blob||blob.size>4194304)throw Error('Try a smaller photo.')
      const res=await api('/photo',blob)
      on(String(res.url))
    }catch(e){setError(e instanceof Error?e.message:'Could not upload.')}
    finally{setBusy(false);pending(-1);if(input.current)input.current.value=''}
  }
  return <div className="uploader">
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label={'Upload '+label} hidden onChange={e=>send(e.target.files?.[0])}/>
    <button className="upload-tile" aria-label={'Choose '+label} disabled={busy} onClick={()=>input.current?.click()}>
      {busy?<LoaderCircle className="spin"/>:url?<img alt={label} src={url}/>:<ImagePlus/>}
    </button>
    <button className="upload-name" disabled={busy} onClick={()=>input.current?.click()}>{label} · {url?'Replace':'Upload'}</button>
    {url&&<button className="clear-photo" title={'Remove '+label} aria-label={'Remove '+label} onClick={()=>on('')} disabled={busy}><X size={15}/></button>}
    {error&&<p role="alert">{error}</p>}
  </div>
}
