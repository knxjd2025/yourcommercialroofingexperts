const usda=(number,alt,lesson)=>[
  'naip-'+number+'.webp',alt,lesson,
  'Aerial photograph · USDA National Agriculture Imagery Program, California. Public domain. <a href="https://github.com/bl166/USPowerPlantDataset/blob/HEAD/uspp_naip/naip_'+number+'_CA_NG.tif">Source TIFF via bl166 ↗</a>. RGB converted to WebP.'
]
const drone=(id,alt,lesson)=>[
  id+'.webp',alt,lesson,
  'Drone reconstruction · Matthew Guertin, <a href="https://github.com/Matt1Up/drone-building-scans-dataset/blob/main/preview/'+id+'.jpg">Drone Building Scans, 2026 ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0 ↗</a>. Resized and converted to WebP.'
]
const ai='AI illustration · Generated for this site with OpenAI ImageGen. Illustrative only.'
export const art={
  'compare-quotes':['quotes.webp','Illustration of two proposals, a pencil and a calculator','Compare the work each price buys on the same roof sections.',ai],
  'warehouse-roofs':usda(432,'A large pale industrial roof with multiple wings and trailers around its loading yard','Mark each wing and its loading lanes on a site plan before scheduling deliveries.'),
  'office-roofs':usda(422,'Low-slope roofs of different sizes on a dense urban street grid','For a downtown project, mark the approach streets and adjacent buildings before planning crane access.'),
  portfolio:usda(431,'A cluster of low-slope roofs around shared parking areas','Give each building a unique identifier so a repair invoice can be matched to the correct roof.'),
  inspection:drone('flat-roof','Drone scan showing a commercial entrance canopy below a higher flat roof','Include lower roofs and canopies in the inspection scope.'),
  'buying-a-building':drone('shingle-roof','Drone scan of a two-story commercial building with several sloped roof planes','Include the roofs over exterior walkways when you check which sections a warranty covers.'),
  'ponding-water':['rain.webp','Illustrated standing water reflecting trees and rooftop equipment','Document how long water remains after rain and ask a professional to evaluate drainage.',ai],
  identify:['roof.webp','Architectural drawing of a white low-slope roof and equipment','A roof’s appearance alone cannot confirm its membrane type.',ai]
}
export function figure(id,loading='eager'){
  const [file,alt,lesson,credit]=art[id]
  const [w,h]=({'naip-432.webp':[1114,1115],'naip-431.webp':[1114,1114],'naip-422.webp':[1114,1115],
    'flat-roof.webp':[1280,722],'shingle-roof.webp':[1280,722],'quotes.webp':[950,633]})[file]||[1536,1024]
  return `<figure><img src="${file}" alt="${alt}" width="${w}" height="${h}" loading="${loading}"><figcaption>${lesson}<span>${credit}</span></figcaption></figure>`
}
export const worksheet=`<section class="worksheet"><h2>Compare three roofing bids</h2>
<p>Enter the same estimated extra area for all bids. Only count work beyond the base scope. Enter 0 for known zero costs and leave unknown prices blank.</p>
<label>Extra area (sq ft)<input type="number" min="0" step="any" id="area"></label>
<div class="bids">${['A','B','C'].map(name=>`<fieldset><legend>Bid ${name}</legend>
${['Base price ($)','Extra cost ($/sq ft)','Other extras ($)'].map(label=>`<label>${label}<input type="number" min="0" step="any"></label>`).join('')}
<label>Adjusted total<output aria-live="polite">Incomplete</output></label></fieldset>`).join('')}</div>
<p class="note">Adjusted total = base price + extra area × unit rate + other extras. Compare coverage and exclusions separately. Print to keep your numbers. This page does not send or save them.</p></section>`
