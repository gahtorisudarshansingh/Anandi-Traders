import { build } from 'esbuild'
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

// Root-relative URLs belong to the Worker. Use document-relative paths for a Pages project.
const assets = text => text.replace(/(["'(])\/(images\/|fonts\/|favicon\.svg|product\.svg)/g, '$1./$2')
await mkdir('docs', {recursive:true})
for(const name of ['images','fonts','product.svg','favicon.svg']) {
  await cp('public/'+name,'docs/'+name,{recursive:true})
}
await cp('demo/index.html','docs/index.html')
await writeFile('docs/.nojekyll','')
const css=await Promise.all(['app/globals.css','app/panels.css','app/gallery.css','demo/demo.css'].map(file=>readFile(file,'utf8')))
await writeFile('docs/style.css',assets(css.join('\n')))
const result=await build({
  entryPoints:['demo/entry.tsx'],outfile:'docs/demo.js',platform:'browser',target:'es2020',
  format:'iife',jsx:'automatic',bundle:true,minify:true,treeShaking:true,metafile:true,
  define:{'process.env.NODE_ENV':'"production"',IS_PROJECT_PREVIEW:'true'},
  plugins:[{
    name:'pages-isolation',
    setup(build){
      build.onResolve({filter:/^\.\/checkout$/},()=>({path:'demo',namespace:'no-checkout'}))
      build.onLoad({filter:/.*/,namespace:'no-checkout'},()=>({contents:'export function Checkout(){return null}'}))
      build.onLoad({filter:/\.tsx?$/},async ({path})=>{
        if(!path.startsWith(resolve('app')))return
        const contents=assets(await readFile(path,'utf8'))
          .replace(/^const IS_PROJECT_PREVIEW=typeof .*$/m,'')
          .replace(/^export const contact=.*$/m, "export const contact=()=>()=>''")
        return {contents,loader:path.endsWith('.tsx')?'tsx':'ts'}
      })
    }
  }]
})
const bundle=await readFile('docs/demo.js','utf8')
if(/\/api\/(manage|checkout)|checkout\.razorpay\.com|RAZORPAY_KEY_SECRET|STORE_OWNER_EMAIL|wa\.me|Continue on WhatsApp/.test(bundle))
  throw new Error('The server-only application entered the demo.')
if(!bundle.includes('./images/hero.webp')||!bundle.includes('Interactive demo'))
  throw new Error('The demo bundle is missing content.')
console.log('Pages demo built in docs with '+Object.keys(result.metafile.inputs).length+' bundled modules.')
