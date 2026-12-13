export const topics = [
  ['systems','Roof systems','layers'],
  ['leaks','Leaks & damage','cloud-rain'],
  ['maintenance','Maintenance','wrench'],
  ['inspections','Inspections','clipboard-check'],
  ['costs','Costs & budgeting','calculator'],
  ['warranties','Warranties','shield-check']
]
// Walkthroughs use checkboxes. Guides use section headings.
export const articles = [
  ['active-leak',1,'What to do when your commercial roof leaks',true,[
    ['Protect occupants','Keep people away from wet floors, sagging ceilings and electrical equipment. If there is a risk of collapse or electrical danger, evacuate the area and call emergency services.'],
    ['Record the first signs','From a safe, dry location, photograph the affected area. Record the room, nearest column, time, wind direction and rainfall. Water can travel along the roof deck before it drips.'],
    ['Notify the right people','Call building management and a qualified commercial roofer. Check warranty and insurance notice requirements promptly. Keep staff off the roof and leave containment and repairs to trained responders.'],
    ['Track the outcome','Ask for photos of the entry point and repair, plus a plan for wet insulation and interior drying. Recheck the room after the next rain and document any recurrence.']
  ]],
  ['repair-or-replace',2,'Should you repair or replace your roof?',false,[
    ['Map the history','Mark past leaks and repair dates on a floor plan. Three calls at the same curb suggest a recurring detail to investigate. Leaks across multiple sections warrant a broader assessment.'],
    ['Find out what is wet','Ask a qualified roof consultant to assess the membrane, flashings, drainage, insulation and deck. Ask how they verified suspected moisture and where further testing is needed.'],
    ['Compare options on one timeline','A localized defect with dry surrounding material may suit a repair. Widespread wet insulation or deck damage can make replacement more practical. Request the expected service life, maintenance cost and disruption for each option over the same period.']
  ]],
  ['compare-bids',4,'How to compare commercial roofing bids',true,[
    ['Normalize the scope','Put each proposal in a column. Record roof area, tear-off layers, disposal, insulation R-value, membrane thickness and attachment method. Ask each bidder to price the same specification.'],
    ['Price uncertain quantities','Request a unit rate for wet insulation and deck replacement. Multiply each rate by the same assumed quantity. For example, 500 square feet at $6 per square foot adds $3,000 before any applicable markup.'],
    ['Identify exclusions','Ask who pays for permits, crane time, HVAC disconnects, drain work and interior protection. Flag any missing cost as unknown until confirmed in writing.'],
    ['Check closeout terms','Compare warranty coverage, final inspection, cleanup and payment milestones. Request proof of insurance and check references for similar occupied buildings.']
  ]],
  ['identify',0,'How to identify your roof system',false,[
    ['Start with the closeout file','Look for the manufacturer, product name and installation date on the warranty or final invoice. A building with additions can have several systems. Label each section on a plan.'],
    ['Read the material description','TPO and PVC are single-ply membranes with heat-welded seams. EPDM is a synthetic rubber sheet often joined with seam tape. Modified bitumen uses reinforced asphalt sheets. A built-up roof has multiple plies of felt and asphalt. Metal systems use panels.'],
    ['Confirm before repair','Color alone cannot distinguish light-colored membranes. Give your roofer the documents and ask them to confirm the material, attachment and compatible repair products before work begins.']
  ]],
  ['seasonal',2,'Build a seasonal maintenance plan',true,[
    ['Assign a lead','Give one person responsibility for the roof file, contractor contacts and reminders. Include access procedures for service crews.'],
    ['Schedule condition checks','Review your warranty schedule. Arrange professional visits in spring and fall and after severe weather as appropriate. Include debris removal, drains, penetrations and perimeter details.'],
    ['Log other trades','Record HVAC and equipment visits. Require before and after photos of access routes and work areas. Have a roofer assess damage promptly.'],
    ['Close each ticket','Record the finding, location, priority, responsible person and due date. Attach completion photos and invoices to the building file.']
  ]],
  ['inspection',3,'Prepare for a professional roof inspection',true,[
    ['Share the building history','Send plans, warranties, prior reports and a list of leaks. Include tenant hours and sensitive spaces such as server rooms.'],
    ['Agree on access','Have the qualified inspection team plan safe access and fall protection. Coordinate entry with security and schedule any restricted areas.'],
    ['Specify the report','Request a roof plan keyed to photographs of seams, flashings, drains, curbs, edges and surface conditions. Ask the inspector to identify inaccessible areas.'],
    ['Set priorities','Separate immediate safety concerns and active leaks from routine maintenance and capital work. Assign an owner and target date to each recommendation.']
  ]],
  ['budget',4,'Build a roof replacement budget',false,[
    ['Establish the baseline','Get current measured areas and an itemized local estimate for each roof section. Include demolition, disposal, insulation, access, permits and equipment work.'],
    ['Model uncertainty','Ask for unit prices for hidden damage and prepare low and high quantity scenarios. Document which allowances the base estimate already includes so you do not count them twice.'],
    ['Set the annual reserve','Subtract existing reserves from the projected project cost and divide by the years remaining. A $200,000 project with $50,000 saved and five years to go needs $30,000 a year before inflation or investment returns. Revisit pricing annually.']
  ]],
  ['warranty',5,'What does your roof warranty cover?',false,[
    ['Identify the issuer','Separate the contractor workmanship agreement from the manufacturer warranty. A materials-only warranty may exclude labor. Check the actual terms for covered components, limits and exclusions.'],
    ['Find the notice clause','Record the deadline, required delivery method, claim address and roof identification number. Keep a dated copy of every notice and request a claim number.'],
    ['Protect the coverage','Before alterations or non-emergency repairs, confirm approval requirements and authorized contractors in writing. Keep inspection logs, service invoices and photos with the warranty.']
  ]]
]

