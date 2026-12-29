import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from '../chatgpt-auth'
import {isOwner} from '@/lib/owner'
import {Logo} from '../art'
import Studio from './studio'
import './admin.css'

export const dynamic='force-dynamic'
export const metadata={title:'Owner sign-in · Anandi Traders',robots:{index:false,follow:false}}
export default async function Admin(){
  const user=await getChatGPTUser()
  if(!user||!await isOwner())return <main className="admin-gate paper"><div><Logo/><h1>Owner access</h1><p>{user?'This account doesn’t have permission to manage the store.':'Use the site owner’s ChatGPT account to manage this store.'}</p>
    <a className="btn dark" href={user?chatGPTSignOutPath('/admin'):chatGPTSignInPath('/admin')} target="_top">{user?'Switch account':'Sign in with ChatGPT'}</a><a className="text-link" href="/">Back to shop</a></div></main>
  return <Studio signOut={chatGPTSignOutPath('/admin')}/>
}
