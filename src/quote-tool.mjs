const scopeItems=[
  ['disposal','Removal and disposal'],
  ['insulation','Insulation and cover board'],
  ['drains','Drains and flashings'],
  ['equipment','HVAC and equipment work'],
  ['permit','Permits and inspections'],
  ['access','Access, lifts and protection'],
  ['wet','Hidden damage and unit rates'],
  ['warranty','Warranty terms and fees']
]
function select(key, title, options){
  return `<label>${title}<select name="${key}"><option value="">Unclear</option>${options.map(v=>`<option>${v}</option>`).join('')}</select></label>`
}
function quote(side){
  return `<fieldset class="proposal" id="bid${side}">
    <legend>Quote ${side}</legend>
    <details class="import"><summary>Read a PDF or paste text ↓</summary>
      <label>Choose a PDF or TXT file<input type="file" accept=".pdf,.txt" aria-label="Quote ${side} file"></label>
      <label>Proposal text<textarea spellcheck="false" rows="4" placeholder="Paste the relevant pricing and scope here…" maxlength="250000"></textarea></label>
      <button type="button" class="extract">Find price and area</button>
      <p class="import-note" role="status">PDF or TXT up to 12 MB and 40 PDF pages. Enter scanned quotes by hand.</p>
    </details>
    <div class="amounts">
      <label>Quoted total ($) *<input required name="price" type="number" inputmode="decimal" min="0.01" max="1000000000" step="0.01" placeholder="e.g. 125000"></label>
      <label>Roof area (sq ft)<input name="area" type="number" inputmode="decimal" min="0.01" max="100000000" step="any" placeholder="e.g. 15000"></label>
      <label>Priced extras ($)<input type="number" name="extras" inputmode="decimal" min="0" max="1000000000" step="0.01" placeholder="If known"></label>
    </div>
    ${select('work','Work proposed',['Repair','Coating','Recover','Tear-off and replacement','Inspection','Maintenance','Other'])}
    ${select('system','Roof system',['TPO','EPDM','PVC','Metal','Modified bitumen','Built-up','Shingles','Other / mixed'])}
    <h3>What does the price cover?</h3>
    ${scopeItems.map(([key,name])=>select(key,name,['Included','Extra','Excluded / unpriced','Not applicable'])).join('')}
  </fieldset>`
}
export const quoteTool=`
<section class="wrap calculator">
  <div class="instructions"><div><h2>Enter the two proposals</h2>
  <p>Type the figures, paste text or choose a PDF for each quote. Only the two totals are required. Confirm every suggested number against the original proposal. Only add extras that both quotes need for the same finished job and that are missing from the quoted total.</p>
  <p>For each line choose <strong>Extra</strong> for work priced separately. Choose <strong>Excluded / unpriced</strong> for missing work without a price. Leave unknown items unclear. The review uses your selections and numbers. It does not interpret legal terms or assess the full document.</p></div>
  <button class="btn" type="button" id="example" disabled>Try an example</button></div>
  <p class="privacy">✓ Private by design. We don’t upload or store your quotes. Printing creates your own copy.</p>
  <noscript>Please enable JavaScript for the local comparison or use the <a href="compare-bids.html">printed checklist</a>.</noscript>
  <form id="quote-form" autocomplete="off" onsubmit="return false">
    <div class="pair">${quote('A')}${quote('B')}</div>
    <label class="confirm"><input type="checkbox" id="match"> I confirmed the same roof sections, specifications, quantities and warranty terms in both proposals.</label>
    <label class="confirm"><input type="checkbox" id="priced"> All required extras have written prices and are accounted for above, or none are needed.</label>
    <div class="actions"><button class="btn primary" type="submit" disabled>Compare my quotes →</button><button type="reset" class="btn">Clear both</button></div>
  </form>
  <div id="opinion" hidden tabindex="-1" aria-live="polite"></div>
  <details class="method"><summary>How the comparison works ↓</summary>
    <p>We add the quoted price and your priced extras for each bid. A blank extra contributes nothing to the known subtotal. Mark an extra as priced only if its full cost is in the extras box. For replacement, coating and recover projects we divide by the stated square feet when available. The percentage gap uses the lower subtotal as its base.</p>
    <p>We flag different or unknown work, systems, areas, coverage, unconfirmed assumptions and unpriced items. We only identify a price advantage on equivalent inputs. No contractor receives points or pays for placement. This tool can’t inspect a roof, verify a document, predict change orders or judge workmanship.</p>
  </details>
</section>
<script type="module" src="quotes.js"></script>`

export function contact(review=false){
  const title=review?'Request a second opinion':'Ask for a personal introduction'
  const subject=review?'Commercial roof second opinion':'Commercial roofer introduction'
  const body=[
    review?'Please help arrange a second opinion from someone outside my current bids. I can identify the firms to exclude privately.':'Please introduce me to a commercial roofing contractor serving my area.',
    'City, state and ZIP code — ',
    'Commercial property type — ',
    'What I need help with — ',
    review?'Please explain any interest in bidding on the work and confirm any visit fees before scheduling.':'Please confirm any visit fees before scheduling.',
    'Please contact me before sharing my details.'
  ].join('\r\n')
  const uri='mailto:info@kynexpro.com?subject='+encodeURIComponent(subject)+'&amp;body='+encodeURIComponent(body)
  return `<section class="contact" id="${review?'second-opinion':'introduction'}">
    <div class="label">No referral fees</div>
    <h2>${title}</h2>
    <p>${review?'Ask us to find another commercial roofer to visit your building. Tell us which firms have already bid so we can look for someone different.':'Send us your city, state, ZIP code, building type and what you need.'} We look for someone serving your area who meets applicable state requirements. With your permission, we’ll make a direct introduction if we find a match.</p>
    <p>Our help is free. We earn nothing from introductions. Allow up to 72 hours for a response. A visit is subject to availability. Confirm any inspection or travel charges with the roofer before booking.</p>
    <a class="btn primary" href="${uri}">${review?'Email us for a second opinion':'Email us for an introduction'} ↗</a>
    <p class="note">Your email app opens a draft. Review it and press Send, or write to <strong>info@kynexpro.com</strong>. No quotes or files are attached. Do not include tenant details or access codes. For active leaks, <a href="emergency-commercial-roof-repair.html">seek immediate local help</a>.</p>
  </section>`
}
