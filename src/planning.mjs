import {readFileSync} from 'node:fs'
import tasks from './calendar-tasks.mjs'
import {bySlug,first,week,weekNumber} from './releases.mjs'
const {monday,released}=JSON.parse(readFileSync('src/edition.json','utf8'))
const edition=weekNumber(monday)
export const publishedExamples=new Map(released.map(slug=>[slug,bySlug.get(slug)]))
const currentTasks=Array.from({length:4},(_,offset)=>tasks[(edition+offset)%tasks.length])
export const taskSearch=currentTasks.map(t=>t.title+' '+t.task).join(' ')
const formatDate=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})
const climate=JSON.parse(readFileSync('research/climate.json','utf8'))
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const stateNames=Object.fromEntries(`AL Alabama
AK Alaska
AZ Arizona
AR Arkansas
CA California
CO Colorado
CT Connecticut
DE Delaware
DC District of Columbia
FL Florida
GA Georgia
HI Hawaii
ID Idaho
IL Illinois
IN Indiana
IA Iowa
KS Kansas
KY Kentucky
LA Louisiana
ME Maine
MD Maryland
MA Massachusetts
MI Michigan
MN Minnesota
MS Mississippi
MO Missouri
MT Montana
NE Nebraska
NV Nevada
NH New Hampshire
NJ New Jersey
NM New Mexico
NY New York
NC North Carolina
ND North Dakota
OH Ohio
OK Oklahoma
OR Oregon
PA Pennsylvania
RI Rhode Island
SC South Carolina
SD South Dakota
TN Tennessee
TX Texas
UT Utah
VT Vermont
VA Virginia
WA Washington
WV West Virginia
WI Wisconsin
WY Wyoming`.split('\n').map(s=>[s.slice(0,2),s.slice(3)]))

