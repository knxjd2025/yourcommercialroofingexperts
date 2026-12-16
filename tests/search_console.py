"""Run python3 tests/search_console.py offline. No Google credentials required."""

import base64
from contextlib import redirect_stdout
from datetime import date
from importlib.util import module_from_spec, spec_from_file_location
import io
import json
from pathlib import Path
import os
import subprocess
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

spec = spec_from_file_location('gsc', Path(__file__).resolve().parents[1] / 'scripts/search_console.py')
gsc = module_from_spec(spec)
spec.loader.exec_module(gsc)


class ReportTests(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, {'SEARCH_CONSOLE_KEY': '', 'GSC_PROPERTY': ''})
        env.start()
        self.addCleanup(env.stop)
        mock = patch.object(gsc, 'post')
        self.post = mock.start()
        self.addCleanup(mock.stop)

    def run_script(self):
        with redirect_stdout(io.StringIO()) as output:
            code = gsc.main()
        return code, output.getvalue()

    def test_skip(self):
        code, message = self.run_script()
        self.assertEqual(code, 0)
        self.assertIn('Skipped', message)
        self.post.assert_not_called()

    def test_error_redaction(self):
        os.environ['SEARCH_CONSOLE_KEY'] = 'damaged private data'
        code, message = self.run_script()
        self.assertEqual(code, 1)
        self.assertNotIn('private data', message)
        self.post.assert_not_called()
        os.environ['SEARCH_CONSOLE_KEY'] = '{}'
        self.post.side_effect = HTTPError('private-url', 403, 'private-message', {}, None)
        with patch.object(gsc, 'access_token', return_value='private-token'):
            code, message = self.run_script()
        self.assertEqual(code, 1)
        self.assertIn('403', message)
        self.assertNotIn('private', message)

    def test_sign_without_live_credentials(self):
        # Exercise OpenSSL with a throwaway key held only in memory.
        ephemeral = subprocess.check_output(
            ['openssl','genrsa','2048'], stderr=subprocess.DEVNULL).decode()
        self.post.return_value = {'access_token': 'sample'}
        self.assertEqual(gsc.access_token({
            'client_email': 'unit-test@example.invalid', 'private_key': ephemeral
        }), 'sample')
        endpoint, form = self.post.call_args.args
        self.assertEqual(endpoint, gsc.TOKEN_URL)
        header, payload, signature = form['assertion'].split('.')
        claims = json.loads(base64.urlsafe_b64decode(payload+'=='))
        self.assertEqual(claims['scope'], 'https://www.googleapis.com/auth/webmasters.readonly')
        self.assertEqual(claims['aud'], gsc.TOKEN_URL)
        self.assertEqual(len(base64.urlsafe_b64decode(signature+'==')), 256)

    def test_final_us_windows_and_opportunities(self):
        def row(name, position, impressions):
            return dict(keys=[gsc.PROPERTY + name], clicks=1, impressions=impressions,
                        ctr=.05, position=position)
        pages = [
            row('commercial-roof-repair-cost.html', 5.1, 20),
            row('roof-license-insurance.html', 13.1, 300),
            row('compare-quotes.html', 3.0, 900),
            row('roofing-rfp.html', 5.0, 0),
            row('private-page.html?private=1', 4.0, 30)
        ]
        self.post.side_effect = [
            {'rows':[pages[0]]}, {'rows':[pages[1]]}, {'rows':pages}, {}, {}
        ]
        report = gsc.report(gsc.PROPERTY, 'private-token', date(2026,3,1))
        self.assertIn('2026-02-02 through 2026-03-01', report)
        self.assertIn('2026-01-05 through 2026-02-01', report)
        self.assertIn('All · previous | —', report)
        self.assertIn('Tracked phrases · current | 1 | 300', report)
        self.assertNotIn('private', report)
        self.assertLess(report.index('roof-license-insurance.html'), report.index('commercial-roof-repair-cost.html'))
        self.assertNotIn('compare-quotes.html', report)
        self.assertNotIn('roofing-rfp.html', report)
        for call in self.post.call_args_list:
            url, data, token = call.args
            self.assertTrue(url.startswith(gsc.API + 'https%3A%2F%2F'))
            self.assertEqual(data['type'], 'web')
            self.assertEqual(data['dataState'], 'final')
            self.assertNotIn('query',data['dimensions'])
            self.assertEqual(data['dimensionFilterGroups'][0]['filters'][0],
                             {'dimension':'country','operator':'equals','expression':'usa'})

    def test_optional_domain(self):
        self.post.return_value = {}
        os.environ.update(SEARCH_CONSOLE_KEY='{}', GSC_PROPERTY='sc-domain:example.com')
        with patch.object(gsc, 'access_token', return_value='sample'):
            code, report = self.run_script()
        self.assertEqual(code, 0)
        self.assertIn('No eligible', report)
        self.assertIn('sc-domain%3Aexample.com', self.post.call_args.args[0])


if __name__ == '__main__':
    unittest.main()
