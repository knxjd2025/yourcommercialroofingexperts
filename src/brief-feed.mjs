// Exactly one item. Kynex is the only mail sender and owns the 10 a.m. Eastern campaign.
export function briefFeed(r, base) {
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const link = escape(base+r.slug+'.html')
  const archive = escape(base+'the-roof-brief.html')
  const date = new Date(r.date).toUTCString()
  const m = r.email
  // Kynex supplies the verified sender, address and individual opt-out in its footer.
  const body = [
    '<div style="max-width:620px;margin:auto;color:#233f53;font:17px/1.55 Arial,sans-serif">',
    '<div style="background:#112e45;color:white;padding:24px;border-top:5px solid #dc6022;font:32px Georgia,serif">The Roof Brief',
    `<div style="font:bold 13px Arial,sans-serif;margin-top:8px;color:#f7dec8">Your Commercial Roofing Experts · Issue ${String(r.n).padStart(2,'0')}</div></div>`,
    '<div style="padding:24px;background:white">',
    `<h1 style="font:normal 34px/1.15 Georgia,serif;margin:0">${escape(r.title)}</h1>`,
    `<p>${escape(m.opening)}</p>`,
    `<div style="padding:16px;background:#fff5e8;border-left:3px solid #c6551b"><strong>Try this week</strong><br>${escape(m.takeaway)}</div>`,
    `<p style="margin:24px 0"><a href="${link}" style="display:inline-block;background:#112e45;color:white;padding:14px 18px;text-decoration:underline;font-weight:bold">${escape(m.cta)}</a></p>`,
    `<p>${escape(m.question)} Reply with a question and leave out private building details.</p>`,
    `<a href="${archive}" style="color:#953a10">Browse past issues</a></div>`,
    '<div style="padding:18px 24px;border-top:1px solid #d2dbe0;font:14px/1.5 Arial,sans-serif;color:#405665">Your Commercial Roofing Experts · Free guidance for commercial property teams. We earn no referral fees.</div></div>'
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
