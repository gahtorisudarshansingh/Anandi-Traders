import {build} from 'esbuild'
import {cp,mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'

const root='/Anandi-Traders/'
const hash=input=>createHash('sha256').update(input).digest('hex').slice(0,10)
const assets=text=>text.replace(/(["'(])\/(images\/|fonts\/|favicon\.svg|product\.svg)/g,'$1'+root+'$2')
await mkdir('docs/admin',{recursive:true})
await writeFile('docs/.nojekyll','')
for(const file of ['images','fonts','product.svg','favicon.svg'])await cp('public/'+file,'docs/'+file,{recursive:true})
for(const file of ['dmsans-license.txt','outfit-license.txt']){
  const license=await readFile('public/fonts/'+file,'utf8')
  await writeFile('docs/fonts/'+file,license.replace(/[ \t]+$/gm,''))
}
for(const file of ['medal-1.webp','medal-2.webp'])await cp('demo/'+file,'docs/images/'+file)
const css=assets((await Promise.all(['app/globals.css','app/panels.css','app/gallery.css','app/admin/admin.css','demo/demo.css'].map(p=>readFile(p,'utf8')))).join('\n'))
await writeFile('docs/style.css',css)
for(const admin of [false,true]){
  const name=admin?'owner':'shop'
  const out=await build({
    entryPoints:['demo/'+name+'.tsx'],platform:'browser',target:'es2020',format:'iife',
    jsx:'automatic',bundle:true,minify:true,treeShaking:true,write:false,
    define:{'process.env.NODE_ENV':'"production"'},
    plugins:[{name:'browser-only-demo',setup(b){
      b.onResolve({filter:/^\.\/checkout$/},()=>({path:resolve('demo/checkout.tsx')}))
      b.onResolve({filter:/^\.\/api$/},()=>({path:resolve('demo/api.ts')}))
      b.onLoad({filter:/\.tsx?$/},async({path})=>{
        if(!path.startsWith(resolve('app'))&&!path.startsWith(resolve('demo')))return
        let contents=assets(await readFile(path,'utf8'))
        if(path===resolve('app/art.tsx'))contents=contents.replace("copy?'#home':'/'","copy?'#home':'../'")
        if(path===resolve('app/model.ts'))contents=contents.replace(/^export const contact=.*$/m,"export const contact=()=>()=>''")
        return {contents,loader:path.endsWith('tsx')?'tsx':'ts'}
      })
    }}]
  })
  const bundle=out.outputFiles[0].text
  if(/\/api\/(manage|checkout)|checkout\.razorpay\.com|RAZORPAY_KEY_SECRET|STORE_OWNER_EMAIL|wa\.me|chatgpt\.site|Interactive demo · No orders/.test(bundle))
    throw Error('A production dependency reached the static build.')
  const script=name+'.js'
  await writeFile('docs/'+script,bundle)
  const title=admin?'Owner sign-in · Anandi Traders':'Anandi Traders | Stationery Hub in Haldwani'
  const head=admin?'':'<link rel="preload" as="image" href="'+root+'images/hero.webp">'
  const html=`<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="#fffbf3">
  <meta name="description" content="An independent demonstration of Anandi Traders’ stationery shop, with a sample catalogue and simulated checkout.">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'">
  <title>${title}</title>
  <link rel="icon" href="${root}favicon.svg">
  <link rel="preload" as="font" href="${root}fonts/outfit.woff2" type="font/woff2" crossorigin>
  ${head}
  <link rel="stylesheet" href="${root}style.css?v=${hash(css)}">
</head>
<body>
  <div id="root"><noscript>Enable JavaScript to view Anandi Traders.</noscript></div>
  <script defer src="${root}${script}?v=${hash(bundle)}"></script>
</body>
</html>
`
  await writeFile(admin?'docs/admin/index.html':'docs/index.html',html.replace(/[ \t]+$/gm,''))
  console.log(title,hash(bundle))
}