topics.push(['property-types','Property types','layers'],['weather','Weather risks','cloud-rain'],['hiring','Hiring a roofer','clipboard-check'])
export const descriptions = [
  'Match your roof to the records, understand membrane options and ask about the layers below the surface.',
  'Protect occupants, trace recurring problems and document the evidence a roofing professional needs.',
  'Set a maintenance schedule and decide when another patch makes financial sense.',
  'Prepare for a site visit, understand moisture surveys and turn an inspection report into a work plan.',
  'Compare proposals on equal terms, budget for hidden damage and build a capital reserve.',
  'Understand coverage, document alterations and protect your paperwork through a change of ownership.',
  'Start with the way your building operates. Occupants, equipment and hours of use shape the roofing plan.',
  'Plan for wind, rain, hail, heat and winter conditions based on the exposures at each building.',
  'Check qualifications, request comparable bids and agree on what the contractor must deliver.'
]
function guide(slug,topic,title,intro,parts,walk=false){
  articles.push([slug,topic,title,walk,parts,intro])
}
guide('verify-commercial-roofer',8,'How to check a commercial roofing contractor','Use the project address and the exact company name on the proposal. A similarly named company may hold different credentials.',[
 ['Identify the contracting entity','Get the legal name, trade name, business address and license or registration number when applicable. Confirm who signs the contract and who will perform subcontracted work.'],
 ['Verify the rules for this job','Start with your state licensing authority. Ask the city or county building department about local registration, permits and inspection requirements. Describe the commercial scope and contract value. Residential credentials alone may be insufficient.'],
 ['Record what you verified','Look up the exact company in the issuing authority’s records. Save the date, active status, classification, limits and expiration. If the state does not license this trade, document the local requirements and how the company meets them.'],
 ['Check insurance directly','Ask the insurance agent to provide evidence of current liability and applicable workers’ compensation coverage. Have your risk adviser check the named business, roofing exclusions, subcontractors and policy dates.'],
 ['Call comparable properties','Ask two facility managers about work on the same roof system. Ask who handled a callback, how quickly the crew responded and whether the final price matched approved changes. Confirm any required manufacturer authorization directly.']
],true)
guide('roofing-rfp',8,'Write a commercial roofing request for proposals','Give every bidder the same information. A short scope sheet can prevent large price differences caused by different assumptions.',[
 ['Describe the site','List the address, roof sections, approximate areas, known materials and available surveys. Separate measured quantities from estimates. Schedule a supervised site visit with the same access for every bidder.'],
 ['Describe the outcome','For a leak investigation, request a diagnosis and separate repair price. For replacement, attach the design professional’s specification and request clearly marked alternatives. Include permit responsibility and warranty expectations.'],
 ['Define a workday','Specify tenant hours, air intake restrictions, access routes, crane limits, overnight weather protection and emergency contacts. Ask for a sample daily update and a plan for unexpected rain.'],
 ['Set a common price format','Ask for a base bid, exclusions, unit rates, allowances, schedule and change approval process. Circulate written answers to all bidders. Require photographs and written approval before extra work proceeds.']
],true)
guide('closeout',8,'Before the final roofing payment','Set closeout terms before signing. Use this checklist alongside the contract and the payment rules for your state.',[
 ['Collect inspection records','Request applicable final permit sign-offs, manufacturer inspection results and a dated list of corrections. Ask your representative to verify completion and photograph each correction.'],
 ['Reconcile the invoice','Compare the signed scope, approved changes and actual unit quantities. Have a local adviser review applicable lien releases, payment deadlines and any retainage before payment.'],
 ['Take delivery of the roof file','Collect the roof plan, installed products, photographs of concealed layers, issued warranties and maintenance instructions. Check the insured building address and owner name.'],
 ['Set the first reminder','Put the next inspection and any required service dates on the building calendar. Give the facility team the leak reporting procedure and after-hours contacts.']
],true)
guide('warehouse-roofs',6,'Warehouse and distribution center roofs','A small leak above a shipping lane can interrupt a whole shift. Plan around inventory, dock access and long drainage paths.',[
 ['Map the building from below','Use column numbers to locate damaged goods or ceiling drips. Mark rack aisles, electrical equipment, conveyors and critical loading lanes on the same floor plan. Water can travel along the deck before appearing inside.'],
 ['Sequence the work by bay','Ask for a daily work map showing which loading doors and trailer spaces must stay clear. Coordinate overhead protection and stock relocation with operations. Reserve an alternate receiving lane before material deliveries.'],
 ['Plan for the largest interruption','Ask the consultant to review drainage zones, overflow routes, deck condition and roof edges. Request a weather shutdown plan and a named person responsible for a watertight end to each shift.']
])
guide('retail-restaurants',6,'Retail plazas and restaurant roofs','A leak above a tenant line can involve the landlord, a restaurant exhaust vendor and several maintenance contracts.',[
 ['Start with the lease map','Match roof areas to suites and list responsibility for grease containment, exhaust fans, signs and rooftop equipment. Check the lease before assigning a repair bill.'],
 ['Separate the trades','A stain near a kitchen may follow rain, equipment cleaning or condensate discharge. Record the timing. Ask a roofer and the mechanical contractor to document their findings separately and agree on compatible materials.'],
 ['Protect public routes','Plan deliveries outside customer peaks. Confirm that pedestrian detours preserve accessible entrances and exits. Give each tenant one contact for odor complaints, water entry and changes to operating hours.']
])
guide('office-roofs',6,'Office buildings and mixed-use properties','Protect air quality and maintain tenant access while roof crews and mechanical contractors share a crowded roof.',[
 ['List the sensitive spaces','Identify outside air intakes, server rooms, conference spaces and tenants with unusual schedules. Ask the mechanical lead to review odor control and ventilation with the roofing contractor.'],
 ['Agree on quiet periods','Request a sample schedule identifying noisy fastener work, staging and deliveries. Arrange critical meetings and events around those periods. Give tenants a daily point of contact.'],
 ['Use one penetration log','Track every cable, duct or equipment change by date and contractor. Require photos, flashing details and any manufacturer approval. Check the log before investigating a recurring stain.']
])
guide('multifamily-roofs',6,'Apartment and multifamily roof planning','For professionally managed multifamily properties, a consistent unit reporting process helps connect scattered complaints to roof sections.',[
 ['Create one reporting channel','Ask residents to report the room, time, weather and visible damage. Respect privacy when collecting photographs. Provide an emergency contact and tell residents to stay clear of wet fixtures and sagging ceilings.'],
 ['Coordinate access and notices','Confirm entry and notice requirements locally. Arrange escorts and language access as needed. Keep exits, accessible paths and designated parking routes available during staging.'],
 ['Budget by building','Group buildings by roof age and construction. Compare repeated repairs against inspection findings for each section. Prioritize active safety risks and displaced residents before cosmetic work.']
])
guide('healthcare-roofs',6,'Hospitals, clinics and senior care facilities','Patient care and ventilation needs can determine which roof sections can be worked on together.',[
 ['Bring the clinical team in early','Have facility leadership, infection prevention, safety and mechanical staff assess the work before bidding. Identify sensitive patient spaces, air intakes, isolation areas and emergency routes.'],
 ['Write down the stop conditions','Ask the project team to set monitoring, containment and escalation procedures. Identify who can pause work in response to dust, odors or water entry. Require an approved response before restarting.'],
 ['Coordinate each shift','Agree on a daily briefing, weather review, handoff and inspection of affected spaces. Ask the clinical lead to confirm that care areas can resume normal use.']
])
guide('schools-and-worship',6,'Schools, houses of worship and community buildings','Plan around occupied calendars, shared decision-making and intermittent use of assembly spaces.',[
 ['Count usable workdays','Block out programs, services, school sessions and events. Subtract time for setup, inspections and cleanup. Ask what happens if bad weather extends work into a scheduled event.'],
 ['Prepare a board decision','Show one annotated roof plan, photographs of the main concerns, cost ranges and the consequence of deferral. Separate time-sensitive stabilization from long-term funding choices.'],
 ['Assign an off-hours contact','A weekend building may sit empty for days after a storm. Assign an authorized person to check accessible interior areas when safe and report water entry immediately.']
])
guide('hotel-roofs',6,'Hotels and hospitality roofs','Coordinate available rooms, event commitments and guest safety before setting a roof work schedule.',[
 ['Map revenue-sensitive areas','Overlay top-floor rooms, ballrooms, kitchens and pool areas on the proposed work zones. Estimate the number of room nights affected per phase and include that cost in bid comparisons.'],
 ['Set a daily release time','Agree when the superintendent will confirm tomorrow’s work zone. Give reservations staff a plan for moving guests and an escalation path if wind shifts noisy work to another wing.'],
 ['Return rooms to inventory','Ask housekeeping and engineering to document odors, moisture and ceiling condition after each phase. Have qualified staff address any hazards before releasing rooms.']
])
guide('manufacturing-roofs',6,'Industrial and manufacturing facilities','Coordinate roofing with production, process exhaust and plant safety procedures.',[
 ['Mark critical production zones','Identify sensitive equipment, process lines, controlled spaces and areas where vibration or debris could interrupt production. Have the site safety lead set visitor and contractor requirements.'],
 ['Check chemical exposure','Give the roof designer information about exhaust and residues. Ask the proposed manufacturer for written compatibility guidance and any limits on coverage near discharge points.'],
 ['Price downtime separately','Ask for both phased work and shutdown-window pricing. Compare the total including lost production, supervision, temporary protection and restart checks.']
])
guide('wind-and-hurricanes',7,'High winds and hurricane preparation','Start before storm season. After a warning, keep staff off the roof and follow local emergency instructions.',[
 ['Review the perimeter','Ask a qualified contractor to document edge metal, corners, roof attachments and equipment securement. Have a design professional check the proposed assembly against local wind requirements when planning replacement.'],
 ['Prepare for interrupted service','Keep a copy of warranties, site plans, current photographs, emergency numbers and insurer instructions available offline. Agree on an alternate contact if power or phone service fails.'],
 ['Control reentry','Wait for clearance from the appropriate authorities and building professionals. Keep people away from damaged areas. Request a professional exterior inspection even when interior finishes appear dry.']
])
guide('hail',7,'What to document after a hailstorm','Hail marks on equipment can help establish where to investigate. Determining roof damage takes a qualified assessment.',[
 ['Make a dated record','Log the location, reported storm time and first signs of water. Save weather reports and safe ground-level photos. Keep original files and older inspection photos for comparison.'],
 ['Request a mapped inspection','Ask the inspector to distinguish weathering, foot traffic and possible impact damage. Request photos keyed to roof sections and an explanation of what further testing would establish.'],
 ['Track notices and invoices','Review deadlines in your insurance policy and roof warranty promptly. Save receipts for emergency protection. Ask the insurer about documentation before permanent repairs when safe to do so.']
],true)
guide('snow-and-ice',7,'Snow and ice on commercial roofs','Drifting can create uneven loads around taller walls, equipment and changes in roof height. Snow depth alone cannot establish a safe load.',[
 ['Prepare a building-specific plan','Have a structural engineer evaluate the building, drift zones and thresholds for action. Identify qualified snow contractors and confirm their methods protect the roof assembly and warranty.'],
 ['Give staff a clear response','If staff see new deflection, hear unusual cracking or suspect structural distress, evacuate the affected area and call emergency services. Keep everyone off the roof.'],
 ['Check after thaw','Ask a professional to inspect drains, flashings and seams after safe access is restored. Record leaks alongside thaw dates and indoor humidity to help distinguish water entry from condensation.']
])
guide('ponding-water',7,'Standing water and heavy rain','Water remaining after a storm can point to blocked drainage, settlement or an issue with roof slope.',[
 ['Record how long water remains','Ask the inspector to map wet areas and note when rainfall ended. Compare the record with the roof manufacturer’s drainage requirements. Avoid using a single time limit for every roof.'],
 ['Check the whole route','Have professionals review drains, strainers, gutters, downspouts and overflow outlets. Ask whether recent additions or landscaping altered discharge. Leave structural and drainage changes to qualified designers.'],
 ['Separate cleaning from redesign','Ask for the cost of restoring existing drainage and a separate evaluation of persistent low areas. Sudden sagging or rising water with signs of distress calls for evacuation and emergency help.']
])
guide('cool-roofs',7,'Cool roofs in hot and mixed climates','A reflective surface can reduce solar heat gain. The value depends on insulation, cooling demand, climate and the condition of the existing assembly.',[
 ['Set a baseline','Collect a year of utility bills and operating hours. Note whether the space is air-conditioned and what insulation is in place. A refrigerated warehouse and an open loading canopy have different economics.'],
 ['Compare aged performance','Ask for rated aged solar reflectance and thermal emittance. Check local energy rules and whether dirt, shade or exhaust will affect performance. Include winter heating effects in estimates.'],
 ['Ask for two comparable models','Have an energy professional hold insulation, occupancy and weather constant while varying roof surface. Compare estimated annual savings with incremental cost and maintenance.']
])
guide('tpo-pvc-epdm',0,'TPO, PVC or EPDM for a low-slope roof?','Compare the entire assembly, including attachment, insulation, cover board and edge details. Membrane type alone cannot predict service life.',[
 ['TPO and PVC','Both use heat-welded seams. Ask how the installer checks weld quality and details corners. For kitchen or industrial exhaust, request written confirmation of compatibility with the actual residues and cleaning products.'],
 ['EPDM','This rubber membrane commonly uses taped seams and is available in large sheets. Ask how seams and penetrations are prepared and protected. Compare surface color options against your energy goals.'],
 ['Ask for a sample detail','Give each bidder the same difficult condition, such as a crowded mechanical curb. Request a drawing, a quality check and a maintenance plan. Check local installer experience and warranty support for the proposed assembly.']
])
guide('coating-or-replacement',0,'Can a coating extend the life of a commercial roof?','Coatings work best on suitable, stable substrates. Determine what lies under the surface before paying for restoration.',[
 ['Check the existing assembly','Request a condition survey, moisture investigation and manufacturer review. Ask which wet or deteriorated areas must be removed, how drainage will be addressed and whether the local code permits the proposed scope.'],
 ['Confirm adhesion','Ask the contractor to document preparation, required test patches and acceptance criteria for your substrate. Obtain written details for seams, penetrations and places where water collects.'],
 ['Define acceptance','Include application records, thickness verification, weather limits, inspection responsibility and future recoating expectations in the contract. Compare these costs with a replacement over the same time period.']
])
guide('metal-roof-leaks',1,'Recurring leaks in a commercial metal roof','The leak can appear far from the entry point. Organize your observations before asking for another sealant repair.',[
 ['Compare weather patterns','Record whether leaks occur in wind-driven rain, during thaw or on dry mornings. Include indoor humidity and process changes. Ask the inspector to consider condensation as well as rain entry.'],
 ['Request detail photographs','Ask a metal roofing specialist to document panel seams, fasteners, closures, transitions and curbs. Request an explanation of how the proposed repair allows the panels to move with temperature changes.'],
 ['Verify material compatibility','Have the contractor check sealants and replacement metals with the panel manufacturer. Ask how the repair affects coatings, corrosion protection and existing warranties.']
])
guide('moisture-surveys',3,'How to read a roof moisture survey','An infrared image shows temperature differences. Ask what evidence connects those differences to wet insulation.',[
 ['Check the method','Ask why the method fits the deck, membrane, insulation and any ballast. Request the survey conditions and areas excluded by equipment, weather or limited access.'],
 ['Look for confirmation','Ask how a qualified professional verified suspected wet and dry locations, obtained warranty approvals for intrusive tests and resealed openings. Request a legend distinguishing observations from confirmed findings.'],
 ['Use ranges for budgeting','Request mapped quantities by roof section and the uncertainty around each boundary. Include a documented unit price for additional material discovered during removal.']
])
guide('portfolio',4,'Prioritize roof spending across a property portfolio','A younger roof above critical equipment can deserve attention before an older roof above storage. Use the same questions at every property.',[
 ['Build a section register','Record building, roof section, area, system, installation year, last inspection, active leaks and warranty expiration. Mark missing information explicitly and assign a person to collect it.'],
 ['Separate urgency from age','Escalate immediate safety issues first. Then rank confirmed deterioration alongside exposure to tenant disruption, inventory loss and downtime. Set an inspection deadline for unknown conditions.'],
 ['Compare annual scenarios','Build a funded plan and a deferred plan. For each deferral, include interim repairs, monitoring, risk and a trigger to revisit the decision. Review after severe weather and each budget cycle.']
])
guide('buying-a-building',5,'Roof due diligence before buying a commercial property','Check transfer conditions early. Some warranties require notice, inspection, repairs or a fee around the sale.',[
 ['Request the seller’s records','Ask for the original roof contract, installed assembly, warranty, change orders, service logs and unresolved claims. Compare the roof plan with additions and tenant equipment.'],
 ['Commission an independent assessment','Ask your consultant to review accessible sections, drainage, leak history and likely capital needs. Identify gaps in access before the due diligence period expires.'],
 ['Confirm the transfer in writing','Ask the issuer for deadlines, required signatures, costs and outstanding corrections. Assign each item in the closing checklist and keep proof of acceptance in the new owner’s records.']
],true)
