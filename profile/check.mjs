import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import sharp from 'sharp'
import { shares, streaks } from './data.mjs'

const folder = new URL('cards/', import.meta.url)
const readme = await readFile(new URL('../README.md', import.meta.url),'utf8')
const names = (await readdir(folder)).filter(name=>name.endsWith('.svg'))
assert.equal(names.length,32)
assert.equal(readme.match(/alt="[^"]+"/g)?.length,16)
assert.equal(readme.match(/<a href=/g)?.length,8)
for (const name of names) {
  const svg = await readFile(new URL(name,folder),'utf8')
  assert(readme.includes('profile/cards/'+name))
  assert.match(svg,/@font-face.*base64,/)
  assert.match(svg,/prefers-reduced-motion:no-preference/)
  assert.doesNotMatch(svg.replace(/base64,[A-Za-z0-9+/=]+/g,""),/<script|<animate|href=|NaN|undefined|url\(https?:/)
  await sharp(Buffer.from(svg)).png().toBuffer()
}
assert.equal(shares({a:1,b:1,c:1}).reduce((s,r)=>s+r.count,0),100)
assert.deepEqual(shares({}),[])
assert.deepEqual(streaks([1,2,0,3].map((contributionCount,date)=>({contributionCount,date}))),
  {longest:[0,1], current:[3]})
console.log('All 32 cards parsed and rasterized. README and data checks passed.')
