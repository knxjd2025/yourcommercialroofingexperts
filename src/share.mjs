// Keep all destinations out of the markup. The browser builds the selected
// service URL only after a reader activates its button.
export function shareTools() {
  return `<section class="share-tools" aria-labelledby="share-heading" hidden>
    <div class="wrap">
      <div class="share-intro">
        <h2 id="share-heading">Share this page</h2>
        <p>Only the public link is shared. Your entries stay private.</p>
      </div>
      <div class="share-actions">
        <button type="button" data-share="copy">
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2"/></svg>
          Copy link
        </button>
        <button type="button" data-share="linkedin">LinkedIn<span class="visually-hidden"> · Share in a new tab</span></button>
        <button type="button" data-share="facebook">Facebook<span class="visually-hidden"> · Share in a new tab</span></button>
        <button type="button" data-share="native" hidden>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2"/></svg>
          More<span class="visually-hidden"> sharing options</span>
        </button>
      </div>
      <div class="share-feedback">
        <p role="status" aria-atomic="true"></p>
        <input type="text" aria-label="Public link to copy" hidden readonly>
      </div>
    </div>
  </section>`
}
