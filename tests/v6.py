"""Run from the repository root after npm run build."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import re

class Tags(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.tags = []
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

root = Path('out')
pages = re.findall('<loc>(.*?)</loc>', (root/'sitemap.xml').read_text())
assert len(set(pages)) == len(pages) == 71
targets = set()
titles = set()
for url in pages:
    path = urlsplit(url).path
    text = (root/path.lstrip('/')/'index.html').read_text()
    tags = Tags(text).tags
    assert [a['href'] for t,a in tags if t=='link' and a.get('rel')=='canonical']==[url],url
    assert sum(t=='h1' for t,a in tags)==1,url
    titles.add(re.search('<title>(.*?)</title>',text)[1])
    assert not any('googlesyndication' in a.get('src','') for t,a in tags),url
    for tag,attrs in tags:
        href=attrs.get('href','') if tag=='a' else attrs.get('src','') if tag=='img' else ''
        if not href.startswith('/'): continue
        dest=root/urlsplit(href).path.lstrip('/')
        assert dest.is_file() or (dest/'index.html').exists(),(url,href)
        if path.startswith('/templates/') and path!='/templates/' and href.startswith('/?'):
            targets.add(href)
assert len(titles)==len(pages)
assert targets=={'/?resume='+str(i) for i in range(24)}|{'/?portfolio='+str(i) for i in range(32)}
print('71 distinct titles and canonicals, local links, images, headings and 56 editor targets passed')
