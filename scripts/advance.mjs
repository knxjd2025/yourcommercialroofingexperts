import {readFileSync,writeFileSync} from 'node:fs'
import {advance,queue,week} from '../src/releases.mjs'
const day=new Date()
day.setUTCDate(day.getUTCDate() - ((day.getUTCDay()+6)%7))
const monday=day.toISOString().slice(0,10)
const previous=JSON.parse(readFileSync('src/edition.json'))
const priorities=JSON.parse(readFileSync('.reports/priorities.json'))
const edition=advance(previous,monday,priorities)
writeFileSync('src/edition.json',JSON.stringify(edition)+'\n')
const added=edition.released.slice(previous.released.length)
const remaining=queue.length-edition.released.length
const next=new Date(Date.parse(monday)+week).toISOString().slice(0,10)
const summary=[
  '# Owner resources for the week of '+monday,'',
  added.length?'Due additions · '+added.join(', '):'No additional releases due.',
  remaining+' owner examples remain in the queue.',
  remaining?'Next release week starts '+next+'.':'The four-week calendar continues to update.',
  'City observations can prioritize matching unpublished examples. All other examples follow editorial order.',''
]
writeFileSync('.reports/releases.md',summary.join('\n'))
if(remaining<=6)console.log('::warning::Six or fewer supplements remain. Review and add new owner examples.')
