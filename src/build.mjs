import {shareTools} from './share.mjs'
import {createBrief} from './brief.mjs'
import {briefFeed} from './brief-feed.mjs'
import {createPlanning,citySearch,publishedExamples,taskSearch} from './planning.mjs'
import {titles,summaries} from './search.mjs'
import {posts,createBlog} from './blog.mjs'
import {quoteTool,contact} from './quote-tool.mjs'
import {art,figure,worksheet} from './features.mjs'
import {readFileSync, writeFileSync} from 'node:fs'
import {topics, articles, descriptions} from './guides.mjs'

const base = process.env.SITE_URL || 'https://knxjd2025.github.io/yourcommercialroofingexperts/'
if(!base.endsWith('/') || !base.startsWith('https://')) throw Error('Use an HTTPS site URL ending in /')
const issues=JSON.parse(readFileSync('src/brief-issued.json','utf8'))
const briefConfig=JSON.parse(readFileSync('src/brief-settings.json','utf8'))
const socialCards=JSON.parse(readFileSync('src/social-cards.json','utf8'))
const activeBrief=issues.length>0
const briefIds=new Set(['the-roof-brief', ...issues.map(r=>r.slug)])
const site='Your Commercial Roofing Experts'
const write=(file,text)=>writeFileSync('public/'+file,text.replace(/[ \t]+$/gm,''))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const icon=name=>`<svg aria-hidden="true"><use href="icons.svg#${name}"/></svg>`
const link=(id,text)=>`<a href="${id}.html">${esc(text)}</a>`
const directory='<a href="https://localcommercialroofing.org/">Local Commercial Roofing ↗</a>'
// Set only after confirming each public URL belongs to this organization.
const verifiedPages = { LinkedIn: '', Facebook: 'https://www.facebook.com/profile.php?id=61597542220123' }
const pageFormats = {
  LinkedIn: /^https:\/\/www\.linkedin\.com\/company\/[a-z0-9][a-z0-9-]*\/?$/i,
  Facebook: /^https:\/\/www\.facebook\.com\/(?:profile\.php\?id=\d+|[a-z0-9][a-z0-9.]*\/?)$/i
}
const profiles = Object.entries(verifiedPages).filter(([,url]) => url !== '')
for (const [name,url] of profiles) {
  if (!pageFormats[name].test(url)) throw Error('Invalid public page URL for '+name)
}
const sameAs = profiles.map(([,url]) => url)
const socialLinks = profiles.map(([name,url]) =>
  `<a rel="me noreferrer" href="${esc(url)}">${name} ↗</a>`).join('')
