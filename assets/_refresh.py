"""Refresh only public episode and long-form video data. No credentials needed."""
import argparse, datetime, email.utils, json, os, re, sys, tempfile, time
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET
ROOT = Path(__file__).resolve().parent
CHANNEL = 'UCWu31WO9uuyWJc2DlSvS_tw'
YOUTUBE = 'https://www.youtube.com/feeds/videos.xml?playlist_id=UULF'+CHANNEL[2:]
PODCAST = 'https://anchor.fm/s/112867974/podcast/rss'
APPLE = 'https://podcasts.apple.com/gb/podcast/second-wind/id1896755899'

def getxml(url,fixture):
    if fixture is not None:
        return ET.parse(fixture).getroot()
    for attempt in range(3):
        try:
            req=Request(url,headers={'User-Agent':'JohnTalksAbout/1.1 feed refresh','Accept':'application/atom+xml, application/rss+xml, application/xml'})
            with urlopen(req,timeout=20) as r:
                if not r.geturl().startswith('https://'):raise ValueError('Feed must use HTTPS')
                return ET.fromstring(r.read(8000000))
        except Exception:
            if attempt==2:raise
            time.sleep(3+6*attempt)

def duration(value):
    n=0
    for t in value.split(':'):n=60*n+int(t)
    if not 0<n<86400:raise ValueError('Unexpected duration')
    return n

def videos(old,feed):
    if feed.findtext('{*}channelId')!=CHANNEL:raise ValueError('Wrong channel')
    rows=[]
    for e in feed.findall('{*}entry')[:6]:
        vid=e.findtext('{*}videoId','')
        if not re.fullmatch(r'[a-zA-Z0-9_-]{11}',vid):raise ValueError('Bad ID')
        prev=next((v for v in old if v['id']==vid),{})
        published=datetime.date.fromisoformat(e.findtext('{*}published')[:10])
        item=dict(id=vid,title=e.findtext('{*}title','').strip(),date=str(published),length=prev.get('length',''))
        if not (ROOT/(vid+'.webp')).is_file():item['thumbnail']='https://i.ytimg.com/vi/'+vid+'/hqdefault.jpg'
        rows.append(item)
    return rows

def episodes(old,feed):
    if (feed.findtext('channel/title') or '').strip().upper()!='SECOND WIND':raise ValueError('Wrong show')
    items=feed.findall('channel/item')
    rows=[]
    for e in items[:5]:
        url=e.find('enclosure').attrib['url']
        p=urlparse(url)
        if p.scheme!='https' or p.hostname not in ('anchor.fm','podcasters.spotify.com','creators.spotify.com','d3ctxlq1ktw2nl.cloudfront.net'):
            raise ValueError('Unrecognised audio source')
        when=email.utils.parsedate_to_datetime(e.findtext('pubDate')).date()
        apple=next((x['apple'] for x in old if x['url']==url),APPLE)
        rows.append(dict(title=e.findtext('title','').strip(),date=str(when),duration=duration(e.findtext('{*}duration','0')),url=url,apple=apple))
    return rows,len(items)

def refresh(path,fixtures=None,check=False):
    before=path.read_text()
    old=json.loads(before.split('=',1)[1].strip().removesuffix(';'))
    result=old.copy()
    issues=[]
    for section,url,xml,key,minimum in [('videos',YOUTUBE,'longform.xml','id',6),('episodes',PODCAST,'podcast.xml','url',5)]:
        try:
            feed=getxml(url,fixtures/xml if fixtures else None)
            if section=='videos':rows=videos(old[section],feed)
            else:rows,count=episodes(old[section],feed)
            if len(rows)<minimum or len(set(r[key] for r in rows))!=len(rows):raise ValueError('Incomplete or duplicate feed')
            if any(not v['title'] or len(v['title'])>400 for v in rows):raise ValueError('Invalid title')
            if rows[0]['date']<old[section][0]['date']:raise ValueError('Older feed')
            if rows[0]['date']>str(datetime.date.today()+datetime.timedelta(days=1)):raise ValueError('Future release')
            if section=='episodes':
                if count<old.get('episodeCount',28):raise ValueError('Partial RSS archive')
                result['episodeCount']=count
            result[section]=rows
            print(section,rows[0]['date'],'OK')
        except Exception as e:
            print('Retaining previous',section,type(e).__name__,str(e)[:110],file=sys.stderr)
            issues.append(section)
    body='const media = '+json.dumps(result,ensure_ascii=False,indent=2).replace('<','\\u003c')+';\n'
    if body!=before and not check:
        with tempfile.NamedTemporaryFile('w',dir=path.parent,delete=False,encoding='utf8') as out:out.write(body)
        os.chmod(out.name,0o644)
        os.replace(out.name,path)
    print('No change' if body==before else 'Change available' if check else 'Snapshot updated')
    if issues and os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'],'a') as out: print('stale='+','.join(issues),file=out)
    return issues

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--check',action='store_true')
    p.add_argument('--fixtures',type=Path)
    args=p.parse_args()
    errors=refresh(ROOT/'media.js',args.fixtures,args.check)
    if errors and not os.environ.get('GITHUB_OUTPUT'):sys.exit(1)
