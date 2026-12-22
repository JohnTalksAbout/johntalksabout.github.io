"""Refresh public episode and long-form video data; optional YouTube API fallback."""
import argparse, datetime, email.utils, json, os, re, sys, tempfile, time
from pathlib import Path
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import xml.etree.ElementTree as ET
ROOT = Path(__file__).resolve().parent
CHANNEL = 'UCWu31WO9uuyWJc2DlSvS_tw'
LONGFORM = 'UULF'+CHANNEL[2:]
YOUTUBE = 'https://www.youtube.com/feeds/videos.xml?playlist_id='+LONGFORM
WORKER = 'https://jta-media.john-aff.workers.dev/media.json'
API = 'https://youtube.googleapis.com/youtube/v3/'
WORKER_MAX_AGE = datetime.timedelta(minutes=45)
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

class VideoSourceError(ValueError):
    """A safe, locally authored validation error suitable for logs."""

def video_row(old, vid, title, published, length=None):
    if not isinstance(vid, str) or not re.fullmatch(r'[a-zA-Z0-9_-]{11}',vid):
        raise VideoSourceError('Bad ID')
    if not isinstance(title, str):
        raise VideoSourceError('Invalid title')
    prev=next((v for v in old if v['id']==vid),{})
    item=dict(id=vid,title=title.strip(),date=str(datetime.date.fromisoformat(published)),
              length=prev.get('length','') if length is None else length)
    if not (ROOT/(vid+'.webp')).is_file():item['thumbnail']='https://i.ytimg.com/vi/'+vid+'/hqdefault.jpg'
    return item

def videos(old,feed):
    if feed.findtext('{*}channelId')!=CHANNEL:raise VideoSourceError('Wrong channel')
    playlist=feed.findtext('{*}playlistId')
    if playlist is not None and playlist!=LONGFORM:raise VideoSourceError('Wrong playlist')
    return [video_row(old,e.findtext('{*}videoId',''),e.findtext('{*}title',''),
                      e.findtext('{*}published')[:10]) for e in feed.findall('{*}entry')[:6]]

def validate_videos(old, rows):
    if len(rows)!=6 or len({v['id'] for v in rows})!=6:
        raise VideoSourceError('Incomplete or duplicate video feed')
    if any(not v['title'] or len(v['title'])>400 for v in rows):
        raise VideoSourceError('Invalid title')
    dates=[datetime.date.fromisoformat(v['date']) for v in rows]
    if dates!=sorted(dates,reverse=True):
        raise VideoSourceError('Unordered video feed')
    if dates[0]<datetime.date.fromisoformat(old[0]['date']):
        raise VideoSourceError('Older feed')
    if dates[0]>datetime.date.today()+datetime.timedelta(days=1):
        raise VideoSourceError('Future release')
    return rows

def getjson(url, api_key=None):
    req=Request(url,headers={'User-Agent':'JohnTalksAbout/1.2 feed refresh','Accept':'application/json'})
    if api_key:
        # urllib will not forward an unredirected header to a redirect target.
        req.add_unredirected_header('X-Goog-Api-Key',api_key)
    with urlopen(req,timeout=15) as response:
        final=urlparse(response.geturl())
        if final.scheme!='https' or final.netloc!=urlparse(url).netloc:
            raise VideoSourceError('Unexpected JSON response origin')
        raw=response.read(2000001)
        if len(raw)>2000000:raise VideoSourceError('Oversized JSON response')
        data=json.loads(raw)
    if not isinstance(data,dict):raise VideoSourceError('Invalid JSON response')
    return data

def timestamp(value):
    dt=datetime.datetime.fromisoformat(value.replace('Z','+00:00'))
    if dt.tzinfo is None:raise VideoSourceError('Missing timezone')
    return dt.astimezone(datetime.timezone.utc)

