export async function api(path:string,body?:object|Blob){
  const photo=body instanceof Blob
  const res=await fetch('/api/manage'+path,{method:body?'POST':'GET',cache:'no-store',
    headers:{'x-store-edit':'1','content-type':photo?'image/webp':'application/json'},
    body:photo?body:body?JSON.stringify(body):undefined})
  const result=await res.json().catch(()=>({error:'The server could not save your changes.'})) as Record<string,unknown>
  if(!res.ok||result.error)throw Error(String(result.error||'Request failed. Please try again.'))
  return result
}
