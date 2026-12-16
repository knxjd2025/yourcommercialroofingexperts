const placeInput=document.getElementById('place')
const locations=document.getElementById('locations')
const statusText=document.getElementById('matches')
const cityItems=Array.from(locations.querySelectorAll('[data-place]'))
function filterPlaces(){
  const term=placeInput.value.trim().toLowerCase().replaceAll(/[.,]/g,'')
  let count=0
  for(const item of cityItems){
    const name=item.dataset.place.toLowerCase().replaceAll(/[.,]/g,'')
    item.hidden=!name.includes(term)
    if(!item.hidden)count++
  }
  locations.open=Boolean(term && count)
  locations.hidden=!count
  locations.querySelector('summary').textContent=count+' '+(count===1?'city':'cities')+' ↓'
  statusText.textContent=count?count+' matching '+(count===1?'city':'cities'):'No matching city. Try a nearby city or browse a region below.'
}
placeInput.closest('.lookup').hidden=false
placeInput.addEventListener('input',filterPlaces)
if(placeInput.value)filterPlaces()
