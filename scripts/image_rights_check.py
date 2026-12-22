"""Validate visible image identity, owner-confirmed rights metadata and year rollover source."""
from pathlib import Path
from urllib.parse import urljoin
from html.parser import HTMLParser
from collections import defaultdict
import json, re, hashlib, struct, xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parent.parent
BASE='https://dultenrichard.github.io/dultenrichard/'
PREVIEW='https://dultenrichard.github.io/dulten-studio/'
RIGHTS=BASE+'legal.html#image-licensing'
REQUEST=BASE+'legal.html#image-permissions'

class Page(HTMLParser):
 def __init__(self,text):
  super().__init__();self.img=[];self.schema=[];self.ids=set();self.in_schema=False;self.buffer=[];self.year=False;self.scripts=[];self.feed(text);self.close()
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='img' and a.get('src'):self.img.append(a['src'])
  if 'id' in a:self.ids.add(a['id'])
  if tag=='script' and a.get('src'):self.scripts.append(a['src'])
  if tag=='script' and a.get('type')=='application/ld+json':self.in_schema=True;self.buffer=[]
  if 'data-copyright-year' in a:self.year=True
 def handle_data(self,data):
  if self.in_schema:self.buffer.append(data)
 def handle_endtag(self,tag):
  if tag=='script' and self.in_schema:self.schema.append(json.loads(''.join(self.buffer)));self.in_schema=False

def nodes(v):
 if isinstance(v,dict):
  yield v
  for child in v.values():yield from nodes(child)
 elif isinstance(v,list):
  for child in v:yield from nodes(child)

def xmp_file(file):
 b=file.read_bytes()
 assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'
 i=12
 while i<len(b):
  n=struct.unpack('<I',b[i+4:i+8])[0]
  if b[i:i+4]==b'XMP ':return ET.fromstring(b[i+8:i+8+n])
  i+=8+n+(n%2)
 raise AssertionError(f'{file}: missing XMP')

def main():
 data=json.loads((ROOT/'asset-register.json').read_text())
 records={r['file']:r for r in data['assets']}
 errors=[]
 count=0
 def expect(test,message):
  if not test:errors.append(message)
 for file in sorted(ROOT.rglob('*.html')):
  if any(p.startswith('.') or p in ('node_modules','test-results','playwright-report','_site') for p in file.relative_to(ROOT).parts):continue
  rel=file.relative_to(ROOT).as_posix()
  page=Page(file.read_text())
  if page.year:expect(any(Path(src).name=='copyright.js' for src in page.scripts),f'{rel}: missing copyright rollover script')
  if not page.img:continue
  images=[x for schema in page.schema for x in nodes(schema) if x.get('@type')=='ImageObject']
  # Preview and live page each point at their own actually displayed image path.
  candidate=PREVIEW if any(x.get('contentUrl','').startswith(PREVIEW) for x in images) else BASE
  expected={urljoin(candidate+rel,src): (file.parent/src).resolve().relative_to(ROOT).as_posix() for src in page.img}
  for url,path in expected.items():
   if path not in records:continue
   matches=[x for x in images if x.get('contentUrl')==url];count+=1
   expect(len(matches)==1,f'{rel}: expected one ImageObject for {path}')
   if len(matches)!=1:continue
   img=matches[0];record=records[path]
   expect(img.get('creator',{}).get('name')==record['creator'],f'{rel}: incorrect creator for {path}')
   expect(img.get('creditText')==record['credit'],f'{rel}: incorrect credit for {path}')
   expect(img.get('license')==RIGHTS and img.get('acquireLicensePage')==REQUEST,f'{rel}: incorrect rights/request links for {path}')
   expect(img.get('copyrightNotice')==record.get('copyright_notice'),f'{rel}: incorrect or unsupported copyright owner for {path}')
 for path,record in records.items():
  b=(ROOT/path).read_bytes();sha=hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
  expect(sha==record['webp_git_blob_sha'],f'{path}: asset register digest differs from image')
  root=xmp_file(ROOT/path)
  ns={'rdf':'http://www.w3.org/1999/02/22-rdf-syntax-ns#','dc':'http://purl.org/dc/elements/1.1/','rights':'http://ns.adobe.com/xap/1.0/rights/','plus':'http://ns.useplus.org/ldf/xmp/1.0/','photoshop':'http://ns.adobe.com/photoshop/1.0/'}
  expect(root.findtext('.//dc:creator/rdf:Seq/rdf:li',namespaces=ns)==record['creator'],f'{path}: XMP creator mismatch')
  expect(root.findtext('.//dc:rights/rdf:Alt/rdf:li',namespaces=ns)==record.get('copyright_notice'),f'{path}: XMP copyright mismatch')
  expect(root.findtext('.//rights:WebStatement',namespaces=ns)==RIGHTS,f'{path}: XMP rights URL mismatch')
  expect(root.findtext('.//plus:LicensorURL',namespaces=ns)==REQUEST,f'{path}: XMP licence request URL mismatch')
 page=Page((ROOT/'legal.html').read_text())
 expect({'image-licensing','image-permissions'}.issubset(page.ids),'Rights terms and permission request anchors missing')
 expect(count==5,f'Expected five inline image placements, found {count}')
 print(f'Image rights audit: {count} image placements, {len(records)} embedded metadata records, {len(errors)} errors.')
 for e in errors:print(e)
 raise SystemExit(bool(errors))
if __name__=='__main__':main()
