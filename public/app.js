const $ = selector => document.querySelector(selector)
const icon = name => `<svg aria-hidden="true"><use href="icons.svg#${name}"/></svg>`
const panel = $('#body')
const dialog = $('dialog')
const fallback = new Map()
function store(type,key,value){
  try {
    if(value===undefined) return window[type].getItem(key)
    window[type].setItem(key,value)
  } catch {
    if(value===undefined) return fallback.get(key)
    fallback.set(key,value)
  }
}
let saved = JSON.parse(store('localStorage','saved')||'[]')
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
    saved=saved.includes(slug)?saved.filter(id=>id!==slug):[...saved,slug]
    store('localStorage','saved',JSON.stringify(saved))
    update()
  }
  $('#print').onclick=()=>window.print()
  document.querySelectorAll('[data-step]').forEach(box=>{
    const key=slug+box.dataset.step
    box.checked=!!store('sessionStorage',key)
    box.onchange=()=>store('sessionStorage',key,box.checked?'1':'')
  })
}
function cards(list){
  return list.map(({id,title,topic})=>`<a class="item" href="${id}.html"><small>${topic}</small>${title}</a>`).join('')
}
function render(){
  const id=location.hash.slice(1)
  const legacy={all:'guides', ...Object.fromEntries(['walkthroughs','about','systems','leaks','maintenance','inspections','costs','warranties'].map(x=>[x,x]))}
  if(guides.some(a=>a.id===id)||Object.hasOwn(legacy,id)){
    location.replace((legacy[id]||id)+'.html')
    return
  }
  if(!['search','saved'].includes(id)){dialog.close();return}
  panel.innerHTML=`<h2 id="title">${id==='saved'?'Saved guides':'Search guides'}</h2>`
  if(id==='search'){
    panel.innerHTML+='<input type="search" autofocus aria-label="Search guides" placeholder="Try hail, warehouse or TPO"><div id="results" aria-live="polite"></div>'
    const input=$('#body input')
    input.oninput=()=>{
      const words=input.value.trim().toLowerCase().split(/\s+/)
      const matches=guides.filter(a=>words.every(w=>[a.title,a.topic,a.text].join(' ').toLowerCase().includes(w)))
      $('#results').innerHTML=cards(matches)||'<p>No guides found. Try another term.</p>'
    }
    input.oninput()
  }else{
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
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',nav.classList.toggle('open'))
document.addEventListener('click',e=>{
  document.querySelectorAll('details').forEach(d=>{if(!d.contains(e.target)||e.target.closest('a'))d.open=false})
  if(!e.target.closest('#menu,summary')){
    nav.classList.remove('open')
    $('#menu').setAttribute('aria-expanded','false')
  }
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
