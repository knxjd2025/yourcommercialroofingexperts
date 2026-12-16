"""Verify direct CSV import and error handling with no real requests or credentials."""
from contextlib import redirect_stdout
from datetime import date
from io import StringIO, BytesIO
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1] / 'scripts'))
import measure

with TemporaryDirectory() as tmp, patch.object(measure,'build_opener') as opener:
    os.chdir(tmp)
    url = 'https://example.invalid/export?private-value'
    with patch.dict(os.environ, RANK_FEED_URL=url), redirect_stdout(StringIO()) as out:
        response = BytesIO(('date,city,state,keyword,position\n'
                          f'{date.today()},Charlotte,NC,compare commercial roofing quotes,4\n').encode())
        response.status=200
        opener.return_value.open.return_value=response
        measure.main()
        assert json.loads(Path('.reports/priorities.json').read_text())==['compare-quotes']
        assert not Path('.reports/observations.csv').exists()
        opener.return_value.open.side_effect=OSError(url)
        measure.main()
        assert Path('.reports/feed-failure.md').exists()
        assert json.loads(Path('.reports/priorities.json').read_text())==[]
        assert 'private-value' not in out.getvalue()
    try:
        measure.snapshot('http://example.invalid',tmp)
        raise AssertionError
    except ValueError:
        pass
print('Optional ranking feed, fallback and secret redaction passed')
