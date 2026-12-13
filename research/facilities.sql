-- Run in DuckDB with September 2026 sample in current directory, available at
-- https://github.com/smboy/samgov-dataset-sample/blob/40f850bd9ec4876837b157f2890be34925da9555/opportunities_2026-09_SAMPLE.parquet
-- This measures words in federal buyer notices, not search volume.
WITH matches AS (
    SELECT trim(solicitation_number) AS ref, lower(title) AS title, lower(description) AS body
    FROM 'opportunities_2026-09_SAMPLE.parquet'
    WHERE regexp_matches(lower(title), '\broof(s|ing)?\b|reroof')
      AND type IN ('Presolicitation','Solicitation','Combined Synopsis/Solicitation','Sources Sought')
), projects AS (
    SELECT CASE WHEN ref LIKE '36C25726B0004%' THEN '36C25726B0004' ELSE ref END AS project,
           bool_or(title LIKE '%replac%') AS replacement,
           bool_or(title LIKE '%repair%') AS repair,
           bool_or(body LIKE '%site visit%') AS site_visit
    FROM matches
    WHERE ref NOT IN (
        '1240LT26Q0035', -- housing
        '15b41826Q0000006','19PM0726Q0034','70FBR926Q00000039', -- materials
        '36C24426B0017','36C26127Q0033', -- HVAC
        '75D301-26-Q-79226','75D301-26-Q-79258','SPE7L326T231T' -- mining and vehicle equipment
    )
    GROUP BY 1
)
SELECT (SELECT count(*) FROM matches) AS notices,
       (SELECT count(DISTINCT ref) FROM matches) AS ids,
       count(*) AS project_groups, sum(replacement) AS replacement_titles,
       sum(repair) AS repair_titles, sum(site_visit) AS site_visit_mentions
FROM projects;
