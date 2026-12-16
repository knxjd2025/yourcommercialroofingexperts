import selection from './blog-selection.mjs'
import pricing from './blog-pricing.mjs'
import repairs from './blog-repairs.mjs'
import projects from './blog-projects.mjs'
import {notes} from './field-notes.mjs'
const sections = [
  ['choose','Choosing a roofer',selection],
  ['service','Leaks and service',repairs],
  ['money','Prices and bids',pricing],
  ['project','Planning the work',projects]
]
export const posts=sections.flatMap(([id,category,items])=>items.map(a=>({...a,category})))
const resources={
  'roof-license-insurance':['U.S. Small Business Administration · State and local permits','https://www.sba.gov/business-guide/launch-your-business/apply-licenses-permits'],
  'emergency-commercial-roof-repair':['OSHA · Flood response and recovery hazards','https://www.osha.gov/flood/response'],
  'commercial-roof-leak-detection':['EPA · Moisture Control Guidance for Building Design, Construction and Maintenance (PDF)','https://www.epa.gov/sites/default/files/2014-08/documents/moisture-control.pdf'],
  'commercial-roof-inspection-report':['OSHA · Fall protection','https://www.osha.gov/fall-protection'],
  'storm-damage-roofer':['Ready.gov · Severe storm safety','https://www.ready.gov/thunderstorms-lightning'],
  'commercial-roof-coating':['EPA · Using cool roofs to reduce heat islands','https://www.epa.gov/heatislands/using-cool-roofs-reduce-heat-islands']
}
export function createBlog({page,heading,link,esc,articles,icon}){
  const parent=['blog','Owner FAQ blog']
  const start='Commercial roofing questions, answered'
  const desc=`Find a local commercial roofer, compare estimates or plan a repair. Get practical answers to ${posts.length} questions about hiring and managing roofing work.`
  const jumps=sections.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')
  const groups=sections.map(([id,label,items])=>`<section class="wrap faq-group" id="${id}"><h2>${label}</h2>${items.map(p=>`<a class="faq-line" href="${p.id}.html"><strong>${esc(p.title)}</strong><span>${esc(p.summary)}</span>${icon('arrow-right')}</a>`).join('')}</section>`).join('')
  page('blog',`Commercial roofing blog · ${posts.length} questions for owners and managers`,desc,
    heading(start,desc,null,'roof')+`<div class="wrap jumps">${jumps}</div>${groups}
    <div class="wrap research-note"><h2>How we chose these questions</h2>
    <p>We looked at public search reports from Utah and Florida, commercial roofing FAQs from eight U.S. businesses and examples of real facility bids. We chose questions that could change whom you call or what you sign. These are editorial picks. The reports cannot identify individual searchers’ jobs or establish a national ranking.</p>
    <a href="https://github.com/knxjd2025/yourcommercialroofingexperts/tree/main/research">Research notes and sources ↗</a></div>`,'Blog')
  for(const {id,title,summary,published,sections:parts,related,category} of posts){
    const words=parts.flatMap(s=>s.slice(1)).join(' ').trim().split(/\s+/).length
    if(words<600||words>800)throw Error('Article length: '+id)
    const observation=notes[id]
    const source=resources[id]
    const index=posts.findIndex(p=>p.id===id)
    const next=posts[(index+1)%posts.length]
    const readAlso=related.map(slug=>link(slug,articles.find(a=>a[0]===slug)[2])).join('')
    const content=heading(title,summary,parent,category==='Prices and bids'?'quotes':category==='Leaks and service'?'rain':'roof')+`
      <div class="wrap reading"><article data-slug="${id}" class="post">
      <div class="label">${category} · ${Math.ceil(words/215)} min read</div>
      ${parts.map(([label,...paragraphs],i)=>`<section><h2>${esc(label)}</h2>${paragraphs.map(text=>`<p>${esc(text)}</p>`).join('')}</section>${i===1 && observation?`<div class="field-note"><strong>From a real bid request</strong><p>${esc(observation[0])}</p><a href="${observation[2]}">${esc(observation[1])} ↗</a></div>`:''}`).join('')}
      ${source?`<p>Further reading · <a href="${source[1]}">${source[0]} ↗</a></p>`:''}
      <p class="note">Published ${new Date(published).toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'})} · Your Commercial Roofing Experts. General education for property teams. Confirm project requirements locally. ${link('about','Our editorial policy')}</p>
      </article>
      <aside><div class="label">Owner resources</div><button class="btn" id="save">Save article</button><button class="btn" id="print">${icon('printer')}Print article</button>
      ${link('roof-planner','Plan service by city →')}${link('compare-quotes','Compare two quotes →')}${link('find-a-contractor','Find a contractor →')}${readAlso}</aside></div>
      <section class="wrap next-post"><small>Next question</small><h2>${link(next.id,next.title)}</h2>${link('blog',`Browse all ${posts.length} questions →`)}</section>`
    page(id,title,summary,content,'BlogPosting',parent,published)
  }
}
