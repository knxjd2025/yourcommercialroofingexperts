"""Check scheduling and feed behavior with disposable content. No public writes."""
import datetime as dt
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
import brief

def denied(fn, message):
    try:
        fn()
    except ValueError as exc:
        assert message in str(exc),str(exc)
        return
    raise AssertionError(message)

def basic():
    one=dict(slug='example-short-guide',title='Sample owner question',category='Service',
             dek='Sample description',guide='active-leak',intro=['This is a test.'],
             sections=[dict(heading='Example',paragraphs=['Words for this test ' * 150]),
                       dict(heading='A check',paragraphs=['Verify this result.'])],
             checklist=['A','B','C'],email=dict(subject='Service & timing',preheader='Local test',
               opening='Owners & managers',question='What else?',cta='Read it',takeaway='Check two things.'))
    two=dict(one,slug='still-private',title='Wait one more week')
    settings=dict(start='2026-12-22',first=1,enabled=True,signup='https://example.invalid/signup',
                  checks={k:True for k in brief.CHECKS})
    payload=brief.pack([one,two])
    draft=dict(id=11,draft=True,published_at=None,body='Queue\r\n```roof-brief\r\n'+payload.decode()+'\r\n```')
    assert brief.draft_payload(draft,11)==payload
    for change in [dict(id=22),dict(draft=False),dict(published_at='now')]:
        denied(lambda:brief.draft_payload(dict(draft,**change),11),'unpublished')
    denied(lambda:brief.draft_payload(dict(draft,body=''),11),'one editorial')
    settings['queue_sha256']=sha256(payload).hexdigest()
    due=dt.datetime(2026,12,22,13,tzinfo=dt.timezone.utc)
    def schedule(now=due,issued=None,config=settings,queue=payload):
        return brief.evaluate(config,issued or [],now,queue)
    assert schedule(config=dict(settings,enabled=False))[0]=='paused'
    for key in brief.CHECKS:
        checks=dict(settings['checks'])
        checks[key]=False
        denied(lambda:schedule(config=dict(settings,checks=checks)), 'Kynex')
    denied(lambda:schedule(queue=b'tampered'),'reviewed')
    denied(lambda:schedule(config=dict(settings,signup='javascript:alert(1)')),'signup')
    denied(lambda:schedule(due+dt.timedelta(minutes=90)),'cutoff')
    assert schedule(due-dt.timedelta(minutes=1))[0]=='not due'
    assert schedule(due+dt.timedelta(days=1))[0]=='not due'
    next_date=due+dt.timedelta(weeks=1)
    denied(lambda:schedule(next_date),'missed')
    state,row=schedule()
    assert state=='new' and row['date']=='2026-12-22T08:00:00-05:00'
    assert schedule(issued=[row])[0]=='already staged'
    denied(lambda:schedule(due+dt.timedelta(hours=2),[row]),'cutoff')
    assert schedule(next_date,[row])[1]['id']=='ycre-weekly-002'
    summer=dt.datetime(2027,7,6,12,tzinfo=dt.timezone.utc)
    assert schedule(summer,config=dict(settings,start='2027-07-06'))[1]['date'].endswith('08:00:00-04:00')
    return [row],settings

def check_feed(folder, latest):
    xml=(folder/'public/roof-brief.xml').read_bytes()
    items=ET.fromstring(xml).findall('./channel/item')
    assert len(items)==1
    item=items[0]
    assert item.findtext('guid')==latest['id']
    assert item.findtext('title')==latest['email']['subject']
    assert item.findtext('description')==latest['email']['preheader']
    href=item.findtext('link')
    assert href.startswith('https://') and href.endswith('/'+latest['slug']+'.html')
    body=item.findtext('{http://purl.org/rss/1.0/modules/content/}encoded')
    assert body.count(href)==1 and 'href="' +href+'"' in body
    assert not any(x in body for x in ['HOLD', 'Private sample','{{','@example.invalid'])
    for name in ('the-roof-brief',latest['slug']):
        content=(folder/'public'/(name+'.html')).read_text()
        assert 'noindex' not in content and 'Private preview' not in content
    return xml

def copy_site(work):
    for name in ('public','src','research'):
        shutil.copytree(ROOT/name,work/name)
    return work

def render(work,settings,rows):
    (work/brief.SETTINGS).write_text(json.dumps(settings))
    (work/brief.RELEASES).write_text(json.dumps(rows))
    subprocess.run(['node','src/build.mjs'],cwd=work,check=True,stdout=subprocess.DEVNULL)
    return check_feed(work,rows[-1])

if __name__=='__main__':
    rows,settings=basic()
    with TemporaryDirectory() as tmp:
        work=copy_site(Path(tmp))
        feed=render(work,settings,rows)
        assert feed==render(work,settings,rows)
        assert not (work/'public/still-private.html').exists()
        assert 'still-private' not in (work/'public/search-index.js').read_text()
    print('Schedule, DST, hold, digest, missing slot, single-item RSS and reruns passed')
