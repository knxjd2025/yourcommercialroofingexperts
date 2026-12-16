"""Rebuild cities.csv from two pinned Census data files using the standard library."""
import csv
import hashlib
import io
import sys
from pathlib import Path
from urllib.request import urlopen

BASE = 'https://raw.githubusercontent.com/'
POPS = 'emmamurphy13/Assignment1_Advanced_Data/44eb30416fe250fe0559bbd1c68f44326b850292/raw_data/census/sub-est2025.csv'
GAZ = 'kouverk/square-footage-by-city/686cfe6e2ef2b8cff20025726cacc0afb7493603/2025_Gaz_place_national.txt'
ALIASES = {
    'San Buenaventura (Ventura) city': 'Ventura',
    'Boise City city': 'Boise',
    'Urban Honolulu CDP': 'Honolulu',
    'Athens-Clarke County unified government (balance)': 'Athens',
    'Augusta-Richmond County consolidated government (balance)': 'Augusta',
    'Indianapolis city (balance)': 'Indianapolis',
    'Lexington-Fayette urban county': 'Lexington',
    'Louisville/Jefferson County metro government (balance)': 'Louisville',
    'Macon-Bibb County': 'Macon',
    'Nashville-Davidson metropolitan government (balance)': 'Nashville',
}


def records(source, digest, delimiter=','):
    if len(sys.argv) > 1:
        data = (Path(sys.argv[1]) / Path(source).name).read_bytes()
    else:
        with urlopen(BASE + source, timeout=60) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f'Unexpected SHA-256 for {source}')
    return csv.DictReader(io.StringIO(data.decode('latin1')), delimiter=delimiter)


def select():
    geo = {r['GEOID']: r for r in records(
        GAZ, '15f4977a010cc42308f4d5ddc5e19f26ef63fc035f20745333a14b78aa08d3fa', '|')}
    candidates = {}
    for r in records(POPS, 'e3508f5201465913476d4ddf91740f191f7977c9f2614a2a7e30b5fd22027934'):
        if r['SUMLEV'] == '162':
            candidates.setdefault(r['STATE'], []).append(r)

    selected = []
    for rows in candidates.values():
        ordered = sorted(rows, key=lambda r: (-int(r['POPESTIMATE2025']), r['PLACE']))
        for i, r in enumerate(ordered):
            pop = int(r['POPESTIMATE2025'])
            if i and pop < 100_000:
                break
            point = geo[r['STATE'] + r['PLACE']]
            name = r['NAME']
            if point['NAME'] != name or (point['LSAD'] == '57' and name != 'Urban Honolulu CDP'):
                raise ValueError(f'Unexpected place match for {name}')
            city = ALIASES.get(name, name.removesuffix(' city').removesuffix(' municipality').removesuffix(' town'))
            selected.append((city, point['USPS'], pop, point['INTPTLAT'], point['INTPTLONG']))

    assert len(selected) == len({r[:2] for r in selected}) == 348
    assert len({r[1] for r in selected}) == 51
    assert {r[1] for r in selected if r[2] < 100_000} == {'DE', 'ME', 'VT', 'WV', 'WY'}
    return sorted(selected, key=lambda r: (r[1], r[0]))


if __name__ == '__main__':
    cities = select()
    with Path(__file__).with_suffix('.csv').open('w', encoding='utf-8', newline='') as out:
        writer = csv.writer(out, lineterminator='\n')
        writer.writerow(['city', 'state', 'population', 'latitude', 'longitude'])
        writer.writerows(cities)
