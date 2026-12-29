import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Logo} from '../app/art'
import Studio from '../app/admin/studio'
import {session} from './data'
import {demoDigest} from './gate'
import {LockKeyhole} from 'lucide-react'

if(location.hash==='#out'){
  sessionStorage.removeItem(session)
  history.replaceState(null,'',location.pathname)
}
window.addEventListener('pageshow',e=>{if(e.persisted&&!sessionStorage.getItem(session))location.reload()})

function Owner(){
  const [open,setOpen]=useState(sessionStorage.getItem(session)==='open')
  const [code,change]=useState(''),[error,fail]=useState('')
  async function submit(e:React.FormEvent){
    e.preventDefault()
    const value=code.replace(/[\s-]/g,'').toUpperCase()
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
    const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
    if(hex!==demoDigest){fail('Check the presentation code and try again.');return}
    sessionStorage.setItem(session,'open')
    change('')
    setOpen(true)
  }
  if(open)return <Studio signOut="#out" onExit={()=>{sessionStorage.removeItem(session);setOpen(false)}}/>
  return <main className="admin-gate paper"><div>
    <Logo/><h1>Owner sign-in</h1>
    <p>Manage the shop demo in this browser.</p>
    <form onSubmit={submit} autoComplete="off">
      <label>Presentation code<input required type="text" maxLength={32} autoComplete="off" spellCheck={false} autoCapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX" value={code} onChange={e=>{change(e.target.value);fail('')}}/></label>
      {error&&<p role="alert">{error}</p>}
      <button className="btn brand wide"><LockKeyhole size={18}/>Sign in</button>
    </form>
    <a href="../" className="text-link">Back to shop</a>
  </div></main>
}
createRoot(document.getElementById('root')!).render(<Owner/>)
