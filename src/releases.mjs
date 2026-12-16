import examples from './owner-examples.mjs'
import additions from './more-examples.mjs'
import questions from './decision-notes-a.mjs'
import projects from './decision-notes-b.mjs'

const tools=[
  {
    slug:'compare-quotes',
    title:'Catch a charge that appears twice',
    paragraphs:[
      'Suppose the first roofer quotes $63,000 including $2,400 for a lift. The second quotes $61,800 and lists a separate $2,400 lift charge. Assume both quotes cover the same repairs and the same access period. Enter the first total as written. Add the lift to priced extras on the second quote only. The totals to compare are $63,000 and $64,200.',
      'Ask how many days the lift can stay on site and who pays for idle days. If the second proposal calls the lift an allowance, first confirm whether that allowance is already included in the total. Keep a possible overrun separate until you know the rate and duration.'
    ]
  },
  {
    slug:'find-a-contractor',
    title:'Ask for a separate assessment of recurring leaks',
    paragraphs:[
      'Here is a sample request. “We manage a grocery store in Mesa, Arizona. Two repairs near the loading area have yet to stop a recurring leak. We have temporary protection in place. Can you introduce us to someone who can investigate before we decide on replacement? Please confirm the inspection fee, what the written findings will cover and whether the inspector would also bid.”',
      'Share the names of prior bidders privately if needed to avoid a repeat introduction. Send records after confirming the recipient and removing sensitive details. Contact a local emergency service directly for active leaks that need immediate attention.'
    ]
  }
]
// Interleave building types, owner questions and technical guides throughout the year.
export const queue=[]
for(let i=0;i<Math.max(examples.length,additions.length,questions.length,projects.length);i++){
  for(const entry of [examples[i], questions[i], additions[i], projects[i], tools[i]]){
    if(entry) queue.push(entry)
  }
}
export const bySlug=new Map(queue.map(item=>[item.slug,item]))
if(bySlug.size!==queue.length)throw Error('Duplicate supplement destination')

export const first=Date.parse('2026-12-14')
export const week=7*86400000
export function weekNumber(monday){
  const n=(Date.parse(monday)-first)/week
  if(!Number.isInteger(n)||n<0)throw Error('Expected a Monday on or after launch')
  return n
}
export function advance(previous,monday,priority=[]){
  const released=previous.released.slice()
  const elapsed=weekNumber(monday)-weekNumber(previous.monday)
  if(elapsed<0 || new Set(released).size!==released.length || released.some(slug=>!bySlug.has(slug))){
    throw Error('Invalid release history')
  }
  // Only reviewed copy can enter the site. Rank observations can change its order.
  const candidates=new Set([...priority.filter(slug=>bySlug.has(slug)),...bySlug.keys()])
  released.forEach(slug=>candidates.delete(slug))
  released.push(...Array.from(candidates).slice(0,elapsed))
  return {monday,released}
}
