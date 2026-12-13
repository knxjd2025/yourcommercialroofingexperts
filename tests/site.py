from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree
import json

root = Path('public')
urls = set()
titles = set()
descriptions = set()

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
        for k,v in attrs:
            if k in ('href','src') and not v.startswith(('https://','#')):
                assert (root/v.split('#')[0]).exists(), (path, v)
        if tag == 'img':
            assert 'alt' in dict(attrs)

for path in root.glob('*.html'):
    page = Page()
    html = path.read_text()
    page.feed(html)
    assert sum(t=='h1' for t,a in page.tags)==1, path
    canonical, = [a['href'] for t,a in page.tags if a.get('rel')=='canonical']
    assert canonical.endswith('/' if path.stem=='index' else '/'+path.name)
    urls.add(canonical)
    titles.add(html.split('<title>')[1].split('</title>')[0])
    desc, = [a['content'] for t,a in page.tags if a.get('name')=='description']
    descriptions.add(desc)
    data=json.loads(html.split('application/ld+json">')[1].split('</script>')[0])
    assert data['@graph'][0]['url']==canonical
assert len(urls)==len(titles)==len(descriptions)==len(list(root.glob('*.html')))
assert urls=={e.text for e in ElementTree.parse(root/'sitemap.xml').findall('.//{*}loc')}
print(len(urls),'unique pages with matching metadata and local assets')
