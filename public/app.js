const $ = selector => document.querySelector(selector)
const icon = name => `<svg aria-hidden="true"><use href="icons.svg#${name}"/></svg>`
const panel = $('#body')
const dialog = $('dialog')
const fallback = new Map()
// GitHub Pages shares one storage origin across projects. Only write to our keys.
const storagePrefix = 'yourcommercialroofingexperts:'
function store(type,key,value){
  const scoped=storagePrefix+key
  if(value===undefined && fallback.has(scoped))return fallback.get(scoped)
  try {
    if(value===undefined) return window[type].getItem(scoped) ?? window[type].getItem(key)
    window[type].setItem(scoped,value)
    fallback.delete(scoped)
  } catch {
    if(value!==undefined) fallback.set(scoped,value)
  }
}
function savedGuides(){
  try {
    const ids=JSON.parse(store('localStorage','saved'))
    return Array.isArray(ids)?ids.filter(id=>typeof id==='string'&&/^[a-z0-9-]+$/.test(id)):[]
  } catch {
    return []
  }
}
let saved = savedGuides()
const slug = $('article')?.dataset.slug
if(slug){
  const save = $('#save')
  const label = save.textContent
  function update(){
    const active=saved.includes(slug)
    save.innerHTML=icon(active?'check':'bookmark')+(active?'Saved':label)
    save.setAttribute('aria-pressed',active)
  }
  update()
  save.onclick=()=>{
    saved=savedGuides()
    saved=saved.includes(slug)?saved.filter(id=>id!==slug):[...saved,slug]
    store('localStorage','saved',JSON.stringify(saved))
    update()
  }
  $('#print').onclick=()=>window.print()
  document.querySelectorAll('[data-step]').forEach(box=>{
    const key=slug+box.dataset.step
    box.checked=store('sessionStorage',key)==='1'
    box.onchange=()=>store('sessionStorage',key,box.checked?'1':'')
  })
}
function cards(list){
  return list.map(({id,title,topic,anchor})=>`<a class="item" href="${id}.html${anchor?'#'+anchor:''}"><small>${topic}</small>${title}</a>`).join('')
}
function normalizeQuery(value){
  return value.toLowerCase().replace(/[.’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
}
function makeSearch(guides){
  const entries=guides.map(item=>({item,text:normalizeQuery([item.title,item.topic,item.text].join(' '))}))
  const cities=guides.flatMap(({id,topic,cities=[]})=>cities.map(({label,state,anchor})=>{
    const [name,code]=label.split(', ')
    return {
      item:{id,topic,anchor,title:label+' · Plan a roof inspection'},
      name:normalizeQuery(name),states:[code.toLowerCase(),normalizeQuery(state)]
    }
  }))
  return value=>{
    const query=' '+normalizeQuery(value)+' '
    // Match whole place names. A state after the city resolves names like Portland.
    const places=cities.filter(city=>query.includes(' '+city.name+' '))
    const specific=places.filter(city=>city.states.some(st=>query.includes(' '+city.name+' '+st+' ')))
    // Prefer the complete place in "North Las Vegas, NV" over "Las Vegas, NV".
    const candidates=specific.length?specific:places
    const results=candidates.filter(place=>!candidates.some(other=>
      other.name!==place.name && (' '+other.name+' ').includes(' '+place.name+' ')
    ))
    const words=query.trim().split(' ')
    const matches=entries.filter(({text})=>words.every(w=>text.includes(w)))
    return [...results,...matches].map(result=>result.item)
  }
}
let searchReady
function loadIndex(){
  if(!searchReady){
    searchReady=new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='search-index.js'
      script.onload=()=>resolve(window.roofSearch)
      script.onerror=()=>{ searchReady=null; reject(new Error('Search unavailable')) }
      document.head.append(script)
    })
  }
  return searchReady
}
let navigation=0
async function render(){
  const token=++navigation
  const id=location.hash.slice(1)
  const legacy={all:'guides', ...Object.fromEntries(['walkthroughs','about','systems','leaks','maintenance','inspections','costs','warranties'].map(x=>[x,x]))}
  const oldLink=location.pathname.endsWith('/')||location.pathname.endsWith('index.html')
  const known=Object.hasOwn(legacy,id)
  if(!['search','saved'].includes(id)&&(!oldLink||!id||id==='main')){dialog.close();return}
  let guides
  try{
    guides=await loadIndex()
  }catch{
    if(token!==navigation)return
    panel.innerHTML='<h2 id="title">Search unavailable</h2><a href="guides.html">Browse guides</a>'
    if(!dialog.open)dialog.showModal()
    return
  }
  if(token!==navigation)return
  if(known||guides.some(a=>a.id===id)){
    location.replace((legacy[id]||id)+'.html')
    return
  }
  if(!['search','saved'].includes(id)){dialog.close();return}
  panel.innerHTML=`<h2 id="title">${id==='saved'?'Saved guides':'Search guides'}</h2>`
  if(id==='search'){
    panel.innerHTML+='<input type="search" autofocus aria-label="Search guides" placeholder="Try a city, hail, warehouse or TPO"><span class="visually-hidden" role="status"></span><div id="results"></div>'
    const input=$('#body input')
    const search=makeSearch(guides)
    input.oninput=()=>{
      const matches=search(input.value)
      panel.querySelector('[role=status]').textContent=matches.length+' '+(matches.length===1?'result':'results')
      $('#results').innerHTML=cards(matches)||'<p>No guides found. Try another term.</p>'
    }
    input.oninput()
  }else{
    saved=savedGuides()
    panel.innerHTML+=cards(guides.filter(a=>saved.includes(a.id)))||'<p>Choose “Save guide” or “Save article” to keep it in this browser.</p><a class="btn" href="guides.html">Browse guides</a>'
  }
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  const focusTarget=panel.querySelector('input')||$('#close')
  focusTarget.focus()
}
function closePanel(){
  history.replaceState(null,'',location.pathname+location.search)
  dialog.close()
}
$('#close').onclick=closePanel
dialog.oncancel=closePanel
dialog.onclick=e=>{if(e.target===dialog)closePanel()}
const nav=$('nav')
const menu=$('#menu')
const guideMenu=nav.querySelector('details')
const firstItem=guideMenu.querySelector('summary')
function closeNavigation(){
  guideMenu.open=false
  nav.classList.remove('open')
  menu.setAttribute('aria-expanded','false')
}
menu.onclick=()=>{
  if(nav.classList.contains('open'))return closeNavigation()
  nav.classList.add('open')
  menu.setAttribute('aria-expanded','true')
  firstItem.focus()
}
nav.addEventListener('keydown',event=>{
  if(event.key==='Escape' && guideMenu.open){
    guideMenu.open=false
    firstItem.focus()
  }else if(event.key==='Escape' && nav.classList.contains('open')){
    closeNavigation()
    menu.focus()
  }
})
document.addEventListener('focusin',event=>{
  if(!guideMenu.contains(event.target))guideMenu.open=false
  if(!nav.contains(event.target)&&event.target!==menu)closeNavigation()
})
matchMedia('(max-width:1150px)').addEventListener('change',closeNavigation)
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu,nav summary'))closeNavigation()
})
window.onhashchange=render
render()
const sheet=$('.worksheet')
if(sheet){
  const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
  function calculate(){
    sheet.querySelectorAll('fieldset').forEach(bid=>{
      const [area,base,unit,extra]=[$('#area'),...bid.querySelectorAll('input')].map(i=>i.valueAsNumber)
      const total=base+area*unit+extra
      bid.querySelector('output').value=Number.isFinite(total)&&Math.min(base,area,unit,extra)>=0?usd.format(total):'Incomplete'
    })
  }
  sheet.oninput=calculate
  calculate()
}
