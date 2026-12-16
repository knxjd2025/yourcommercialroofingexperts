// The calculator never posts form data. Optional PDF processing stays in the browser.
const form=document.querySelector('#quote-form')
const panels=[...form.querySelectorAll('.proposal')]
const outcome=document.querySelector('#opinion')
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
const unit=cents=>money.format(cents/100)
const names={
  disposal:'removal and disposal',insulation:'insulation and cover board',drains:'drains and flashings',
  equipment:'HVAC and equipment work',permit:'permits and inspections',access:'access, lifts and protection',
  wet:'hidden damage and unit rates',warranty:'warranty terms and fees'
}
const get=(box,key)=>box.querySelector('[name="'+key+'"]')
const quoteData=box=>{
  const cents=key=>Math.round(Number(get(box,key).value)*100)
  const price=cents('price'),extras=cents('extras')
  return {
    price,extras,hasExtras:get(box,'extras').value!=='',total:price+extras,area:Number(get(box,'area').value),
    ...Object.fromEntries([...box.querySelectorAll('select')].map(field=>[field.name,field.value]))
  }
}

function compare(a,b){
  const reasons=[]
  const priced=document.querySelector('#priced').checked
  const ask=(name,x,y,question)=>{
    if(!x || !y || x!==y) reasons.push(name+' · A — '+(x||'unclear')+', B — '+(y||'unclear')+'. '+question)
  }
  ask('Work',a.work,b.work,'Request prices for the same intervention before deciding.')
  ask('System',a.system,b.system,'Check membrane, thickness, insulation and attachment specifications.')
  ask('Roof area (sq ft)',a.area,b.area,'Have both bidders mark the covered sections on one plan.')
  if([a,b].some(q=>q.system==='Other / mixed'||q.work==='Other')) reasons.push('Ask for matching written specifications for any custom work or mixed system.')
  for(const [key,name] of Object.entries(names)){
    const x=a[key], y=b[key]
    const covered=v=>v==='Included'||(priced&&v==='Extra')
    if(covered(x)&&covered(y))continue
    if(!x||!y||x!==y||x==='Extra'||x==='Excluded / unpriced'){
      reasons.push('Confirm '+name+' (A — '+(x||'unclear')+', B — '+(y||'unclear')+'). '+(
        x==='Extra'||y==='Extra'?'Get an itemized price and check whether your extras cover it.':'Ask for written confirmation of the same requirements.'))
    }
  }
  if(!document.querySelector('#match').checked) reasons.push('Confirm the same roof sections, quantities, specifications and warranty terms in writing.')
  if(!priced) reasons.push('Check for required items without firm prices. A blank field is not a promise of zero cost.')
  for(const [i,q] of [a,b].entries()){
    if(Object.keys(names).some(key=>q[key]==='Extra') && !q.extras) reasons.push('Quote '+(i?'B':'A')+' lists extra work without an amount. Request an updated total.')
  }
  const gap=Math.abs(a.total-b.total)
  const lower=a.total<b.total?'A':'B'
  const rate=gap/Math.min(a.total,b.total)*100
  const percent=rate<0.1?'less than 0.1%':rate.toFixed(1)+'%'
  const diff=gap?'Quote '+lower+' is lower by '+unit(gap)+' on the amounts entered. The higher subtotal is '+percent+' above the lower one.':'Both known subtotals are equal.'
  const swing=(a.price-b.price)*(a.total-b.total)<0?' Adding the extras reverses which bid costs less.':''
  let title='The entered costs are tied'
  if(reasons.length) title='Clarify the scope before choosing'
  else if(gap) title='Quote '+lower+' has the price advantage on these terms'
  let advice='Check references, insurance, exclusions and schedule before signing. Price alone cannot establish workmanship.'
  if(reasons.length) advice='We would hold off on naming a better value. '+(a.work && b.work && a.work!==b.work ? 'These proposals buy different work. Ask each roofer to price the same option before comparing the gap. ' : gap?'An extra '+unit(gap)+' on the lower side alone would erase the gap. ':'')+'Use the questions below to ask for revised quotes.'
  return {title,summary:diff+swing,advice,reasons}
}
const clearResult=()=>{outcome.hidden=true;outcome.replaceChildren()}
function clearConfirmations(){
  document.querySelector('#match').checked=false
  document.querySelector('#priced').checked=false
  clearResult()
}
form.addEventListener('input',event=>{
  const box=event.target.closest('.proposal')
  if(box && event.target.type!=='file'){
    box.version=null
    if(event.target.matches('textarea')){
      box.querySelector('[type=file]').value=''
      for(const field of box.querySelectorAll('[data-suggested]')){
        field.value=''
        delete field.dataset.suggested
      }
      box.querySelector('.import-note').textContent='Use “Find price and area” to check the new text. Review any existing entries.'
    }
    if(event.target.matches('select, textarea, [name=area], [name=extras]'))clearConfirmations()
    delete event.target.dataset.suggested
  }
  clearResult()
})
form.addEventListener('submit',event=>{
  event.preventDefault()
  const quotes=panels.map(quoteData)
  const {title,summary,advice,reasons}=compare(...quotes)
  // Use textContent for all proposal-derived text.
  outcome.innerHTML=`<div class="label">Your comparison</div><h2></h2><div class="totals"></div>
    <p class="gap"></p><p class="advice"></p><div class="issues"></div>
    <div class="actions"><button class="btn" id="print-results">Print comparison</button>
    <a class="btn primary" href="#second-opinion">Get a second opinion ↓</a></div>`
  outcome.querySelector('h2').textContent=title
  outcome.querySelector('.gap').textContent=summary
  outcome.querySelector('.advice').textContent=advice
  quotes.forEach((q,i)=>{
    const box=document.createElement('div')
    const amount=document.createElement('strong')
    amount.textContent=unit(q.total)
    box.append('Quote '+(i?'B':'A')+' · known subtotal',amount,unit(q.price)+(q.hasExtras?' + '+unit(q.extras)+' in entered extras':' · no extras entered'))
    if(q.area&&['Tear-off and replacement','Coating','Recover'].includes(q.work))box.append(document.createElement('br'),unit(q.total/q.area)+' per sq ft')
    outcome.querySelector('.totals').append(box)
  })
  if(reasons.length){
    const issues=outcome.querySelector('.issues')
    issues.innerHTML='<h3>Questions for your bidders</h3><ul></ul>'
    for(const reason of reasons){
      const item=document.createElement('li')
      item.textContent=reason
      issues.querySelector('ul').append(item)
    }
  }
  outcome.querySelector('button').onclick=()=>window.print()
  outcome.hidden=false
  outcome.focus({preventScroll:true})
  outcome.scrollIntoView()
})

