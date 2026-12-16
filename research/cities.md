# City coverage and population

[cities.csv](cities.csv) contains 348 distinct city and state pairs covering all 50 states and the District of Columbia. Population means the estimated number of residents on July 1, 2025, within the Census place. A population threshold provides a reproducible way to select places. It says nothing about contractor availability, commercial roof area or search demand.

## Source files

- **Population.** U.S. Census Bureau [Population Estimates Program, Vintage 2025, city and town totals](https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/cities/totals/). The [pinned copy of sub-est2025.csv](https://github.com/emmamurphy13/Assignment1_Advanced_Data/blob/44eb30416fe250fe0559bbd1c68f44326b850292/raw_data/census/sub-est2025.csv) used here has the same SHA-256 digest as [a second copy from the same researcher](https://github.com/emmamurphy13/Assignment2_Advanced_Data/blob/7ae5fe768439371f5a94046a6cb36a96b05281a2/raw_data/census/sub-est2025.csv).
- **Places and coordinates.** U.S. Census Bureau [2025 National Places Gazetteer](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/2025_Gaz_place_national.zip). The [pinned copy of the extracted file](https://github.com/kouverk/square-footage-by-city/blob/686cfe6e2ef2b8cff20025726cacc0afb7493603/2025_Gaz_place_national.txt) has the same SHA-256 digest as [another public copy](https://github.com/LoganRosell/data_eng_pedestrian_project/blob/820c045e7f3a1d19297a223b7801d53c246dfa46/data_sources/2025_Gaz_place_national.txt).

The working environment blocked direct Census downloads. These checks establish agreement between published copies. Direct verification against Census-hosted files remains outstanding.

## Selection

1. Use only the 19,483 whole-place records with `SUMLEV=162` in the population file. This excludes separate state, county, county subdivision, partial-place and consolidated government totals. Keep the balance named in the place record where applicable to avoid counting an overlapping consolidated government twice.
2. Keep all 343 places at or above 100,000 residents by `POPESTIMATE2025`. Urban Honolulu, Hawaii is the sole Census-designated place in the selection. This is a coverage exception for Hawaii, which has no incorporated places in the file.
3. In each remaining state, add its most populous eligible place, breaking any tie by the lowest Census place code. These are Wilmington, DE (73,512), Portland, ME (69,911), Burlington, VT (44,019), Charleston, WV (46,117) and Cheyenne, WY (66,507).
4. Concatenate the two-digit state and five-digit place codes, preserving leading zeros. Join this key to Gazetteer `GEOID` and verify the original names match. Take the state abbreviation from `USPS` and the internal point in decimal degrees from `INTPTLAT` and `INTPTLONG`. An internal point can be far from the business district, especially in coastal jurisdictions. For example, San Francisco includes offshore islands. These coordinates are geographic reference points only.
5. Strip terminal legal designations such as city, municipality and town. The explicit aliases in [cities.py](cities.py) shorten the display names to Honolulu, Athens, Augusta, Macon, Indianapolis, Lexington, Louisville, Nashville, Boise and Ventura. They leave the underlying Census geography and population unchanged. Sort by state code and city name.

## Reproduction

Run `python3 research/cities.py` from the repository root with Python 3.9 or newer. The script uses the standard library, verifies both input SHA-256 digests before processing and rewrites only `research/cities.csv`. For offline use, run `python3 research/cities.py /path/to/files` with both extracted source files named as above. The generated CSV has the header `city,state,population,latitude,longitude` and SHA-256 `4807aff60ddb6970834dc6416fb17735b0ab08214bc0478f4d0a1835f6f446b7`.
