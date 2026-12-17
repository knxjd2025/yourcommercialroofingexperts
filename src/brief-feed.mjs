// Exactly one item. Kynex is the only mail sender and owns the 10 a.m. Eastern campaign.
export function briefFeed(r, base) {
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const link = escape(base+r.slug+'.html')
  const archive = escape(base+'the-roof-brief.html')
  const date = new Date(r.date).toUTCString()
  const m = r.email
  const body = [
    `<p>${escape(m.opening)}</p>`,
    `<h3>Try this week</h3><p>${escape(m.takeaway)}</p>`,
    `<p><a href="${link}">${escape(m.cta)} →</a></p>`,
    `<p>${escape(m.question)} Reply with a question and leave out private building details.</p>`
  ].join('')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>The Roof Brief</title>
  <link>${archive}</link>
  <atom:link href="${escape(base)}roof-brief.xml" rel="self" type="application/rss+xml"/>
  <language>en-US</language>
  <description>One commercial roofing decision every week for building owners and property managers.</description>
  <lastBuildDate>${date}</lastBuildDate>
  <item>
    <guid isPermaLink="false">${escape(r.id)}</guid>
    <pubDate>${date}</pubDate>
    <title>${escape(m.subject)}</title>
    <link>${link}</link>
    <description>${escape(m.preheader)}</description>
    <content:encoded>${escape(body)}</content:encoded>
  </item>
</channel>
</rss>
`
}
