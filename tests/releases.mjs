import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {advance,queue,first,week} from '../src/releases.mjs'
import {articles} from '../src/guides.mjs'
import {posts} from '../src/blog.mjs'
const names=new Set(['compare-quotes','find-a-contractor',...articles.map(a=>a[0]),...posts.map(p=>p.id)])
assert.equal(names.size,52)
assert.deepEqual(new Set(queue.map(e=>e.slug)),names)
for(const entry of queue){
  assert.ok(entry.title.length>10)
  assert.equal(entry.paragraphs.length,2)
  assert.ok(entry.paragraphs.join(' ').split(/\s+/).length>=65,entry.slug)
}
const monday=n=>new Date(first+n*week).toISOString().slice(0,10)
const start={monday:monday(0),released:[queue[0].slug]}
const second=advance(start,monday(1),['ignored','warehouse-roofs','compare-quotes'])
assert.deepEqual(second.released,['warehouse-roofs','compare-quotes'])
assert.deepEqual(advance(second,monday(1),['find-a-contractor']),second)
assert.throws(()=>advance(second,monday(0)))
assert.throws(()=>advance(second,'2026-12-23'))
assert.equal(advance(second,monday(7)).released.length,8)
assert.deepEqual(new Set(advance(second,monday(51)).released),names)
assert.equal(advance(second,monday(104)).released.length,52)
const now=JSON.parse(readFileSync('src/edition.json'))
for(const example of queue){
  const body=readFileSync('public/'+example.slug+'.html','utf8')
  assert.equal(body.includes('id="owner-example"'),now.released.includes(example.slug),example.slug)
}
console.log('Weekly releases, catch-up, priority order and rendered supplements passed')
