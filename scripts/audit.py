from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
root=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
 def __init__(self):
  super().__init__(); self.ids=set(); self.links=[]; self.errors=[]; self.noindex=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:
   if a['id'] in self.ids: self.errors.append('duplicate ID '+a['id'])
   self.ids.add(a['id'])
  if tag=='img' and 'alt' not in a: self.errors.append('missing image alt')
  if tag=='meta' and a.get('name')=='robots' and 'noindex' in a.get('content',''): self.noindex=True
  for k in ('href','src'):
   if k in a: self.links.append(a[k])
pages={}
for f in root.rglob('*.html'):
 if '.git' in f.parts or 'node_modules' in f.parts: continue
 p=Page(); p.feed(f.read_text()); pages[f.resolve()]=p
errors=[]
for f,p in pages.items():
 errors += [str(f.relative_to(root))+': '+e for e in p.errors]
 if not p.noindex: errors.append(str(f.relative_to(root))+': missing noindex')
 for link in p.links:
  u=urlsplit(link)
  if u.scheme or u.netloc: continue
  dest=(f.parent/unquote(u.path)).resolve() if u.path else f
  if not dest.exists(): errors.append(f'{f.name}: missing {link}')
  elif u.fragment and dest in pages and u.fragment not in pages[dest].ids: errors.append(f'{f.name}: missing anchor {link}')
print(f'Checked {len(pages)} HTML files')
if errors: raise SystemExit('\n'.join(errors))
print('Local link, ID, alt and noindex checks passed')
