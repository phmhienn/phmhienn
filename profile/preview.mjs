import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

async function preview() {
  const md = await readFile(new URL('../README.md',import.meta.url),'utf8')
  const views = ['light','dark'].map(theme => {
    const cards = md.replace(/<source [^>]+>/g,'').replaceAll('-light.svg','-'+theme+'.svg')
    return `<section id="${theme}"><main>${cards}</main></section>`
  })
  return `<!doctype html><html lang="en"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Profile preview</title><style>
    body{margin:0;font:16px system-ui;background:#0d1117}
    nav{background:#25292e;text-align:center;padding:12px;position:sticky;top:0}
    nav a{color:white;margin:0 20px}section{padding:24px 12px;scroll-margin-top:44px}
    #light{background:white}main{max-width:830px;margin:auto}
    p{margin:0 0 16px}img{vertical-align:middle}a{text-decoration:none}
  </style><nav><a href="#light">Light</a><a href="#dark">Dark</a></nav>${views.join('')}</html>`
}
createServer(async (req,res)=>{
  try {
    const url=req.url.split('?')[0]
    res.setHeader('Cache-Control','no-store')
    if (url==='/') {
      res.setHeader('Content-Type','text/html; charset=utf-8')
      return res.end(await preview())
    }
    if (/^\/profile\/cards\/[a-z0-9-]+\.svg$/.test(url)) {
      const svg=await readFile(new URL('..'+url,import.meta.url))
      res.setHeader('Content-Type','image/svg+xml')
      return res.end(svg)
    }
    res.writeHead(404).end()
  } catch { res.writeHead(500).end() }
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
