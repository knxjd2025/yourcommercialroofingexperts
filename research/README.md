## Search evidence and limits

The 20 questions are editorial priorities for commercial building owners and managers. We based them on the language in roofing search reports, questions that recur on contractor sites and decisions that can change which roofer a manager calls. The sources cannot identify the searcher’s job, establish a national top 20 or tell us how many searches result in a hire.

- **Utah.** [Rooval Roofing’s public Google Search Console export](https://github.com/roovalroofing1-png/rooval-roofing-seo/tree/4a2a35bfc8f07803469c9c39f2eb31069383ba2d/research/gsc-exports/2026-07-13) includes 797 rows in Queries.csv for June 14 through July 11, 2026, per Chart.csv and Filters.csv. Filtering the query text for “commercial” returned 10 rows with 87 impressions and zero clicks. “Commercial roofers near me” accounted for 65 impressions and “commercial roofing near me” for six. Impressions count appearances of that website in search results. They cannot measure national search volume.
- **Florida.** A [Titan Roofing of Florida Search Console report](https://github.com/rtm-seo/titan-roofing-2026/blob/8f920f633595121929aa070434a980261cfc0c3a/index.html#L237-L256) covering September 2025 through September 2026 lists “commercial roofing” alongside general searches for inspections, replacement and emergency repair. The [same report](https://github.com/rtm-seo/titan-roofing-2026/blob/8f920f633595121929aa070434a980261cfc0c3a/index.html#L323) records “commercial roofing titusville fl”. This supports a local search pattern in a second market. We kept the two markets and reporting periods separate.

| Decision | Examples in the Utah export | What the blog should help a reader do |
| --- | --- | --- |
| Find someone local | commercial roofers near me, provo utah commercial roofing contractor | Confirm travel area, service capability and a comparable job. |
| Match the system | flat roofing companies near me, tpo roofing contractors near me, epdm roofing lindon | Identify the roof and check the contractor's repair experience and warranty authorization. |
| Control disruption | who to call for roof leak, emergency roof leak repair near me | Confirm dispatch, temporary protection and what a callback costs. |
| Choose the next step | flat roof replacement salt lake city, roof inspection services orem | Ask for a report, compare repair and replacement scopes, and check exclusions. |

Only the first row of examples explicitly says “commercial”. Other examples can include residential searches. Use them as language cues and state the commercial context in the article. Once the site has its own Search Console data, review queries by landing page, distinguish impressions from clicks and update these priorities.

## Buyer language and topic selection

We cross-checked the two search reports against [12 FAQ source files from eight commercial roofing businesses](faq.md) and the [September 2026 sample of SAM.gov opportunities](https://github.com/smboy/samgov-dataset-sample/blob/40f850bd9ec4876837b157f2890be34925da9555/opportunities_2026-09_SAMPLE.parquet). The [DuckDB query](facilities.sql) screens titles and notice types, removes off-topic solicitations and groups amendments. The sample had 94 matching notices, 50 distinct solicitation identifiers and 39 retained project groups. Of these, 22 mentioned replacement in their titles, seven mentioned repair and 20 mentioned a site visit in the description, including mentions of no visit. Categories can overlap. Public facilities illustrate buyer needs but do not represent the whole private commercial market.

We chose questions where a fuller answer can change the decision. The sequence follows four owner tasks. A placement does not imply a frequency rank. We included the following adjacent due diligence questions even where a search report did not record the exact phrase.

| Owner task | Five decisions covered | Why it made the list |
| --- | --- | --- |
| Choose a company | Local service, license and insurance, references, coverage across properties, manufacturer authorization | Location and service area recur in the search reports. Hiring decisions also depend on legal eligibility and similar experience. |
| Arrange service | Emergency dispatch, leak diagnosis, inspection deliverables, maintenance frequency, storm repairs | Repair and inspection queries need different callbacks. Service FAQs distinguish temporary response from continuing work. |
| Compare costs | Replacement budget, leak repair pricing, bid count, written scope, unusually low bids | A price alone can obscure exclusions. Institutional buyers requested site visits and work beyond the membrane itself. |
| Approve work | Repair or replace, coat or recover, system experience, occupied schedules, separate warranties | Contractors address these decisions repeatedly. Actual bid requests illustrate constraints on equipment, access and warranties. |

Each post has original owner guidance. Named examples link to the relevant notice and describe only that buyer’s request. No company in the research was scored or recommended. Dollar examples illustrate calculations, not typical local pricing.

## Ongoing measurement

The [nationwide plan](seo-plan.md) connects [24 target phrases](keywords.csv) to the [city selection](cities.md), the [seasonal planning method](climate.md) and [weekly position reports](keywords.md). Separate source evidence from site-specific measurements when interpreting results.