function findTerms(box){
  const text=box.querySelector('textarea').value
  const price=/\b(?:grand total|contract (?:sum|amount|price)|total(?:\s+(?:bid|price|cost|amount))?)\s*[:=-]?\s*(?:USD\s*)?\$\s*([\d,]+(?:\.\d{1,2})?)\b/gi
  const area=/\b([\d,]+(?:\.\d+)?)\s*(?:sq\.?\s*(?:ft\.?|feet)|sf|square feet)\b/gi
  const messages=[]
  for(const [key,re] of [['price',price],['area',area]]){
    const values=new Set()
    for(const m of text.matchAll(re)){
      const after=text.slice(m.index+m[0].length,m.index+m[0].length+32)
      const before=text.slice(Math.max(0,m.index-24),m.index)
      if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(m[1]))continue
      if(key==='price' && (/^\s*(\/|per\b|each\b|x\s*\d|\.\d)/i.test(after)||/unit\s*$/i.test(before)))continue
      if(key==='price' && (/\b(allowances?|deposits?|discounts?|tax|deductions?)\s*$/i.test(before) ||
         /^\s*[-–—:()]?\s*(?:repair\s+)?(allowances?|deposits?|discounts?|tax|deductions?)\b/i.test(after)))continue
      if(key==='area' && /allowance|extra|additional|per |repair limit/i.test(before+after))continue
      const number=Number(m[1].replaceAll(',',''))
      if(number>0)values.add(number)
    }
    const field=get(box,key)
    if(values.size===1 && !field.value){
      field.value=String([...values][0])
      field.dataset.suggested="true"
      messages.push('Suggested '+key+' added.')
    }else if(field.value) messages.push('Kept existing '+key+'.')
    else messages.push('Enter '+key+' manually.')
  }
  box.querySelector('.import-note').textContent=messages.join(' ')+' Check the original and complete the scope below.'
  clearResult()
}
async function readPDF(file){
  const pdf=await import('./vendor/pdf.min.mjs')
  pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href
  const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,disableFontFace:true,useSystemFonts:false})
  try {
    const doc=await task.promise
    if(doc.numPages>40)throw Error('Too many pages')
    let text=''
    for(let n=1;n<=doc.numPages;n++){
      const data=await (await doc.getPage(n)).getTextContent()
      text+=data.items.map(item=>item.str+(item.hasEOL?'\n':' ')).join('')+'\n'
      if(text.length>250000)throw Error('Long document')
    }
    return text
  }finally{await task.destroy()}
}
for(const box of panels){
  box.querySelector('.extract').onclick=()=>findTerms(box)
  const fileBox=box.querySelector('[type=file]')
  fileBox.onchange=async()=>{
    const file=fileBox.files[0]
    if(!file)return
    const note=box.querySelector('.import-note')
    const text=box.querySelector('textarea')
    const version=box.version=Symbol()
    clearConfirmations()
    box.removeAttribute('aria-busy')
    form.querySelector('[type=submit]').disabled=!!form.querySelector('[aria-busy=true]')
    if(file.size>12*1024*1024||!(/\.(pdf|txt)$/i.test(file.name))){
      fileBox.value=''
      note.textContent='Choose a PDF or TXT file under 12 MB or enter the details manually.'
      return
    }
    note.textContent='Reading on your device…'
    box.setAttribute('aria-busy','true')
    form.querySelector('[type=submit]').disabled=true
    try{
      const value=/\.pdf$/i.test(file.name)?await readPDF(file):await file.text()
      if(box.version!==version)return
      if(!value.trim()||value.length>250000)throw Error('No usable text')
      box.querySelectorAll('[name]').forEach(field=>field.value='')
      text.value=value
      findTerms(box)
    }catch{
      if(box.version===version){
        fileBox.value=''
        note.textContent='Unable to read this document. Previous entries are unchanged. Use a text PDF up to 40 pages, paste text or enter the figures manually.'
      }
    }finally{
      if(!box.version || box.version===version)box.removeAttribute('aria-busy')
      form.querySelector('[type=submit]').disabled=!!form.querySelector('[aria-busy=true]')
    }
  }
}
form.addEventListener('reset',()=>{
  clearResult()
  form.querySelector('[type=submit]').disabled=false
  for(const box of panels){
    box.removeAttribute('aria-busy')
    box.version=null
    box.querySelectorAll('[data-suggested]').forEach(field=>delete field.dataset.suggested)
    box.querySelector('.import-note').textContent='PDF or TXT up to 12 MB and 40 PDF pages. Enter scanned quotes by hand.'
  }
})
document.querySelector('#example').onclick=()=>{
  if(panels.some(box=>[...box.querySelectorAll('input,select,textarea')].some(el=>el.value))&&!confirm('Replace your entries with the example?'))return
  form.reset()
  panels.forEach((box,i)=>{
    get(box,'price').value=i?125000:120000
    get(box,'area').value=15000
    get(box,'extras').value=i?0:7500
    get(box,'work').value='Tear-off and replacement'
    get(box,'system').value='TPO'
    Object.keys(names).forEach(k=>get(box,k).value='Included')
  })
  get(panels[0],'equipment').value='Extra'
  form.requestSubmit()
}

form.querySelector('[type=submit]').disabled=false
document.querySelector('#example').disabled=false