const nav=`<header><div class="wrap bar">
<a class="brand" href="./"><img src="mark.svg" width="50" height="48" alt="">Your Commercial<br>Roofing Experts</a>
<nav id="nav">
<details><summary>Guides ${icon('chevron-down')}</summary><div class="dropdown" id="guides">
${link('guides','All guides')}${link('walkthroughs','Walkthroughs')}${activeBrief?link('the-roof-brief','The Roof Brief'):''}${link('roof-planner','Plan by city')}${link('maintenance-calendar','Four-week planner')}${topics.map(([id,name])=>link(id,name)).join('')}</div></details>
${link('blog','FAQ blog')}${link('compare-quotes','Compare quotes')}${link('find-a-contractor','Find a contractor')}
</nav>
<div class="tools"><a href="#search" aria-label="Search guides">${icon('search')}</a>
<a class="saved" href="#saved" aria-label="Saved guides">${icon('bookmark')}<span>Saved</span></a>
<button id="menu" aria-controls="nav" aria-label="Menu" aria-expanded="false">${icon('menu')}</button></div>
</div></header>`
const footer=`<footer><div class="wrap row"><strong>${site}</strong>${link('roof-planner','City planner')}${link('about','About & editorial policy')}${link('image-credits','Image credits')}${directory}<a href="https://theroofingmanual.com/">Homeowner guides ↗</a><a href="https://the-roofers-edge.com/">For roofers ↗</a>${socialLinks}</div></footer>
<dialog aria-labelledby="title"><button id="close" aria-label="Close">${icon('x')}</button><div id="body"></div></dialog>`
const help=`<section class="help"><div class="wrap row"><div><div class="label">Free contractor assistance</div><h2>Need a commercial roofer?</h2><p>Ask for a personal introduction or a second opinion. Allow up to 72 hours for a response. We earn nothing from referrals.</p></div><a class="btn primary" href="find-a-contractor.html">Get free help ${icon('arrow-right')}</a></div></section>`
const urls=new Set()
function exampleBlock(slug){
  const example=publishedExamples.get(slug)
  if(!example)return ''
  return `<section class="field-note owner-task" id="owner-example"><div class="label">In practice</div><h2>${esc(example.title)}</h2>${example.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</section>`
}
function page(id,title,description,content,type='WebPage',parent,datePublished){
  const url=id==='index'?base:base+id+'.html'
  if(urls.has(url)) throw Error('Duplicate page '+id)
  urls.add(url)
  if(type!=='Article' && publishedExamples.has(id)){
    const resource=`<div class="wrap prose">${exampleBlock(id)}</div>`
    if(type==='BlogPosting')content=content.replace('<section class="wrap next-post">',resource+'<section class="wrap next-post">')
    else content+=resource
  }
  if(id==='blog'&&activeBrief) content=content.replace('<div class="wrap jumps">','<div class="wrap jumps">'+link('the-roof-brief','The Roof Brief · Weekly articles and emails →'))
  const org={'@type':'Organization',name:site,url:base}
  if (sameAs.length) org.sameAs = sameAs
  const cover=base+(art[id]?.[0]||content.match(/<img src="((?:rain|quotes|roof|naip-422|naip-431|naip-432)\.webp)"/)?.[1]||'roof.webp')
  const card=socialCards[id]
  const preview=card?base+'share-'+id+'.jpg':cover
  const previewAlt=card?.alt||Object.values(art).find(([file])=>base+file===cover)?.[1]||site
  const searchTitle=titles[id]||(briefIds.has(id)&&title.length>65 ? issues.find(r=>r.slug===id).email.subject : title)
  description=summaries[id]||description
  const schema={'@context':'https://schema.org','@graph':[
    {'@type':type,name:title,headline:title,description,url,inLanguage:'en-US',publisher:org,...(type==='BlogPosting'?{datePublished,mainEntityOfPage:url}:{}),...(['Article','BlogPosting'].includes(type)?{author:org,image:cover}:{})},
    ...(id==='index'?[]:[{'@type':'BreadcrumbList',itemListElement:[['Home',base],...(parent?[[parent[1],base+parent[0]+'.html']]:[]),...(id==='index'?[]:[[title,url]])].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}])
  ]}
  write(id+'.html',`<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(searchTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:site_name" content="${esc(site)}">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="${['Article','BlogPosting'].includes(type)?'article':'website'}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${preview}">
<meta property="og:image:alt" content="${esc(previewAlt)}">
${card?'<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">':''}
<meta property="og:description" content="${esc(description)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${preview}">
<meta name="twitter:image:alt" content="${esc(previewAlt)}">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link rel="icon" href="mark.svg">
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="owners.css">${activeBrief&&briefIds.has(id)?'<link rel="stylesheet" href="brief.css">':''}${activeBrief&&['index','the-roof-brief','blog'].includes(id)?'<link rel="alternate" type="application/rss+xml" title="The Roof Brief" href="roof-brief.xml">':''}
<link rel="stylesheet" href="share.css">
<script defer src="app.js"></script><script defer src="share.js"></script>
</head>
<body><a class="skip" href="#main">Skip to content</a>${nav}
<main id="main">${content}${['find-a-contractor','compare-quotes'].includes(id)?'':help}${shareTools()}</main>${footer}
</body></html>\n`)
}
const cards=list=>`<div class="grid">${list.map(([id,t,title,walk])=>`<a class="item" href="${id}.html"><small>${esc(topics[t][1])} · ${walk?'Walkthrough':'Guide'}</small>${esc(title)}${icon('arrow-right')}</a>`).join('')}</div>`
const heading=(title,intro,category,illustration)=>`<div class="intro${illustration?' illustrated':''}"><div class="wrap"><div class="crumb"><a href="./">Home</a> / ${category?link(...category):esc(title)}</div><h1>${esc(title)}</h1><p>${esc(intro)}</p></div>${illustration?`<img src="${illustration}.webp" alt="">`:''}</div>`
const briefIndex=createBrief({page,heading,link,esc,issues,signup:briefConfig.signup,base})
if(activeBrief){
  write('brief.css',readFileSync('src/brief.css','utf8'))
  write('roof-brief.xml',briefFeed(issues.at(-1),base))
}
createBlog({page,heading,link,esc,articles,icon})
createPlanning({page,heading,link,esc,articles,posts,icon})
const compareTitle='Compare commercial roofing quotes'
const comparison='Compare two commercial roofing bids for free. Check prices, spot missing work and see what to ask before signing. No signup or referral fee.'
page('compare-quotes',compareTitle,comparison,heading(compareTitle,comparison,null,'quotes')+quoteTool+'<div class="wrap opinion-contact">'+contact(true)+'</div>')
const group=t=>articles.filter(a=>a[1]===t)
const section=(name,list)=>`<section class="wrap block"><h2>${name}</h2>${cards(list)}</section>`
const hero=readFileSync('src/hero.html','utf8').replace('<i data-icon="arrow-right"></i>',icon('arrow-right'))
page('index','Commercial roofing guides for property owners and managers','Free commercial roofing guides for U.S. owners and managers. Plan maintenance, compare roof systems and bids, and get help finding a commercial roofer.',hero+`
<div class="quick"><div class="wrap"><a href="commercial-roofers-near-me.html">${icon('search')} How to choose a roofer</a><a href="compare-quotes.html">${icon('calculator')} Compare two quotes</a><a href="blog.html">${icon('book-open')} ${posts.length} owner questions</a></div></div>
${activeBrief?`<section class="wrap block"><div class="label">The Roof Brief · Weekly articles</div><h2>${link(issues.at(-1).slug,issues.at(-1).title)}</h2>${link('the-roof-brief','Explore the newsletter →')}</section>`:''}<section class="wrap topics"><div class="row"><h2>Explore by topic</h2><a href="guides.html">View all guides ${icon('arrow-right')}</a></div>
<div id="topics">${topics.slice(0,6).map(([id,name,symbol])=>`<a class="tile" href="${id}.html">${icon(symbol)}${esc(name)}</a>`).join('')}</div></section>
<div class="library">${section('Start with a roofing decision',articles.slice(0,3))}</div>
<section class="wrap block photos"><div class="row"><h2>Roof planning from above</h2>${link('image-credits','Image credits')}</div>
<div class="grid">${['warehouse-roofs','office-roofs','portfolio'].map((id,i)=>`<a class="item" href="${id}.html"><img loading="lazy" src="${art[id][0].replace('naip','thumb')}" alt="${art[id][1]}" width="600" height="600"><small>USDA · Aerial photograph</small><strong>${['Warehouses and loading lanes','Office buildings and access','Multi-building portfolios'][i]} →</strong><span>${art[id][2]}</span></a>`).join('')}</div></section>
<section class="wrap block"><h2>Guides for your property</h2>${cards(group(6))}</section>
<section class="wrap planner-call"><div><div class="label">City roof planner</div><h2>When should you book an inspection?</h2><p>Look up your city’s wetter months, check local station data and prepare a service request for a commercial roofer.</p></div>
<div><a class="btn primary" href="roof-planner.html">Find my city ${icon('arrow-right')}</a>${link('maintenance-calendar','This week’s owner tasks →')}</div></section>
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
  'cool-roofs':['https://www.epa.gov/heatislands/using-cool-roofs-reduce-heat-islands','EPA guide to cool roofs and heat islands'],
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
 ${exampleBlock(slug)}
 ${slug==='compare-bids'?'<p><a href="compare-quotes.html">Compare two quotes and flag missing work →</a></p>'+worksheet:''}
 ${posts.some(p=>p.related.includes(slug))?`<div class="more"><h3>From the FAQ blog</h3>${posts.filter(p=>p.related.includes(slug)).slice(0,3).map(p=>link(p.id,p.title)).join('')}</div>`:''}
 ${ref?`<p>Further reading · <a href="${ref[0]}">${ref[1]} ↗</a></p>`:''}
 <p class="note">For general education. Have qualified professionals assess site conditions, verify local requirements and perform all rooftop work.</p>
 </article><aside><div class="label">Guide tools</div><button class="btn" id="save">Save guide</button><button class="btn" id="print">${icon('printer')}Print ${walk?'checklist':'guide'}</button>${link('roof-planner','Plan service by city →')}${slug==='verify-commercial-roofer'?link('roofing-rfp','Prepare a bid request →'):link('verify-commercial-roofer','Check a contractor’s credentials →')}${link('find-a-contractor','Find a contractor →')}</aside></div>
 <div class="library">${section('Related guides',related)}</div>`,'Article',topics[t])
}
const searchIndex=articles.map(([id,t,title,walk,parts,intro])=>({id,title,topic:topics[t][1],text:[intro,...parts.flat(),walk?'walkthrough checklist':''].join(' ')})).concat(citySearch,[{id:'roof-planner',title:'Commercial roof maintenance by city',topic:'City planner',text:'local roof service planning precipitation'},{id:'maintenance-calendar',title:'Four-week maintenance calendar',topic:'Planning',text:'owner weekly planner '+taskSearch}],posts.map(p=>({id:p.id,title:p.title,topic:'FAQ · '+p.category,text:p.summary+' '+p.sections.flat().join(' ')})),[{id:'compare-quotes',title:compareTitle,topic:'Free tool',text:comparison+' second opinion estimates contractor price comparison'},{id:'find-a-contractor',title:'Find a local commercial roofer',topic:'Free assistance',text:'commercial roofing contractors near me introduction second opinion request'}])
searchIndex.push(...briefIndex)
for(const entry of searchIndex){
  const example=publishedExamples.get(entry.id)
  if(example)entry.text+=' '+[example.title,...example.paragraphs].join(' ')
}
write('search-index.js','window.roofSearch = '+JSON.stringify(searchIndex)+';\n')
const contractorTitle='Find a commercial roofing contractor'
const contractorIntro='Need a commercial roofer near your building? We offer free introductions and help arranging a second opinion. We receive no commissions or referral fees.'
page('find-a-contractor',contractorTitle,contractorIntro,heading(contractorTitle,contractorIntro,null,'roof')+`
<div class="wrap options">${contact()}${contact(true)}</div>
<div class="wrap prose"><h2>Prefer to search yourself?</h2><p>Start with the building’s city or ZIP code. Use the ${link('roof-planner','local roof planner')} to check service timing and prepare questions for the first call.</p>
<p>Read ${link('commercial-roofers-near-me','how to find a qualified local roofer')}. For more resources, visit ${directory}. That sister site discloses compensation for qualified assessment introductions in its <a href="https://localcommercialroofing.org/about/">funding policy</a>. This site receives no referral payment. We never forward quote details to that service.</p>
<h2>How introductions work</h2>
<h3>What information will I need?</h3><p>Have your city, state, ZIP code, building type and a short description of the work ready. Wait to share access codes, tenant information or sensitive building records.</p>
<h3>How do you choose a contractor?</h3><p>We only introduce companies that serve the project area and meet applicable state requirements for the work. Requirements vary by location and scope. If we cannot verify a suitable match, we won’t make an introduction. You choose who to hire.</p>
<h3>Does an introduction guarantee the work?</h3><p>No. Review references, insurance, local requirements and warranty eligibility before you sign. Use our ${link('verify-commercial-roofer','contractor screening checklist')} and ${link('compare-bids','bid comparison walkthrough')}.</p>
<h3>Can I request emergency repairs?</h3><p>This service is for planned introductions. Allow up to 72 hours for a response. For an active leak, contact a local emergency roofer directly. If anyone is in danger, move to safety and call emergency services.</p></div>`)
page('about','About Your Commercial Roofing Experts','Our purpose, editorial approach and free contractor introduction policy for commercial property owners and facilities teams nationwide.',heading('About our guides','Our purpose is to help commercial property owners and managers across the United States make informed roofing decisions.')+`
<div class="wrap prose"><h2>Education for every kind of commercial property</h2><p>Our free guides cover everything from a single storefront to a national portfolio. We write for the person responsible for the building. Our checklists focus on records, questions, safety and project decisions. Leave roof access, testing, design and repairs to qualified professionals.</p>
<h2>How to use our guidance</h2><p>National guidance has limits. Check the rules adopted at the project address, the written warranty and the site-specific assessment. We link to relevant government resources where available. Budget examples are illustrative and prices depend on local bids.</p>
<h2>Free introductions</h2><p>We do not earn money from introductions. You can ${link('find-a-contractor','find a contractor')} independently or ask for a personal connection by email.</p>
<p>We use the same comparison rules for each proposal. Companies cannot pay for a ranking. If another roofer may bid on the work, ask about that interest before accepting their advice. For an evaluation separate from the sale, consider hiring an independent consultant who will not bid.</p>
<h2>Your privacy</h2><p>Quotes are processed in your browser. The comparison does not upload files. Selecting an email link opens a draft to info@kynexpro.com. If you send a request, we use the details to respond and ask before sharing them with a potential match. Omit sensitive tenant records and access codes.</p><p>Search runs in your browser. Saved guides stay in browser storage and checklist answers stay in this tab. Clear site data to remove them. Our hosting provider may log visits. External services have their own privacy policies.</p>${activeBrief?`<h3 id="newsletter-privacy">The Roof Brief</h3><p>When you sign up through Kynex Pro, we use your email address and a record of your consent to confirm your subscription and deliver one weekly email. Contractor requests are separate. We do not share the subscriber list with roofers. To leave, use the unsubscribe link in any issue. We keep an opt-out record so we can honor your choice.</p>`:''}</div>`,'AboutPage')
page('image-credits','Roof photography and illustration credits','Sources and reuse terms for our commercial roofing photography, drone scans and AI illustrations.',heading('Image credits','The drawings of the roof, rainy skyline and two quotes are AI illustrations. The aerial photos are real USDA imagery. Drone reconstructions combine photographs into a 3D view.')+`
<div class="wrap prose"><p>Homepage thumbnails use cropped views. The photographs below show the full frames. The <a href="https://github.com/Matt1Up/drone-building-scans-dataset">Drone Building Scans dataset</a> is by Matthew Guertin, 2026. No source endorses this site.</p>
${Object.keys(art).map(id=>`<h2>${link(id,articles.find(a=>a[0]===id)?.[2]||compareTitle)}</h2>${figure(id,"lazy")}`).join('')}</div>`)
write('sitemap.xml' ,'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Array.from(urls,url=>`<url><loc>${url}</loc></url>`).join('\n')+'\n</urlset>\n')
write('.nojekyll','')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
console.log(articles.length,'guides,',posts.length,'posts,',urls.size,'pages')
