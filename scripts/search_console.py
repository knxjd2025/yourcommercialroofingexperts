"""Print a Markdown report with final US web data from Google Search Console.

Run python3 scripts/search_console.py from the checkout. Requires Python 3.10+,
OpenSSL and /dev/fd (Linux CI). No pip dependencies. Supply SEARCH_CONSOLE_KEY
as the full service account JSON via an Actions secret. Enable Search Console
API and give the service account read access to the verified property. Optional
GSC_PROPERTY is a URL prefix ending in / or sc-domain:example.com. The default
is the GitHub Pages project below. Use the project prefix on shared hosts.

The last day is three Pacific calendar days ago to allow for reporting delays.
All dates are inclusive. This script asks for aggregate metrics and page data,
never raw queries. It reads research/keywords.csv and writes only to stdout.
Missing credentials produce a skip note and status 0. A report error returns 1.
"""

import base64
import csv
from datetime import datetime, timedelta
import json
import os
from pathlib import Path
import re
import subprocess
import time
from urllib.error import HTTPError
from urllib.parse import quote, urlencode, urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request
from zoneinfo import ZoneInfo

PROPERTY = 'https://knxjd2025.github.io/yourcommercialroofingexperts/'
KEYWORDS = Path(__file__).resolve().parents[1] / 'research' / 'keywords.csv'
TOKEN_URL = 'https://oauth2.googleapis.com/token'
API = 'https://www.googleapis.com/webmasters/v3/sites/'
SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly'


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def post(url, payload, token=None):
    if token:
        data = json.dumps(payload).encode()
        headers = {'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'}
    else:
        data = urlencode(payload).encode()
        headers = {'Content-Type': 'application/x-www-form-urlencoded'}
    with build_opener(NoRedirect).open(Request(url, data, headers), timeout=30) as response:
        return json.load(response)


def encode(data):
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode('ascii')


def access_token(credentials):
    now = int(time.time())
    claims = {'iss': credentials['client_email'], 'scope': SCOPE, 'aud': TOKEN_URL,
              'iat': now, 'exp': now + 3600}
    message = encode(b'{"alg":"RS256","typ":"JWT"}') + '.' + encode(json.dumps(claims).encode())
    # Feed the signing key and the small assertion through separate pipes.
    # Neither goes to disk, a shell argument or the child environment.
    read_fd, write_fd = os.pipe()
    with os.fdopen(read_fd, 'rb') as pipe:
        with os.fdopen(write_fd, 'wb') as writer:
            if len(message) > 4096:
                raise ValueError
            writer.write(message.encode())
        signature = subprocess.run(
            ['openssl', 'dgst', '-sha256', '-sign', '/dev/stdin', f'/dev/fd/{pipe.fileno()}'],
            input=credentials['private_key'].encode(), capture_output=True, check=True,
            timeout=10, pass_fds=(pipe.fileno(),), env={'PATH': os.defpath}
        ).stdout
    result = post(TOKEN_URL, {
        'grant_type': 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        'assertion': message + '.' + encode(signature)
    })
    if not result.get('access_token'):
        raise ValueError
    return result['access_token']


def catalog():
    with KEYWORDS.open(encoding='utf-8-sig', newline='') as source:
        rows = list(csv.DictReader(source))
    targets = {row['target'] + '.html' for row in rows}
    if not targets or any(not re.fullmatch(r'[a-z0-9-]+\.html', name) for name in targets):
        raise ValueError
    # Search Console accepts RE2 expressions up to 4096 characters.
    phrases = [re.escape(row['keyword'].strip()).replace(r'\ ', ' ') for row in rows]
    pattern = '(?i)(' + '|'.join(phrases) + ')'
    if not all(phrases) or len(pattern) > 4096:
        raise ValueError
    return targets, pattern


