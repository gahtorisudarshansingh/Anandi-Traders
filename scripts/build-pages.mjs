import {mkdir,writeFile} from 'node:fs/promises'

// GitHub hosts two fixed bookmarks. Keep all state, sign-in and checkout on the app origin.
const site = 'https://anandi-traders-haldwani.brainypetunia.chatgpt.site'
const routes = [
  ['docs', '/', 'Anandi Traders', 'Open the shop', './favicon.svg'],
  ['docs/admin', '/admin', 'Anandi Traders · Owner access', 'Open owner sign-in', '../favicon.svg'],
]
for(const [folder, path, title, label, icon] of routes){
  const url = site + path
  await mkdir(folder,{recursive:true})
  await writeFile(folder+'/index.html',`<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'">
  <title>${title}</title>
  <link rel="canonical" href="${url}">
  <link rel="icon" href="${icon}">
  <meta http-equiv="refresh" content="0; url=${url}">
  <style>
    body{background:#fffbf3;color:#231e1b;margin:0;display:grid;place-items:center;min-height:100svh;text-align:center;font:1rem system-ui}
    main{padding:2rem} h1{font-size:clamp(1.5rem,5vw,2.25rem);letter-spacing:-.04em}
    a{display:inline-block;border-radius:2rem;color:white;background:#231e1b;font-weight:650;padding:.9em 1.4em;text-decoration:none}
    a:focus-visible{outline:3px solid #ff571d;outline-offset:4px}
  </style>
</head>
<body>
  <main><img alt="" src="${icon}" width="54" height="54"><h1>${title}</h1>
  <a rel="noreferrer" href="${url}">${label}</a></main>
</body>
</html>
`)
}
await writeFile('docs/.nojekyll','')
