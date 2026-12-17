(() => {
  const tools = document.querySelector('.share-tools')
  if (!tools) return

  // Never copy the address bar, search terms, form fields or referral data.
  let canonical
  try {
    canonical = new URL(document.querySelector('link[rel="canonical"]').getAttribute('href'))
  } catch {
    return
  }
  if (canonical.protocol !== 'https:' || canonical.username || canonical.password) return
  canonical.search = ''
  canonical.hash = ''
  const url = canonical.href
  const status = tools.querySelector('[role="status"]')
  const fallback = tools.querySelector('input')
  const native = tools.querySelector('[data-share="native"]')
  const copy = tools.querySelector('[data-share="copy"]')

  function reset() {
    status.textContent = ''
    fallback.hidden = true
  }
  function manualCopy() {
    fallback.value = url
    fallback.hidden = false
    fallback.focus()
    fallback.select()
    status.textContent = 'Select Copy on your device to copy the highlighted link.'
  }

  copy.addEventListener('click', async () => {
    reset()
    try {
      await navigator.clipboard.writeText(url)
      status.textContent = 'Link copied.'
    } catch {
      manualCopy()
    }
  })

  if (navigator.share && (!navigator.canShare || navigator.canShare({url}))) {
    native.hidden = false
    native.addEventListener('click', async () => {
      reset()
      try {
        await navigator.share({url})
      } catch (error) {
        if (error.name !== 'AbortError') manualCopy()
      }
    })
  }

  for (const [name, endpoint] of [
    ['linkedin','https://www.linkedin.com/sharing/share-offsite/?url='],
    ['facebook','https://www.facebook.com/sharer/sharer.php?u=']
  ]) {
    tools.querySelector('[data-share="' + name + '"]').addEventListener('click', () => {
      reset()
      window.open(endpoint + encodeURIComponent(url), '_blank', 'noopener,noreferrer')
    })
  }
  tools.hidden = false
})()
