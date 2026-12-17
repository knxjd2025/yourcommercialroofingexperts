import {art} from './features.mjs'

const archive = ['the-roof-brief', 'The Roof Brief']
const day = new Intl.DateTimeFormat('en-US', {dateStyle:'long', timeZone:'America/New_York'})

// Keep the same sequence of illustrations and photographs as the approved proofs.
const covers = [
  'compare-quotes', 'ponding-water', 'compare-quotes', 'warehouse-roofs',
  'office-roofs', 'identify', 'portfolio', 'ponding-water', 'identify',
  'ponding-water', 'office-roofs', 'compare-quotes', 'portfolio'
]

function comparison() {
  const money = amount => '$' + amount.toLocaleString('en-US')
  const rows = [200, 700, 950].map(area => {
    const extra = Math.max(0, area - 200)
    return `<tr><th scope="row">${area} sq ft</th><td>${money(46000 + extra * 18)}</td><td>${money(50000 + extra * 10)}</td></tr>`
  })
  return `<div class="brief-costs">
    <table><caption>What each job would cost</caption>
      <thead><tr><th scope="col">Total area</th><th scope="col">Bid A</th><th scope="col">Bid B</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>
    <p class="note">Both base prices include 200 sq ft. All amounts are hypothetical.</p>
  </div>`
}

export function createBrief({page,heading,link,esc,issues,signup,base}) {
  if (!issues?.length) return []

  const newestFirst = [...issues].reverse()
  const intro = 'One commercial roofing decision each week for property owners and managers. Read the short email, explore the full example and take away three things to check.'
  const paragraphs = lines => lines.map(line => `<p>${esc(line)}</p>`).join('')
  const number = r => String(r.n).padStart(2,'0')
  const stamp = r => `<div class="brief-stamp">Issue ${number(r)} · <time datetime="${esc(r.date)}">${day.format(new Date(r.date))}</time> · ${esc(r.category)}</div>`
  const signupLink = signup ? `<a class="btn primary brief-signup" href="${esc(signup)}">Get the weekly email</a>` : ''
  const disclosure = `Written with AI assistance for Your Commercial Roofing Experts. General education only. Ask a qualified professional about your building. We earn no referral fees. ${link('about','Our editorial policy')}`
  const privacy = `Keep private building and tenant information out of replies. Requesting contractor help does not subscribe you to The Roof Brief.${signup ? ' You can unsubscribe using the link in each email.' : ''} ${link('about','Site privacy')}`

  function banner(r, isArchive = false) {
    const [file,alt,,credit] = art[covers[(r.n - 1) % covers.length]]
    const attribution = file.startsWith('naip-') ? credit : link('image-credits','AI illustration · OpenAI ImageGen')
    return `<div class="brief-banner">
      <div class="wrap">
        <div>${isArchive ? heading(archive[1],intro) : heading(r.title,r.dek,archive)}
          ${isArchive ? `<div class="brief-actions">${signupLink}<a href="#issues">Browse issues ↓</a></div>` : stamp(r)}
        </div>
        <figure><img src="${esc(file)}" alt="${esc(alt)}"><figcaption>${attribution}</figcaption></figure>
      </div>
    </div>`
  }

  function email(r) {
    const m = r.email
    return `<details class="brief-email" id="${esc(r.id)}">
      <summary>Read the short email<span class="visually-hidden"> for issue ${number(r)}</span></summary>
      <div class="brief-message">
        <h4>${esc(m.subject)}</h4>
        <p class="brief-preview">${esc(m.preheader)}</p>
        <p>${esc(m.opening)}</p>
        <div class="brief-takeaway"><strong>Try this week</strong><p>${esc(m.takeaway)}</p></div>
        <p>${link(r.slug,m.cta)}</p>
        <p>${esc(m.question)}</p>
      </div>
    </details>`
  }

  function entry(r) {
    return `<li>${stamp(r)}
      <h3>${link(r.slug,r.title)}</h3><p>${esc(r.dek)}</p>
      <a class="brief-full" href="${esc(r.slug)}.html">Read the full article<span class="visually-hidden"> for issue ${number(r)}</span> →</a>
      ${email(r)}
    </li>`
  }

  page(archive[0], 'The Roof Brief · Weekly commercial roofing advice', intro,
    `${banner(newestFirst[0],true)}
    <section class="brief-library wrap" id="issues">
      <div class="label">Weekly articles &amp; emails</div>
      <h2>Issue library</h2>
      <ol>${newestFirst.map(entry).join('')}</ol>
      <p class="brief-fine">${privacy}</p><p class="brief-fine">${disclosure}</p>
    </section>`, 'Blog')

  const index = [{id:archive[0],title:archive[1],text:intro,topic:'Weekly newsletter'}]
  for (const r of newestFirst) {
    const sections = r.sections.map((s,i) => `<section><h2>${esc(s.heading)}</h2>
      ${paragraphs(s.paragraphs)}${r.n === 1 && i === 1 ? comparison() : ''}</section>`).join('')
    const checks = r.checklist.map((text,i) => `<li><label><input type="checkbox" data-step="${i}">${esc(text)}</label></li>`).join('')
    const emailUrl = `${archive[0]}.html#${r.id}`
    page(r.slug,r.title,r.dek,`
      ${banner(r)}
      <div class="wrap reading brief-reading">
        <article class="post" data-slug="${esc(r.slug)}">
          <div class="brief-lead">${paragraphs(r.intro)}</div>
          ${sections}
          <section class="brief-checks"><h2>Three things to check</h2><ul>${checks}</ul></section>
          <p>${link(r.guide,'Related roofing guide →')}</p>
          <p class="note">${disclosure}</p>
        </article>
        <aside aria-label="The Roof Brief">
          <div class="label">The Roof Brief</div>
          <button class="btn" id="save">Save article</button><button class="btn" id="print">Print article</button>
          <a href="${esc(emailUrl)}">Find the short email →</a>
          ${link(archive[0],'Browse all issues →')}${signupLink}
          ${signup ? `<p class="brief-fine">${privacy}</p>` : ''}
        </aside>
      </div>`, 'BlogPosting',archive,r.date)
    index.push({
      id:r.slug,title:r.title,topic:`The Roof Brief · ${r.category}`,
      text:[r.dek,...r.intro,...r.sections.flatMap(s=>[s.heading,...s.paragraphs]),...r.checklist,...Object.values(r.email)].join(' ')
    })
  }
  return index
}
