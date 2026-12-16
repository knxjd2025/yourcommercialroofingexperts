"""Regenerate climate.json from cities.csv and pinned NOAA station normals."""
import csv
import gzip
import hashlib
import json
import math
from pathlib import Path
import re
import shutil
import sqlite3
import sys
import tempfile
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
COMMIT = '0467452b8250845d25650a7e8e22be7f534da486'
URL = f'https://raw.githubusercontent.com/josephbcasey/NOAA-normals-data/{COMMIT}/NOAA_1991_2020_filtered.db.gz'
SHA256 = '203d13361bb428a3d0c38c9d144a3f6715885ba2a2bcf2c4ea2f0b6aac2c6592'
MONTH_ENDS = ('01-31', '02-28', '03-31', '04-30', '05-31', '06-30',
              '07-31', '08-31', '09-30', '10-31', '11-30', '12-31')


def load_stations(database):
    """Keep complete month-end series from US cooperative and WBAN stations."""
    conn = sqlite3.connect(f'{database.as_uri()}?mode=ro&immutable=1', uri=True)
    conn.execute('PRAGMA trusted_schema=OFF')
    rows = conn.execute("""
        SELECT station, latitude, longitude, location, date, ytd_prcp_normal
        FROM stations JOIN normals USING(station)
        WHERE (station LIKE 'USC%' OR station LIKE 'USW%')
          AND date IN (?,?,?,?,?,?,?,?,?,?,?,?)
          AND typeof(ytd_prcp_normal) IN ('integer','real')
        ORDER BY station, date
    """, MONTH_ENDS)
    series = {}
    for code, lat, lon, label, day, ytd in rows:
        series.setdefault((code, lat, lon, label), {})[day] = round(ytd * 100)
    conn.close()
    stations = []
    for (code, lat, lon, label), values in series.items():
        location = re.fullmatch(r'(.+), ([A-Z]{2}) US', label)
        if not (location and -90 <= lat <= 90 and -180 <= lon <= 180
                and values.keys() == set(MONTH_ENDS)):
            continue
        sums = [0] + [values[day] for day in MONTH_ENDS]
        monthly = [(end - start) / 100 for start, end in zip(sums, sums[1:])]
        if min(monthly) >= 0 and sums[-1] > 0:
            stations.append((lat, lon, code, *location.groups(), monthly))
    return stations


def distance(lat, lon, a, b):
    """Great-circle distance in statute miles on a mean-radius Earth."""
    x = math.sin(math.radians(a - lat) / 2) ** 2
    y = math.cos(math.radians(lat)) * math.cos(math.radians(a))
    z = math.sin(math.radians(b - lon) / 2) ** 2
    return 2 * 3958.76 * math.asin(math.sqrt(min(1, x + y * z)))


def match(stations):
    data = {}
    with (ROOT / 'cities.csv').open(encoding='utf-8', newline='') as f:
        for city in csv.DictReader(f):
            key = city['city'] + ',' + city['state']
            lat, lon = float(city['latitude']), float(city['longitude'])
            if key in data or not (-90 <= lat <= 90 and -180 <= lon <= 180):
                raise ValueError(key)
            # The Census point for San Francisco lies offshore. Use the NOAA
            # downtown station directly and leave the distance unspecified.
            if key == 'San Francisco,CA':
                match = next((row for row in stations if row[2] == 'USW00023272'), None)
                if match:
                    _, _, code, name, state, monthly = match
                    data[key] = dict(station=code, name=name, state=state,
                                     miles=None, monthly=monthly)
                else:
                    print(f'No eligible station for {key}')
                continue
            # Half a degree of latitude exceeds 25 miles at every longitude.
            candidates = ((distance(lat, lon, a, b), code, name, state, monthly)
                          for a, b, code, name, state, monthly in stations
                          if abs(a - lat) <= 0.5)
            nearest = min(candidates, default=None)
            if not nearest or nearest[0] > 25:
                print(f'No eligible station for {key}')
                continue
            miles, code, name, state, monthly = nearest
            data[key] = dict(station=code, name=name, state=state,
                             miles=round(miles, 1), monthly=monthly)
    return data


def main():
    with tempfile.TemporaryDirectory() as tmp:
        if len(sys.argv) > 1:
            archive = Path(sys.argv[1])
        else:
            archive = Path(tmp) / 'daily.db.gz'
            with urlopen(URL, timeout=120) as src, archive.open('wb') as dest:
                shutil.copyfileobj(src, dest)
        digest = hashlib.sha256()
        with archive.open('rb') as f:
            for chunk in iter(lambda: f.read(1024 * 1024), b''):
                digest.update(chunk)
        if digest.hexdigest() != SHA256:
            raise ValueError('Expected the pinned climate archive. See climate.md.')
        database = Path(tmp) / 'daily.db'
        with gzip.open(archive, 'rb') as src, database.open('wb') as dest:
            shutil.copyfileobj(src, dest)
        stations = load_stations(database)
        data = match(stations)
    if not data:
        raise ValueError('No qualifying stations')
    lines = [f'  {json.dumps(key)}: {json.dumps(data[key])}' for key in sorted(data)]
    (ROOT / 'climate.json').write_text('{\n' + ',\n'.join(lines) + '\n}\n', encoding='utf-8')
    print(f'{len(stations)} eligible stations. {len(data)} matched places.')


if __name__ == '__main__':
    main()
