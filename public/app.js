const topics = [
  ['systems','Roof systems','layers'],
  ['leaks','Leaks & damage','cloud-rain'],
  ['maintenance','Maintenance','wrench'],
  ['inspections','Inspections','clipboard-check'],
  ['costs','Costs & budgeting','calculator'],
  ['warranties','Warranties','shield-check']
]
// Walkthroughs use checkboxes. Guides use section headings.
const articles = [
  ['active-leak',1,'What to do when your commercial roof leaks',true,[
    ['Protect occupants','Keep people away from wet floors, sagging ceilings and electrical equipment. If there is a risk of collapse or electrical danger, evacuate the area and call emergency services.'],
    ['Record the first signs','From a safe, dry location, photograph the affected area. Record the room, nearest column, time, wind direction and rainfall. Water can travel along the roof deck before it drips.'],
    ['Notify the right people','Call building management and a qualified commercial roofer. Check warranty and insurance notice requirements promptly. Keep staff off the roof and leave containment and repairs to trained responders.'],
    ['Track the outcome','Ask for photos of the entry point and repair, plus a plan for wet insulation and interior drying. Recheck the room after the next rain and document any recurrence.']
  ]],
  ['repair-or-replace',2,'Should you repair or replace your roof?',false,[
    ['Map the history','Mark past leaks and repair dates on a floor plan. Three calls at the same curb suggest a recurring detail to investigate. Leaks across multiple sections warrant a broader assessment.'],
    ['Find out what is wet','Ask a qualified roof consultant to assess the membrane, flashings, drainage, insulation and deck. Ask how they verified suspected moisture and where further testing is needed.'],
    ['Compare options on one timeline','A localized defect with dry surrounding material may suit a repair. Widespread wet insulation or deck damage can make replacement more practical. Request the expected service life, maintenance cost and disruption for each option over the same period.']
  ]],
  ['compare-bids',4,'How to compare commercial roofing bids',true,[
    ['Normalize the scope','Put each proposal in a column. Record roof area, tear-off layers, disposal, insulation R-value, membrane thickness and attachment method. Ask each bidder to price the same specification.'],
    ['Price uncertain quantities','Request a unit rate for wet insulation and deck replacement. Multiply each rate by the same assumed quantity. For example, 500 square feet at $6 per square foot adds $3,000 before any applicable markup.'],
    ['Identify exclusions','Ask who pays for permits, crane time, HVAC disconnects, drain work and interior protection. Flag any missing cost as unknown until confirmed in writing.'],
    ['Check closeout terms','Compare warranty coverage, final inspection, cleanup and payment milestones. Request proof of insurance and check references for similar occupied buildings.']
  ]],
  ['identify',0,'How to identify your roof system',false,[
    ['Start with the closeout file','Look for the manufacturer, product name and installation date on the warranty or final invoice. A building with additions can have several systems. Label each section on a plan.'],
    ['Read the material description','TPO and PVC are single-ply membranes with heat-welded seams. EPDM is a synthetic rubber sheet often joined with seam tape. Modified bitumen uses reinforced asphalt sheets. A built-up roof has multiple plies of felt and asphalt. Metal systems use panels.'],
    ['Confirm before repair','Color alone cannot distinguish light-colored membranes. Give your roofer the documents and ask them to confirm the material, attachment and compatible repair products before work begins.']
  ]],
  ['seasonal',2,'Build a seasonal maintenance plan',true,[
    ['Assign a lead','Give one person responsibility for the roof file, contractor contacts and reminders. Include access procedures for service crews.'],
    ['Schedule condition checks','Review your warranty schedule. Arrange professional visits in spring and fall and after severe weather as appropriate. Include debris removal, drains, penetrations and perimeter details.'],
    ['Log other trades','Record HVAC and equipment visits. Require before and after photos of access routes and work areas. Have a roofer assess damage promptly.'],
    ['Close each ticket','Record the finding, location, priority, responsible person and due date. Attach completion photos and invoices to the building file.']
  ]],
  ['inspection',3,'Prepare for a professional roof inspection',true,[
    ['Share the building history','Send plans, warranties, prior reports and a list of leaks. Include tenant hours and sensitive spaces such as server rooms.'],
    ['Agree on access','Have the qualified inspection team plan safe access and fall protection. Coordinate entry with security and schedule any restricted areas.'],
    ['Specify the report','Request a roof plan keyed to photographs of seams, flashings, drains, curbs, edges and surface conditions. Ask the inspector to identify inaccessible areas.'],
    ['Set priorities','Separate immediate safety concerns and active leaks from routine maintenance and capital work. Assign an owner and target date to each recommendation.']
  ]],
  ['budget',4,'Build a roof replacement budget',false,[
    ['Establish the baseline','Get current measured areas and an itemized local estimate for each roof section. Include demolition, disposal, insulation, access, permits and equipment work.'],
    ['Model uncertainty','Ask for unit prices for hidden damage and prepare low and high quantity scenarios. Document which allowances the base estimate already includes so you do not count them twice.'],
    ['Set the annual reserve','Subtract existing reserves from the projected project cost and divide by the years remaining. A $200,000 project with $50,000 saved and five years to go needs $30,000 a year before inflation or investment returns. Revisit pricing annually.']
  ]],
  ['warranty',5,'What does your roof warranty cover?',false,[
    ['Identify the issuer','Separate the contractor workmanship agreement from the manufacturer warranty. A materials-only warranty may exclude labor. Check the actual terms for covered components, limits and exclusions.'],
    ['Find the notice clause','Record the deadline, required delivery method, claim address and roof identification number. Keep a dated copy of every notice and request a claim number.'],
    ['Protect the coverage','Before alterations or non-emergency repairs, confirm approval requirements and authorized contractors in writing. Keep inspection logs, service invoices and photos with the warranty.']
  ]]
]
const $ = selector => document.querySelector(selector)
const icon = name => `<svg aria-hidden="true"><use href="icons.svg#${name}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
$('#topics').innerHTML=topics.map(([id,name,symbol])=>`<a class="tile" href="#${id}">${icon(symbol)}${name}</a>`).join('')
$('#guides').innerHTML='<a href="#all">All guides</a>'+topics.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')
function cards(list){
  return list.map(([slug,t,name,steps])=>`<a class="item" href="#${slug}"><small>${topics[t][1]} · ${steps?'Walkthrough':'Guide'}</small>${name}</a>`).join('')
}
$('#popular').innerHTML=cards(articles.slice(0,3))
const dialog=$('dialog'), panel=$('#body')
let saved=JSON.parse(localStorage.getItem('saved')||'[]')
function render(){
  const id=location.hash.slice(1)
  const article=articles.find(a=>a[0]===id)
  const topic=topics.findIndex(t=>t[0]===id)
  const titles={all:'All guides',walkthroughs:'Walkthroughs',search:'Search guides',saved:'Saved guides',about:'About this site'}
  if(!article && topic<0 && !Object.hasOwn(titles,id)){dialog.close();return}
  const title=article?.[2]||topics[topic]?.[1]||titles[id]
  panel.innerHTML=`<h2 id="title">${title}</h2>`
  if(article){
    const [,t,,steps,parts]=article
    panel.insertAdjacentHTML('afterbegin',`<a href="#${topics[t][0]}"><small>← ${topics[t][1]}</small></a>`)
    panel.innerHTML+=parts.map(([heading,text],i)=>steps?
      `<label><input type="checkbox" data-step="${i}" ${sessionStorage.getItem(id+i)?'checked':''}><span><strong>${heading}.</strong> ${text}</span></label>`:
      `<h3>${heading}</h3><p>${text}</p>`).join('')+
      `<div class="actions"><button class="btn" id="save"></button><button class="btn" id="print">${icon('printer')}Print</button><a href="#all">All guides</a></div>`
    function update(){
      $('#save').innerHTML=icon(saved.includes(id)?'check':'bookmark')+(saved.includes(id)?'Saved':'Save guide')
      $('#save').setAttribute('aria-pressed',saved.includes(id))
    }
    update()
    $('#save').onclick=()=>{
      saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]
      localStorage.setItem('saved',JSON.stringify(saved))
      update()
    }
    $('#print').onclick=()=>window.print()
    panel.querySelectorAll('input').forEach(box=>box.onchange=()=>sessionStorage.setItem(id+box.dataset.step,box.checked?'1':''))
  }else if(id==='about'){
    panel.innerHTML+='<p>Your Commercial Roofing Experts is a free library for people who own or manage commercial buildings. Use these guides to prepare for contractor conversations, document problems and plan your next project.</p><p>These resources provide general education. Have a qualified professional evaluate your building and handle rooftop work.</p><a href="https://localcommercialroofing.org/">Explore commercial roof cost tools ↗</a>'
  }else if(id==='search'){
    panel.innerHTML+='<input type="search" autofocus aria-label="Search guides" placeholder="Try leaks, TPO or warranties"><div id="results" aria-live="polite"></div>'
    const input=$('input')
    input.oninput=()=>$('#results').innerHTML=cards(articles.filter(a=>[topics[a[1]][1],a[2],a[4]].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())))||'<p>No guides found. Try another term.</p>'
    input.oninput()
  }else{
    const list=articles.filter(a=>topic>=0?a[1]===topic:id==='walkthroughs'?a[3]:id==='saved'?saved.includes(a[0]):true)
    panel.innerHTML+=cards(list)||'<p>Choose “Save guide” in a guide or walkthrough to keep it in this browser.</p><a class="btn" href="#all">Browse guides</a>'
    if(id==='costs')panel.innerHTML+='<a href="https://localcommercialroofing.org/">Commercial roof budget calculators ↗</a>'
  }
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  ;(panel.querySelector('input[type=search]')||$('#close')).focus()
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