def collect(site, token, end, pattern, include_pages=False):
    def read(dimensions, extra=None):
        filters = [{'dimension':'country', 'operator':'equals', 'expression':'usa'}]
        if extra:
            filters.append(extra)
        body = {
            'type': 'web', 'dataState': 'final',
            'startDate': str(end - timedelta(days=27)), 'endDate': str(end),
            'dimensionFilterGroups': [{'filters': filters}],
            'dimensions': dimensions, 'rowLimit': 25000,
        }
        data = post(API + quote(site, safe='') + '/searchAnalytics/query', body, token)
        return data.get('rows', [])

    totals = read([])
    terms = read([], {'dimension':'query', 'operator':'includingRegex', 'expression':pattern})
    pages = read(['page']) if include_pages else []
    return totals[0] if totals else None, terms[0] if terms else None, pages


def metrics(row):
    if not row or not row['impressions']:
        return '— | — | — | —'
    return (f"{row['clicks']:,.0f} | {row['impressions']:,.0f} | "
            f"{row['ctr']:.2%} | {row['position']:.2f}")


def report(site, token, end):
    domain = site.startswith('sc-domain:')
    if domain:
        if not re.fullmatch(r'sc-domain:[a-zA-Z0-9.-]+', site):
            raise ValueError
    elif urlsplit(site).scheme not in ('https', 'http') or not site.endswith('/'):
        raise ValueError
    targets, pattern = catalog()
    prior = end - timedelta(days=28)
    current, tracked, pages = collect(site, token, end, pattern, include_pages=True)
    previous, previous_tracked, _ = collect(site, token, prior, pattern)
    lines = [
        '# Google Search Console · U.S. web search', '',
        f"Current period {end - timedelta(days=27)} through {end}. "
        f"Previous period {prior - timedelta(days=27)} through {prior}.",
        'Dates follow Pacific time. Only finalized data is requested. A dash means no reported impressions.', '',
        '| Searches | Clicks | Impressions | CTR | Average position |',
        '| --- | ---: | ---: | ---: | ---: |',
        f'| All · current | {metrics(current)} |',
        f'| All · previous | {metrics(previous)} |',
        f'| Tracked phrases · current | {metrics(tracked)} |',
        f'| Tracked phrases · previous | {metrics(previous_tracked)} |', '',
        'Tracked searches contain a phrase from the keyword catalog. Google omits anonymized '
        'queries from filtered results. Average positions cannot establish city rankings.', '',
        '## Landing pages to review', '',
        'These target pages averaged worse than third position across all U.S. web searches. '
        'Start with the pages that received the most impressions. Page counts can overlap.', '',
    ]
    if domain:
        prefix = 'https://' + site.removeprefix('sc-domain:') + '/'
    else:
        prefix = site
    allowed = {prefix + name: name for name in targets}
    contenders = [r for r in pages if r['keys'][0] in allowed and r['impressions'] > 0 and r['position'] > 3]
    if not contenders:
        lines.append('No eligible target pages appeared in the reported rows.')
    else:
        lines.extend(['| Page | Clicks | Impressions | CTR | Average position | Suggested review |',
                      '| --- | ---: | ---: | ---: | ---: | --- |'])
        for row in sorted(contenders, key=lambda r: -r['impressions']):
            name = allowed[row['keys'][0]]
            action = ('Check whether the title and opening answer match the search intent.'
                      if row['position'] <= 10 else 'Check topic coverage and links from related guides.')
            lines.append(f'| `{name}` | {metrics(row)} | {action} |')
    if domain:
        lines.extend(['', 'For domain properties, the page list covers HTTPS pages at the domain root.'])
    return '\n'.join(lines)


def main():
    key = os.environ.get('SEARCH_CONSOLE_KEY', '').strip()
    if not key:
        print('# Google Search Console\n\nSkipped because the SEARCH_CONSOLE_KEY secret is unset.')
        return 0
    stage = 'authentication'
    try:
        token = access_token(json.loads(key))
        stage = 'report retrieval'
        end = datetime.now(ZoneInfo('America/Los_Angeles')).date() - timedelta(days=3)
        result = report(os.environ.get('GSC_PROPERTY') or PROPERTY, token, end)
    except Exception as error:
        # API bodies, exception messages and credential data must stay out of CI logs.
        status = f' (HTTP {error.code})' if isinstance(error, HTTPError) else ''
        print(f'# Google Search Console\n\n**Error during {stage}{status}.** '
              'Check the service account, verified property, API access and network availability.')
        return 1
    print(result)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