// Editorial groupings for navigation. Individual values come from nearby stations.
const groups=[
  ['new-england','New England','CT ME MA NH RI VT','snow-and-ice',
    'Plan the handoff between winter service and spring inspection. Ask a structural engineer to identify drift concerns around higher walls. Give the roof contractor a record of ice, snow removal and the rooms affected during thaw.'],
  ['mid-atlantic','Mid-Atlantic','NY NJ PA DE MD DC',
    'office-roofs','For an occupied city building, ask the bidder to draw the delivery route and list the hours when lifts can reach the site. Include the cost of sidewalk protection, staging and any required street permits before comparing proposals.'],
  ['southeast','Southeast','VA WV NC SC GA KY TN',
    'ponding-water','A brief downpour can expose blocked drainage even in a relatively dry month. Ask for a marked plan showing where downspouts discharge. Record complaints at loading doors separately from ceiling leaks so the next call reaches the right trade.'],
  ['gulf-coast','Gulf states','FL AL MS LA',
    'wind-and-hurricanes','Reserve a non-emergency inspection before heavy weather. Ask how the contractor handles simultaneous calls after a regional storm. Establish who may authorize temporary protection if your usual manager cannot get to the property.'],
  ['great-lakes','Great Lakes','IL IN OH MI WI MN',
    'snow-and-ice','A leak during thaw can follow snow drifting, blocked drainage or condensation. Include indoor humidity and the timing of heating changes in the service log. Ask who will check mechanical equipment if the roofing investigation points indoors.'],
  ['plains','Central Plains','ND SD NE IA KS MO OK AR',
    'hail','Ask for a dated condition survey before the next storm. After hail, compare the same sections and roof details. Have the inspector distinguish new impact marks from older patches or service traffic and explain any further testing.'],
  ['texas','Texas','TX','commercial-roof-inspection-report',
    'Use a separate plan for each property. A Gulf Coast branch and a Panhandle warehouse may need very different service arrangements. Ask bidders to name the dispatch office, travel charge, backup crew and storm response policy for each address.'],
  ['mountain','Mountain states','MT WY ID UT CO NV',
    'seasonal','Compare the station and building elevations before using the dates below. A valley station can miss conditions at a nearby foothill property. Ask the facility team which drains freeze first and when it is safe for a professional to inspect them.'],
  ['southwest','Southwest','AZ NM','cool-roofs',
    'Heat and dust can affect roof planning even where annual precipitation is low. Ask the contractor how crews will check drains for debris before summer rain. Review the surface condition, insulation and cooling bills before paying for a reflective finish.'],
  ['california','California','CA','commercial-roof-coating',
    'Use the relatively dry part of the year to plan any testing a coating or replacement proposal depends on. Confirm the manufacturer’s weather limits for installation and curing. Coastal fog and inland heat can narrow a workable window for different reasons.'],
  ['northwest','Pacific Northwest','OR WA','commercial-roof-leak-detection',
    'Ask bidders how they keep materials dry and close each open section at the end of a shift. For repeated water entry, compare service notes with wind direction, time since rainfall began and the location of nearby curbs or wall transitions.'],
  ['alaska-hawaii','Alaska and Hawaii','AK HI','roofing-rfp',
    'Check logistics before accepting a completion date. In Anchorage, factor in safe access and the time needed to review snow conditions. In Honolulu, ask about coastal exposure and available replacement parts. At both sites, separate freight lead time from installation days.']
].map(([slug,name,codes,guide,text])=>({id:'roof-planning-'+slug,name,states:codes.split(' '),guide,text}))
const places=Object.entries(climate).map(([key,data])=>{
  const [city,state]=key.split(',')
  const group=groups.find(g=>g.states.includes(state))
  const label=city+', '+state
  const id='city-'+label.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  const sums=months.map((_,i)=>[0,1,2].reduce((total,k)=>total+Math.round(data.monthly[(i+k)%12]*100),0))
  const peak=sums.indexOf(Math.max(...sums))
  return {...data,stationState:data.state,city,state,label,id,peak,total:sums[peak]/100,href:group.id+'.html#'+id}
})
export const citySearch=groups.map(g=>({
  id:g.id,topic:'City planner',title:g.name+' commercial roof planning',
  text:g.states.map(st=>stateNames[st]+' '+st).join(' '),
  cities:places.filter(p=>g.states.includes(p.state)).map(p=>({
    label:p.label,state:stateNames[p.state],anchor:p.id
  }))
}))
const hub=['roof-planner','City roof planner']
export function createPlanning({page,heading,link,esc,articles,posts,icon}){
  const guide=id=>link(id,articles.find(a=>a[0]===id)?.[2]||posts.find(a=>a.id===id).title)
  const sources=`<section class="wrap local-note"><h2>How to read the dates</h2>
    <p>Each period is a three-month stretch with the highest total normal precipitation at a nearby station. We add monthly <a href="https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals">NOAA 1991–2020 climate normals</a>, including the water equivalent of snow. If periods tie, we show the first start month. Consider contacting a roofer the preceding month to allow time for drainage checks. Follow your warranty and professional advice first.</p>
    <p>Distance is from the Census place point to the nearest qualifying station. San Francisco uses its downtown station because the Census point falls offshore. Stations may serve several cities. Actual conditions at your building may differ. These averages cannot forecast individual storms or establish drainage capacity or safe roof loads.</p>
    <a href="https://github.com/knxjd2025/yourcommercialroofingexperts/blob/main/research/climate.md">Data sources and calculations ↗</a></section>`
  const brief=`<section class="wrap local-note"><h2>What to ask a local commercial roofer</h2><p>“Do you service this ZIP code and our roof system? Before the wetter months, can you check roof drains, overflow paths, flashings and service damage, then send a marked plan with photos? Please separate the visit fee from any repair authorization.”</p>
    <p>Confirm the business name, applicable state and municipal requirements, insurance and manufacturer authorization. Ask how the company handles an urgent callback at your address. ${link('verify-commercial-roofer','Use the hiring checklist')} or ${link('find-a-contractor','request a free introduction')}.</p></section>`
  const regionLinks=groups.map(g=>`<a class="item" href="${g.id}.html"><small>${g.states.join(' · ')}</small>${g.name}${icon('arrow-right')}</a>`).join('')
  const cityLinks=places.map(p=>`<li data-place="${esc(p.label+' '+stateNames[p.state])}"><a href="${p.href}">${esc(p.label)}</a></li>`).join('')
  const picker=`<section class="wrap city-pick"><h2>Find your property’s city</h2>
    <div class="lookup" hidden><label for="place">Filter by city or state</label><input type="search" id="place" placeholder="Try Charlotte or North Carolina" autocomplete="off"><span role="status" id="matches"></span></div>
    <details id="locations"><summary>Browse all ${places.length} cities ↓</summary><ul>${cityLinks}</ul></details>
    <div class="grid">${regionLinks}</div></section><script defer src="planner.js"></script>`
  page(hub[0],'Commercial roof maintenance by city','Find a planning window for a professional roof inspection in '+places.length+' U.S. cities. Compare seasonal precipitation and prepare questions for local roofers.',
    heading('Plan a commercial roof inspection by city','Use local precipitation patterns to decide when to call a roofer, check drainage and plan repairs. Select a city for monthly figures and the nearest station used.',null,'rain')+picker+
    `<div class="wrap planner-links">${link('maintenance-calendar','See the four-week owner calendar →')}${link('roof-maintenance-contract','Compare maintenance plans →')}</div>`+brief+sources,'CollectionPage')
  function station(p){
    const peak=[0,1,2].map(n=>(p.peak+n)%12)
    const chart=p.monthly.map((n,i)=>`<li class="${peak.includes(i)?'peak':''}"><span>${months[i]}</span><b>${n.toFixed(2)}</b><i aria-hidden="true" style="height:${Math.max(2,64*n/Math.max(...p.monthly))}px"></i></li>`).join('')
    return `<section class="station" id="${p.id}" tabindex="-1"><h3>${esc(p.label)}</h3>
      <p><strong>${months[p.peak]}–${months[peak[2]]}</strong> · ${p.total.toFixed(2)} inches in the peak three-month window. Consider booking in <strong>${months[(p.peak+11)%12]}</strong>.</p>
      <details><summary>Monthly precipitation and station ↓</summary><ol aria-label="Monthly precipitation in inches">${chart}</ol>
      <p>Inches of water equivalent · ${esc(p.name)}, ${p.stationState} (${p.station}). ${p.miles===null?'Downtown station.':p.miles.toFixed(1)+' miles from the city reference point.'}</p></details></section>`
  }
  for(const g of groups){
    const labels=g.states.map(st=>`<a href="#state-${st}">${stateNames[st]}</a>`).join('')
    const data=g.states.map(st=>`<section id="state-${st}"><h2>${stateNames[st]}</h2>${places.filter(p=>p.state===st).map(station).join('')}</section>`).join('')
    const title=g.name+' commercial roof maintenance calendar'
    const intro='Check seasonal precipitation by city in '+g.name+' and plan inspection calls with a commercial roofing contractor before wetter months.'
    page(g.id,title,intro,heading(title,intro,hub,'rain')+`<div class="wrap local-note"><h2>Planning the service call</h2><p>${g.text}</p>${guide(g.guide)}</div>
      <div class="wrap planner-links">${labels}${link(hub[0],'Find another city →')}</div><div class="wrap station-list">${data}</div>`+sources+brief,'CollectionPage',hub)
  }
  const calendar=currentTasks.map((task,offset)=>{
    const date=new Date(first+(edition+offset)*week)
    return `<section class="field-note"><small>Week of <time datetime="${date.toISOString().slice(0,10)}">${formatDate.format(date)}</time></small><h2>${esc(task.title)}</h2><p>${esc(task.task)}</p>${guide(task.guide)}</section>`
  }).join('')
  const latest=Array.from(publishedExamples.values()).reverse().slice(0,4)
  const examples='<section class="more"><h2>Recent examples for owners</h2>'+latest.map(e=>`<a href="${e.slug}.html#owner-example">${esc(e.title)} →</a>`).join('')+'</section>'
  const title='Four-week commercial roof maintenance planner'
  const intro='Assign one practical roof management task each week. Adjust this optional calendar to suit your building, contracts, warranty and local weather.'
  page('maintenance-calendar',title,intro,heading(title,intro,hub)+`<div class="wrap prose post">${calendar}${examples}${link(hub[0],'Check the local maintenance window →')}</div>`,'WebPage',hub)
}