def worker_videos(old, confirmed=False):
    data=getjson(WORKER)
    now=datetime.datetime.now(datetime.timezone.utc)
    checked=timestamp(data['checkedAt'])
    youtube=timestamp(data['youtube'])
    if data.get('failures')!=[] or youtube>checked or any(
            not now-WORKER_MAX_AGE<=stamp<=now+datetime.timedelta(minutes=5)
            for stamp in (checked,youtube)):
        raise VideoSourceError('Worker video refresh is stale or failed')
    items=data['videos']
    if not isinstance(items,list) or len(items)!=6:
        raise VideoSourceError('Incomplete Worker video feed')
    # The deployed Worker currently has no playlist/provenance marker. Until
    # its long-form-only upstream has been audited, it can confirm existing
    # IDs but must not introduce unverified new IDs (potential Shorts).
    known={v['id'] for v in old}
    if not confirmed and any(v['id'] not in known for v in items):
        raise VideoSourceError('Worker contains new IDs; confirm its long-form source first')
    return [video_row(old,v['id'],v['title'],v['date']) for v in items]

def api_length(value):
    match=re.fullmatch(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?',value)
    if not match:raise VideoSourceError('Bad video duration')
    h,m,s=(int(x or 0) for x in match.groups())
    total=h*3600+m*60+s
    if not total:raise VideoSourceError('Bad video duration')
    h,rest=divmod(total,3600)
    m,s=divmod(rest,60)
    return f'{h}:{m:02d}:{s:02d}' if h else f'{m}:{s:02d}'

def api_videos(old, key, playlist=LONGFORM):
    # Only a long-form playlist, never the all-uploads (UU) or Shorts (UUSH)
    # playlist. A PL... override must be explicitly curated by the owner.
    if playlist!=LONGFORM and not re.fullmatch(r'PL[A-Za-z0-9_-]+',playlist):
        raise VideoSourceError('Not an approved long-form playlist ID')
    query=urlencode(dict(part='snippet,contentDetails',playlistId=playlist,maxResults=50))
    entries=getjson(API+'playlistItems?'+query,key)['items']
    if not isinstance(entries,list) or not 6<=len(entries)<=50:
        raise VideoSourceError('Incomplete API playlist')
    ids=[]
    for entry in entries:
        if entry['snippet']['playlistId']!=playlist:
            raise VideoSourceError('Wrong API playlist')
        vid=entry['contentDetails']['videoId']
        if not re.fullmatch(r'[a-zA-Z0-9_-]{11}',vid):raise VideoSourceError('Bad API video ID')
        ids.append(vid)
    if len(set(ids))!=len(ids):raise VideoSourceError('Duplicate API playlist ID')
    query=urlencode(dict(part='snippet,contentDetails,status',id=','.join(ids)))
    entries=getjson(API+'videos?'+query,key)['items']
    if not isinstance(entries,list):raise VideoSourceError('Invalid API videos')
    returned=[entry['id'] for entry in entries]
    if len(returned)!=len(set(returned)) or set(returned)!=set(ids):
        raise VideoSourceError('Incomplete or unexpected API videos')
    rows=[]
    for entry in entries:
        snippet=entry['snippet']
        if snippet['channelId']!=CHANNEL:
            raise VideoSourceError('Wrong API channel')
        if entry['status']['privacyStatus']!='public' or snippet['liveBroadcastContent'] in ('live','upcoming'):
            continue
        published=timestamp(snippet['publishedAt'])
        rows.append((published,video_row(old,entry['id'],snippet['title'],published.date().isoformat(),
                                       api_length(entry['contentDetails']['duration']))))
    rows.sort(key=lambda x:x[0],reverse=True)
    return [row for _,row in rows[:6]]

def warn_source(source, exc):
    # Never log remote error bodies, URLs, credentials or arbitrary data.
    hint=f' HTTP {exc.code}' if isinstance(exc,HTTPError) else ''
    if isinstance(exc,VideoSourceError):hint=': '+str(exc)
    print(f'YouTube {source} unavailable: {type(exc).__name__}{hint}',file=sys.stderr)


def youtube_page(url, pattern):
    req=Request(url,headers={'User-Agent':'Mozilla/5.0 (compatible; JohnTalksAbout/1.0)','Accept':'text/html','Accept-Language':'en-US,en;q=0.9'})
    with urlopen(req,timeout=15) as response:
        final=urlparse(response.geturl())
        if final.scheme!='https' or final.hostname!='www.youtube.com':
            raise VideoSourceError('Unexpected YouTube origin')
        raw=response.read(5000001)
    if len(raw)>5000000:raise VideoSourceError('Oversized YouTube page')
    match=re.search(pattern,raw.decode('utf-8'))
    if not match:raise VideoSourceError('YouTube page data unavailable')
    return json.loads(match.group(1))

def channel_page_videos(old):
    # The Videos tab excludes the channel's separate Shorts and Live tabs.
    data=youtube_page('https://www.youtube.com/@JohnTalksUK/videos',
                      r'var ytInitialData = (\{.*?\});</script>')
    if data.get('metadata',{}).get('channelMetadataRenderer',{}).get('externalId')!=CHANNEL:
        raise VideoSourceError('Wrong channel page')
    tabs=data['contents']['twoColumnBrowseResultsRenderer']['tabs']
    selected=[t['tabRenderer'] for t in tabs if t.get('tabRenderer',{}).get('selected')]
    if len(selected)!=1 or not selected[0]['endpoint']['commandMetadata']['webCommandMetadata']['url'].endswith('/videos'):
        raise VideoSourceError('Wrong channel tab')
    ids=[]
    def walk(node):
        if isinstance(node,dict):
            item=node.get('lockupViewModel')
            if isinstance(item,dict) and item.get('contentType')=='LOCKUP_CONTENT_TYPE_VIDEO':
                vid=item.get('contentId','')
                if re.fullmatch(r'[a-zA-Z0-9_-]{11}',vid) and vid not in ids:ids.append(vid)
                return
            item=node.get('videoRenderer')
            if isinstance(item,dict):
                vid=item.get('videoId','')
                if re.fullmatch(r'[a-zA-Z0-9_-]{11}',vid) and vid not in ids:ids.append(vid)
                return
            for value in node.values():walk(value)
        elif isinstance(node,list):
            for value in node:walk(value)
    walk(selected[0].get('content',{}))
    if len(ids)<6:raise VideoSourceError('Incomplete channel page')
    known={v['id']:v for v in old}
    rows=[]
    for vid in ids[:6]:
        if vid in known:
            rows.append(known[vid])
            continue
        player=youtube_page('https://www.youtube.com/watch?v='+vid,
                            r'var ytInitialPlayerResponse = (\{.*?\});')
        details=player.get('videoDetails',{})
        meta=player.get('microformat',{}).get('playerMicroformatRenderer',{})
        if details.get('videoId')!=vid or details.get('channelId')!=CHANNEL or details.get('isLiveContent') or meta.get('isUnlisted'):
            raise VideoSourceError('Unverified channel video')
        published=timestamp(meta['publishDate']).date().isoformat()
        length=api_length('PT'+str(int(details['lengthSeconds']))+'S')
        rows.append(video_row(old,vid,details['title'],published,length))
    return rows

def refresh_videos(old, fixtures=None):
    if fixtures is not None:  # Fixture mode must never touch the network.
        return validate_videos(old,videos(old,getxml(YOUTUBE,fixtures/'longform.xml'))),'RSS fixture'
    sources=[('RSS',lambda: videos(old,getxml(YOUTUBE,None)))]
    key=os.environ.get('YOUTUBE_API_KEY','').strip()
    if key:
        playlist=os.environ.get('YOUTUBE_LONGFORM_PLAYLIST_ID','').strip() or LONGFORM
        sources.append(('Data API',lambda: api_videos(old,key,playlist)))
    confirmed=os.environ.get('JTA_WORKER_LONGFORM_CONFIRMED','').lower()=='true'
    sources.append(('Cloudflare Worker',lambda: worker_videos(old,confirmed)))
    sources.append(('Channel Videos page',lambda: channel_page_videos(old)))
    for name, fetch in sources:
        try:
            return validate_videos(old,fetch()),name
        except Exception as exc:
            warn_source(name,exc)
    raise VideoSourceError('No trustworthy fresh long-form source')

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
            if section=='videos':
                rows,source=refresh_videos(old[section],fixtures)
                print('Video source:',source)
            else:
                feed=getxml(url,fixtures/xml if fixtures else None)
                rows,count=episodes(old[section],feed)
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

