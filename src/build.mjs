import {art,figure,worksheet} from './features.mjs'
import {readFileSync, writeFileSync} from 'node:fs'
import {topics, articles, descriptions} from './guides.mjs'

const base = process.env.SITE_URL || 'https://knxjd2025.github.io/yourcommercialroofingexperts/'
if(!base.endsWith('/') || !base.startsWith('https://')) throw Error('Use an HTTPS site URL ending in /')
const form = process.env.GHL_FORM_URL || ''
if(form && !/^https:\/\/api\.leadconnectorhq\.com\/widget\/form\/[a-zA-Z0-9_-]+$/.test(form)) throw Error('Expected a hosted HighLevel form URL')
const site='Your Commercial Roofing Experts'
const write=(file,text)=>writeFileSync('public/'+file,text)
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const icon=name=>`<svg aria-hidden="true"><use href="icons.svg#${name}"/></svg>`
const link=(id,text)=>`<a href="${id}.html">${esc(text)}</a>`
const directory='<a href="https://localcommercialroofing.org/">Search the contractor directory ↗</a>'
const nav=`<header><div class="wrap bar">
<a class="brand" href="./"><img src="mark.svg" width="50" height="48" alt="">Your Commercial<br>Roofing Experts</a>
<nav id="nav">
<details><summary>Guides ${icon('chevron-down')}</summary><div class="dropdown" id="guides">
${link('guides','All guides')}${topics.map(([id,name])=>link(id,name)).join('')}</div></details>
${link('walkthroughs','Walkthroughs')}${link('property-types','Property types')}${link('find-a-contractor','Find a contractor')}
</nav>
<div class="tools"><a href="#search" aria-label="Search guides">${icon('search')}</a>
<a class="saved" href="#saved" aria-label="Saved guides">${icon('bookmark')}<span>Saved</span></a>
<button id="menu" aria-controls="nav" aria-label="Menu" aria-expanded="false">${icon('menu')}</button></div>
</div></header>`
const footer=`<footer><div class="wrap row"><strong>${site}</strong>${link('about','About & editorial policy')}${link('image-credits','Image credits')}${directory}<a href="https://theroofingmanual.com/">Homeowner guides ↗</a><a href="https://the-roofers-edge.com/">For roofers ↗</a></div></footer>
<dialog aria-labelledby="title"><button id="close" aria-label="Close">${icon('x')}</button><div id="body"></div></dialog>`
const help=`<section class="help"><div class="wrap row"><div><div class="label">Free contractor assistance</div><h2>Need a commercial roofer?</h2><p>${form?'Browse the directory or request an introduction. Allow up to 72 hours.':'Search the directory and learn how we screen contractors.'} We earn nothing from referrals.</p></div><a class="btn primary" href="find-a-contractor.html">See both options ${icon('arrow-right')}</a></div></section>`
const urls=new Set()
function page(id,title,description,content,type='WebPage',parent){
  const url=id==='index'?base:base+id+'.html'
  if(urls.has(url)) throw Error('Duplicate page '+id)
  urls.add(url)
  const org={'@type':'Organization',name:site,url:base}
  const schema={'@context':'https://schema.org','@graph':[
    {'@type':type,name:title,headline:title,description,url,inLanguage:'en-US',publisher:org,...(type==='Article'?{author:org,image:base+(art[id]?.[0]||'roof.webp')}:{})},
    {'@type':'BreadcrumbList',itemListElement:[['Home',base],...(parent?[[parent[1],base+parent[0]+'.html']]:[]),...(id==='index'?[]:[[title,url]])].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}
  ]}
  write(id+'.html',`<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${site}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:type" content="${type==='Article'?'article':'website'}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base}${art[id]?.[0]||'roof.webp'}">
<meta property="og:description" content="${esc(description)}">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link rel="icon" href="mark.svg">
<link rel="stylesheet" href="style.css">
<script defer src="search-index.js"></script><script defer src="app.js"></script>
</head>
<body><a class="skip" href="#main">Skip to content</a>${nav}
<main id="main">${content}${id==='find-a-contractor'?'':help}</main>${footer}
</body></html>\n`)
}
const cards=list=>`<div class="grid">${list.map(([id,t,title,walk])=>`<a class="item" href="${id}.html"><small>${esc(topics[t][1])} · ${walk?'Walkthrough':'Guide'}</small>${esc(title)}${icon('arrow-right')}</a>`).join('')}</div>`
const heading=(title,intro,category)=>`<div class="intro"><div class="wrap"><div class="crumb"><a href="./">Home</a> / ${category?link(...category):link('guides','Guide library')}</div><h1>${esc(title)}</h1><p>${esc(intro)}</p></div></div>`
const group=t=>articles.filter(a=>a[1]===t)
const section=(name,list)=>`<section class="wrap block"><h2>${name}</h2>${cards(list)}</section>`
const hero=readFileSync('src/hero.html','utf8').replace('<i data-icon="arrow-right"></i>',icon('arrow-right'))
page('index','Commercial roofing guides for property owners and managers','Free commercial roofing guides for U.S. owners and managers. Plan maintenance, compare roof systems and bids, and get help finding a commercial roofer.',hero+`
<section class="wrap topics"><div class="row"><h2>Explore by topic</h2><a href="guides.html">View all guides ${icon('arrow-right')}</a></div>
<div id="topics">${topics.slice(0,6).map(([id,name,symbol])=>`<a class="tile" href="${id}.html">${icon(symbol)}${esc(name)}</a>`).join('')}</div></section>
<div class="library">${section('Start with a roofing decision',articles.slice(0,3))}</div>
<section class="wrap block photos"><div class="row"><h2>Roof planning from above</h2>${link('image-credits','Image credits')}</div>
<div class="grid">${['warehouse-roofs','office-roofs','portfolio'].map((id,i)=>`<a class="item" href="${id}.html"><img loading="lazy" src="${art[id][0].replace('naip','thumb')}" alt="${art[id][1]}"><small>USDA · Aerial photograph</small><strong>${['Warehouses and loading lanes','Office buildings and access','Multi-building portfolios'][i]} →</strong><span>${art[id][2]}</span></a>`).join('')}</div></section>
<section class="wrap block"><h2>Guides for your property</h2>${cards(group(6))}</section>
<div class="library"><div class="wrap"><div class="row"><h2>Plan for local weather</h2>${link('weather','All weather guides →')}</div>${cards(group(7).slice(0,3))}</div></div>`,'WebSite')
for(const [id,title,desc,list] of [
 ['guides','Commercial roofing guide library','Explore every guide by topic, property type or local weather risk. Each walkthrough includes a checklist you can print.',articles],
 ['walkthroughs','Commercial roofing walkthroughs','Follow a checklist for your next roofing decision. Print a copy for your team or check off steps in this tab.',articles.filter(a=>a[3])]
]){
 page(id,title,desc,heading(title,desc)+`<div class="wrap jumps">${topics.map(t=>link(...t)).join('')}</div>`+cardsWrap(list),'CollectionPage')
}
function cardsWrap(list){return '<div class="wrap block">'+cards(list)+'</div>'}
topics.forEach(([id,name],t)=>{
 const title=['Commercial roof systems','Commercial roof leaks and damage','Commercial roof maintenance','Commercial roof inspections','Roof costs and capital budgeting','Commercial roof warranties','Roofing guides by commercial property type','Commercial roofing and regional weather risks','Hiring a commercial roofing contractor'][t]
 page(id,title,descriptions[t],heading(title,descriptions[t])+cardsWrap(group(t)),'CollectionPage')
})
const references={
  'verify-commercial-roofer':['https://www.usa.gov/state-governments','Find your state government'],
  'roofing-rfp':['https://www.sba.gov/business-guide/launch-your-business/apply-licenses-permits','SBA guide to state and local licensing'],
  'cool-roofs':['https://www.energy.gov/energysaver/cool-roofs','U.S. Department of Energy guide to cool roofs'],
  'wind-and-hurricanes':['https://www.ready.gov/hurricanes','Ready.gov hurricane planning'],
  'snow-and-ice':['https://www.ready.gov/winter-weather','Ready.gov winter weather guidance'],
  'hail':['https://www.weather.gov/safety/thunderstorm','National Weather Service storm safety'],
  'inspection':['https://www.osha.gov/fall-protection','OSHA fall protection guidance']
}
for(const [slug,t,title,walk,parts,intro] of articles){
 const desc=intro||parts[0][1]
 const ref=references[slug]
 const related=[...group(t),...articles].filter((a,i,all)=>a[0]!==slug&&all.indexOf(a)===i).slice(0,3)
 page(slug,title,desc,heading(title,intro||(walk?'Use this checklist with your facilities team. Progress stays in this tab.':'A practical guide for commercial building owners and property managers.'),topics[t])+`
 <div class="wrap reading"><article data-slug="${slug}">
 ${art[slug]?figure(slug):""}
 ${parts.map(([name,text],i)=>`<section><h2>${walk?`<label><input type="checkbox" data-step="${i}"> ${i+1}. ${esc(name)}</label>`:esc(name)}</h2><p>${esc(text)}</p></section>`).join('')}
 ${slug==='compare-bids'?worksheet:''}
 ${ref?`<p>Further reading · <a href="${ref[0]}">${ref[1]} ↗</a></p>`:''}
 <p class="note">For general education. Have qualified professionals assess site conditions, verify local requirements and perform all rooftop work.</p>
 </article><aside><div class="label">Guide tools</div><button class="btn" id="save">Save guide</button><button class="btn" id="print">${icon('printer')}Print ${walk?'checklist':'guide'}</button>${slug==='verify-commercial-roofer'?link('roofing-rfp','Prepare a bid request →'):link('verify-commercial-roofer','Check a contractor’s credentials →')}${link('find-a-contractor','Find a contractor →')}</aside></div>
 <div class="library">${section('Related guides',related)}</div>`,'Article',topics[t])
}
write('search-index.js','const guides = '+JSON.stringify(articles.map(([id,t,title,walk,parts,intro])=>({id,title,topic:topics[t][1],text:[intro,...parts.flat(),walk?'walkthrough checklist':''].join(' ')})))+';\n')
const contractorTitle='Find a commercial roofing contractor'
const contractorIntro='Choose a personal introduction or search the directory yourself. Both options are free. We receive no commissions, referral payments or other profit from connecting you.'
page('find-a-contractor',contractorTitle,contractorIntro,heading(contractorTitle,contractorIntro)+`
<div class="wrap options">
<section><div class="label">Allow up to 72 hours</div><h2>Get a personal introduction</h2>
<p>Tell us where your commercial property is and what you need. We look for a contractor who serves your area and meets the applicable requirements in your state. When we find a match, we prefer to introduce you directly by email.</p>
${form?`<a class="btn primary" href="${form}">Request a free introduction ${icon('arrow-up-right')}</a><p class="note">Our request form opens on HighLevel. We use your details to respond and, with your permission, introduce you to a matching contractor.</p>`:'<p class="notice"><strong>Personal requests are temporarily unavailable.</strong> Please use the directory while we set up our inbox.</p>'}
</section>
<section><div class="label">Search now</div><h2>Choose your own roofer</h2><p>Visit Local Commercial Roofing to look for companies in your area. You decide whom to contact. Check the contractor’s credentials for your specific project before signing.</p>
${directory.replace('<a ','<a class="btn" ')}</section></div>
<div class="wrap prose"><h2>How introductions work</h2>
<h3>What information will I need?</h3><p>Have your city, state, ZIP code, building type and a short description of the work ready. Wait to share access codes, tenant information or sensitive building records.</p>
<h3>How do you choose a contractor?</h3><p>We only introduce companies that serve the project area and meet applicable state requirements for the work. Requirements vary by location and scope. If we cannot verify a suitable match, we won’t make an introduction. You choose who to hire.</p>
<h3>Does an introduction guarantee the work?</h3><p>No. Review references, insurance, local requirements and warranty eligibility before you sign. Use our ${link('verify-commercial-roofer','contractor screening checklist')} and ${link('compare-bids','bid comparison walkthrough')}.</p>
<h3>Can I request emergency repairs?</h3><p>This service is for planned introductions. Allow up to 72 hours for a response. For an active leak, contact a local emergency roofer directly. If anyone is in danger, move to safety and call emergency services.</p></div>`)
page('about','About Your Commercial Roofing Experts','Our purpose, editorial approach and free contractor introduction policy for commercial property owners and facilities teams nationwide.',heading('About our guides','Our purpose is to help commercial property owners and managers across the United States make informed roofing decisions.')+`
<div class="wrap prose"><h2>Education for every kind of commercial property</h2><p>Our free guides cover everything from a single storefront to a national portfolio. We write for the person responsible for the building. Our checklists focus on records, questions, safety and project decisions. Leave roof access, testing, design and repairs to qualified professionals.</p>
<h2>How to use our guidance</h2><p>National guidance has limits. Check the rules adopted at the project address, the written warranty and the site-specific assessment. We link to relevant government resources where available. Budget examples are illustrative and prices depend on local bids.</p>
<h2>Free introductions</h2><p>We do not earn money from introductions. You can ${link('find-a-contractor','find a contractor')} independently or ask for a personal connection when intake is open.</p>
<h2>Your privacy</h2><p>Search runs in your browser. Saved guides stay in browser storage and checklist answers stay in this tab. Clear site data to remove them. Our hosting provider may log visits. External services have their own privacy policies.</p></div>`,'AboutPage')
page('image-credits','Roof photography and illustration credits','Sources and reuse terms for our commercial roofing photography, drone scans and AI illustrations.',heading('Image credits','The homepage roof drawing and rainy skyline are AI illustrations. The aerial photos are real USDA imagery. Drone reconstructions combine photographs into a 3D view.')+`
<div class="wrap prose"><p>Homepage thumbnails use cropped views. The photographs below show the full frames. The <a href="https://github.com/Matt1Up/drone-building-scans-dataset">Drone Building Scans dataset</a> is by Matthew Guertin, 2026. No source endorses this site.</p>
${Object.keys(art).map(id=>`<h2>${link(id,articles.find(a=>a[0]===id)[2])}</h2>${figure(id)}`).join('')}</div>`)
write('sitemap.xml' ,'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Array.from(urls,url=>`<url><loc>${url}</loc></url>`).join('\n')+'\n</urlset>\n')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
console.log(articles.length,'guides,',urls.size,'pages')
