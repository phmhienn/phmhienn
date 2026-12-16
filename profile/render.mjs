import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import * as icons from 'simple-icons'
import subset from 'subset-font'
import config from './config.json' with { type: 'json' }
import { data, sample, shares, streaks, noise } from './data.mjs'

const path = name => new URL(name, import.meta.url)
await mkdir(path('cards/'), { recursive: true })
const font = await readFile(path('../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2'))
const photo = sharp(await readFile(path(config.photo.file))).rotate()
if (config.photo.crop) photo.extract(config.photo.crop)
const pixels = await photo.resize(40,40).removeAlpha().toColourspace('srgb').raw().toBuffer()
const alphabet = [
 '7e1111117e','7f49494936','3e41414122','7f4141221c','7f49494941','7f09090901',
 '3e41495172','7f0808087f','41417f4141','2040413f01','7f08142241','7f40404040',
 '7f020c027f','7f0408107f','3e4141413e','7f09090906','3e4151215e','7f09192946',
 '4649494931','01017f0101','3f4040403f','1f2040201f','7f2018207f','6314081463',
 '0304780403','6151494543'
]
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const repeat = (n,f) => Array.from({length:n},(_,i) => f(i)).join('')
const anim = (delay,kind='pop') => `class="${kind}" style="animation-delay:${Math.round(delay)}ms"`
const group = (content,delay,kind) => `<g ${anim(delay,kind)}>${content}</g>`
const rect = (x,y,w,h,c,r=3,a='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${a}/>`
const box = (x,y,s,c,d,k) => rect(x,y,s,s,c,Math.min(3,s/5),d==null?'':anim(d,k))
const themes = {
 light: ['#FBF3EC','#EAD3CC','#1E0B0C','#7A5E5A','#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10'],
 dark:  ['#140A0B','#2E1A1C','#FBF3EC','#A98F8B','#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E']
}
const lines = {
 Java:'M3 11h14v4q0 5-5 5H8q-5 0-5-5z M17 12h2a3 3 0 0 1 0 6h-2M7 8C3 5 11 5 8 2M12 8c-3-3 5-3 2-6',
 LinkedIn:'M3 9h3v12H3z M3 3h3v3H3z M10 9h3v2q8-6 8 3v7h-3v-7q-2-4-5 0v7h-3z',
 Email:'M2 4h20v16H2z M2 5l10 8L22 5',
 pin:'M12 22L5 12a8 8 0 1 1 14 0z M9 8h6v6H9z',
 arrow:'M5 19L19 5M5 5h14v14'
}
function logo(name,x,y,s,c) {
  const alias = {'Node.js':'nodedotjs','C++':'cplusplus',HTML:'html5',Tailwind:'tailwindcss'}
  const key = alias[name] || name.toLowerCase().replace(/[^a-z0-9]/g,'')
  const icon = icons['si'+key[0]?.toUpperCase()+key.slice(1)]
  const body = icon ? `<path fill="${c}" d="${icon.path}"/>` :
    `<path fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round" d="${lines[name] || 'M8 5L1 12l7 7M16 5l7 7-7 7M14 3l-4 18'}"/>`
  return `<g transform="translate(${x} ${y}) scale(${s/24})">${body}</g>`
}
const files = []
for (const [theme,[bg,border,ink,muted,empty,pale,mid,red,accent]] of Object.entries(themes)) {
  const dark = theme === 'dark'
  const scale = [empty,pale,mid,red,accent]
  let chars = ''
  function t(x,y,str,size=24,color=ink,anchor='start',width=Infinity) {
    chars += str
    const px = Math.min(size, Math.floor(width / (.61*String(str).length)))
    return `<text x="${x}" y="${y}" font-size="${px}" fill="${color}" text-anchor="${anchor}">${esc(str)}</text>`
  }
  const title = (label,live=false,w=1280) =>
    repeat(4,i=>box(36+i%2*15,31+Math.floor(i/2)*15,12,[red,mid,accent,pale][i],i*90))+
    t(82,55,label,29)+ (live && sample?t(w-34,53,'Sample data',18,muted,'end'):'')
  async function card(id,w,h,alt,body,href) {
    const encoded = (await subset(font,[...new Set(chars)].join(''),{targetFormat:'woff2'})).toString('base64')
    chars = ''
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>${esc(alt)}</title>
<style>
@font-face{font-family:JB;src:url(data:font/woff2;base64,${encoded}) format('woff2')}
text{font-family:JB,monospace;font-variant-ligatures:none}
@media (prefers-reduced-motion:no-preference){
[class]{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite backwards}
.flip{animation-name:flip}.drop{animation-name:drop}.shine{animation-name:shine}
.line{animation-name:line;transform-origin:top}.lit{animation-name:lit}
@keyframes pop{0%,84%,100%{opacity:0;transform:scale(.3)}3%,80%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,84%,100%{opacity:0;transform:scaleX(0)}5%,80%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%{opacity:0;transform:translateY(-45px)}3%,80%{opacity:1;transform:none}84%,100%{opacity:0}}
@keyframes line{0%,84%,100%{transform:scaleY(0)}3%,80%{transform:scaleY(1)}}
@keyframes shine{0%,84%,100%{opacity:0}4%,11%,19%,80%{opacity:1;fill:${accent}}15%{fill:${dark?'#FFCEC7':mid}}}
@keyframes lit{0%,76%,100%{opacity:0}2%,73%{opacity:1}}
}
</style>
${rect(1,1,w-2,h-2,bg,22,`stroke="${border}" stroke-width="2"`)}
${body}
</svg>`
    await writeFile(path(`cards/${id}-${theme}.svg`),svg)
    if (!dark) files.push({id,w,alt,href})
  }

  const shades = dark ? ['#460D10',pale,mid,red,accent,'#FF9289','#FFD1C7'] : ['#FFF9F3','#F9CCC3','#F08A80','#E85550',red,'#B90D13','#790A10']
  if (dark) shades.reverse()
  const portrait = repeat(1600,i=>{
    const [r,g,b] = pixels.subarray(i*3,i*3+3)
    const backdrop = Math.hypot(r-pixels[0],g-pixels[1],b-pixels[2]) < 85
    const level = Math.min(6,Math.floor((.3*r+.59*g+.11*b)/38))
    const x=i%40,y=Math.floor(i/40)
    return box(36+x*9,31+y*9,7.6,backdrop?empty:shades[6-level],(x+y)*17)
  })
  const name = config.name.toUpperCase()
  if (!/^[A-Z ]{1,8}$/.test(name)) throw Error('Use up to eight A-Z letters for the header')
  const cols = name.length*6-1, pitch = Math.min(28,Math.floor(810/cols))
  const grid = repeat(Math.floor(810/pitch)*7,i=>{
    const x=Math.floor(i/7),y=i%7
    const glyph=alphabet[name.charCodeAt(Math.floor(x/6))-65]
    const on = x%6<5 && (parseInt(glyph?.slice(x%6*2,x%6*2+2),16) & (1<<y))
    const xx=438+x*pitch, yy=150+(y-3.5)*pitch
    const base = noise(i)<.68?empty:noise(i+19)<.78?pale:mid
    return box(xx,yy,pitch-4,base)+ (on?box(xx,yy,pitch-4,accent,320+x*1300/cols+y*10,'shine'):'')
  })
  await card('header',1280,420,`${name} - ${config.role}, ${config.location}`,
    portrait+grid+group(t(438,307,config.role,30,ink,'start',804),920)+
    group(logo('pin',438,341,25,accent)+t(477,363,config.location,24,muted)+t(1240,363,'@'+config.username,24,accent,'end'),1160))

  const history = config.about.map(([msg,date],i)=>{
    const hash=createHash('sha1').update(msg).digest('hex').slice(0,7)
    const y=117+i*53,d=i*340
    return (i?rect(47,y-54,4,53,mid,0,anim(d-210,'line')):'')+
      group(box(40,y-9,18,i?mid:accent)+t(84,y+8,hash,23,accent)+
      (i?'':t(209,y+8,'(HEAD -> main)',22,accent))+
      t(i?209:417,y+8,msg,24,ink,'start',i?860:654)+t(1241,y+8,date,22,muted,'end'),d)
  }).join('')
  await card('about',1280,157+53*(config.about.length-1),config.about.map(a=>a.join(' - ')).join('. '),
    title('git log --graph')+history)
  await card('stack',1280,112+153*Math.ceil(config.stack.length/8),config.stack.join(', '),title('Tech stack')+
    config.stack.map((name,i)=>{
      const x=36+i%8*153,y=90+Math.floor(i/8)*153
      return group(rect(x,y,137,137,empty,12)+logo(name,x+42,y+23,53,accent)+
        t(x+68.5,y+112,name,20,ink,'middle',124),i*94,'flip')
    }).join(''))

  const stats = {Commits:data.commits, PRs:data.prs, Issues:data.issues, Stars:data.stars, Repos:data.repos}
  const label = sample?'Sample data. ':''
  const max = Math.max(1,...Object.values(stats))
  await card('stats',630,392,label+Object.entries(stats).map(a=>a.join(': ')).join(', '),
    title('GitHub stats',true,630)+Object.entries(stats).map(([name,n],i)=>{
      const x=83+i*116, height=Math.ceil(10*Math.log1p(n)/Math.log1p(max))
      return repeat(height,j=>repeat(4,k=>box(x-40+k*21,297-j*21,18,scale[1+Math.floor(j*4/height)],i*170+j*104+k*27,'drop')))+
        group(t(x,302-height*21,n,26,ink,'middle',104),i*170+height*104)+t(x,354,name,21,muted,'middle')
    }).join(''))

  const lang = shares(data.languages)
  const colors = [accent,red,mid,pale,muted,ink]
  const cells = lang.flatMap((row,i)=>Array(row.count).fill(colors[i]))
  await card('languages',630,392,label+(lang.map(r=>r.name+' '+r.count+'%').join(', ')||'No language data'),
    title('Languages',true,630)+repeat(100,i=>box(36+i%10*27,91+Math.floor(i/10)*27,23,cells[i]||empty,i*17))+
    (lang.length?lang.map(({name,count},i)=>{
      const y=231+(i-(lang.length-1)/2)*45
      return group(box(339,y-16,17,colors[i])+t(370,y,name,21,ink,'start',165)+t(594,y,count+'%',21,muted,'end'),i*200)
    }).join(''):t(339,230,'No language data',21,muted)))

  const {weeks,totalContributions} = data.calendar
  const days = weeks.flatMap(w=>w.contributionDays)
  const {current,longest} = streaks(days)
  const levels = ['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE']
  const step = Math.min(16,Math.floor(855/weeks.length))
  const chart = weeks.map(({contributionDays},i)=>contributionDays.map(day=>{
    const date = new Date(day.date), n = day.contributionCount
    const x=36+i*step,y=134+date.getUTCDay()*step
    const level = day.contributionLevel ? levels.indexOf(day.contributionLevel) : Math.ceil(n/2)
    const ix=longest.indexOf(day.date)
    return (date.getUTCDate()===1 && i<weeks.length-2?t(x,114,date.toLocaleString('en-US',{month:'short',timeZone:'UTC'}),17,muted):'')+
      box(x,y,step-3,scale[level],i*21+date.getUTCDay()*32)+
      (ix<0?'':rect(x,y,step-3,step-3,accent,2,anim(1300+ix*1500/longest.length,'lit')+` stroke="${ink}" stroke-width="1.6"`))
  }).join('')).join('')
  const range = arr => arr.length ? arr[0]+' / '+arr.at(-1) : 'No active days'
  const summary = [['Contributions',totalContributions,days.map(d=>d.date)],['Current streak',current.length,current],['Longest streak',longest.length,longest]]
  await card('streak',1280,318,label+summary.map(([key,n,arr])=>key+' '+n+' ('+range(arr)+')').join(', '),
    title('Contribution streaks',true,883)+chart+
    t(36,284,'Less',17,muted)+repeat(5,i=>box(91+i*20,270,15,scale[i],i*120))+t(202,284,'More',17,muted)+
    box(674,270,15,accent)+t(702,284,'Longest streak',18,muted)+rect(914,35,2,248,border)+
    summary.map(([key,n,arr],i)=>group(t(948,60+i*91,key,22)+t(1244,60+i*91,n,29,accent,'end')+
      t(948,91+i*91,range(arr),18,muted),i*480)).join(''))

  await card('projects',1280,88,'Selected projects',title('Selected projects')+
    repeat(18,i=>box(826+i*24,35,18,scale[Math.floor(noise(i)*5)],i*75)))
  for (const [i,p] of config.projects.entries()) {
    const rows=['']
    for (const word of p.description.split(' ')) {
      if ((rows.at(-1)+' '+word).length>41) rows.push(word)
      else rows[rows.length-1]=(rows.at(-1)+' '+word).trim()
    }
    let x=51+14*p.language.length+32
    const tags=p.tags.map((tag,j)=>{
      const w=tag.length*11+24
      const out=group(rect(x,195,w,36,empty,6)+t(x+w/2,219,tag,18,muted,'middle'),870+j*150)
      x+=w+10
      return out
    }).join('')
    await card('project-'+(i+1),630,262,[p.name,p.description,p.language,...p.tags].join(' - '),
      repeat(4,j=>box(34+j%2*15,36+Math.floor(j/2)*15,12,scale[1+(j+i)%4],j*100))+
      group(t(82,60,p.name,30,accent,'start',454)+logo('arrow',564,32,34,accent),200)+
      rows.map((s,j)=>group(t(35,108+30*j,s,22,ink,'start',555),400+j*150)).join('')+
      group(box(36,205,15,colors[i])+t(62,220,p.language,21),750)+tags,p.link)
  }
  for (const [i,[name,url]] of Object.entries(config.links).entries()) {
    const x=Math.round((300-56-name.length*15)/2)
    await card('link-'+(i+1),300,94,name,group(logo(name,x,28,38,accent),i*160,'flip')+
      group(t(x+55,56,name,25),260+i*160)+box(273,13,12,mid,640+i*160),url)
  }
  await card('footer',1280,106,'git push origin main - Everything up-to-date',
    t(35,61,'>',26,accent)+t(63,61,'git push origin main',24)+
    repeat(25,i=>box(389+i*20,44,16,scale[1+Math.floor(i*4/25)],i*71))+
    group(t(1242,61,'Everything up-to-date',24,accent,'end'),1900))
}

const rows = []
for (const {id,w,alt,href} of files) {
  const width=w===1280?100:w===630?49:23
  const src='profile/cards/'+id
  const pic=`<picture><source media="(prefers-color-scheme: dark)" srcset="${src}-dark.svg"><img src="${src}-light.svg" width="${width}%" alt="${esc(alt)}"></picture>`
  if (!rows.length || rows.at(-1).length===Math.floor(100/width) || rows.at(-1).width!==width) {
    const row=[]
    row.width=width
    rows.push(row)
  }
  rows.at(-1).push(href?`<a href="${esc(href)}">${pic}</a>`:pic)
}
await writeFile(path('../README.md'),rows.map(row=>`<p align="center">${row.join(' ')}</p>`).join('\n\n')+'\n')
console.log(`Rendered ${files.length*2} SVGs (${sample?'sample':'GitHub'} data)`)
