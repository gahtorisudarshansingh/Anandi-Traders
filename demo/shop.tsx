import {createRoot} from 'react-dom/client'
import Shop from '../app/shop'
import {publicStore} from '../app/model'
import {readShop,topic,channel} from './data'

const root=createRoot(document.getElementById('root')!)
let version=-1
async function showShop(){
  const state=await readShop()
  if(state.version<=version)return
  version=state.version
  const c=state.config
  document.title=c.copy.seoTitle
  root.render(<Shop key={version} data={publicStore(c,'test')} preview/>)
}
void showShop()
channel?.addEventListener('message',e=>{if(e.data==='shop')void showShop()})
window.addEventListener('storage',e=>{if(e.key===topic+'-revision')void showShop()})
window.addEventListener('pageshow',e=>{if(e.persisted)void showShop()})
