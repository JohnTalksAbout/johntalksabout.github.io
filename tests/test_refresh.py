"""Offline regression tests: no network, credentials, or production writes."""
import contextlib
import copy
import datetime as dt
import email.utils
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlparse
import xml.etree.ElementTree as ET

spec = importlib.util.spec_from_file_location(
    'refresh', Path(__file__).resolve().parents[1] / 'assets/_refresh.py')
refresh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(refresh)

TODAY = dt.date.today()
def date(days=0):
    return (TODAY - dt.timedelta(days=days)).isoformat()

def video(i, days=None):
    return dict(id=f'vid{i:08d}', title=f'Video {i}',
                date=date(i if days is None else days), length='1:02' if i==1 else '12:00')

def episode(i, days=None):
    return dict(title=f'Episode {i}', date=date(i if days is None else days),
                duration=1200, url=f'https://anchor.fm/episode/{i}',
                apple=f'{refresh.APPLE}?i={i}')

def atom(videos, channel=refresh.CHANNEL, playlist=refresh.LONGFORM):
    root=ET.Element('feed')
    ET.SubElement(root,'channelId').text=channel
    ET.SubElement(root,'playlistId').text=playlist
    for row in videos:
        entry=ET.SubElement(root,'entry')
        for k,v in [('videoId',row['id']),('title',row['title']),('published',row['date']+'T10:00:00Z')]:
            ET.SubElement(entry,k).text=v
    return root

def podcast(rows, count=28):
    root=ET.Element('rss')
    channel=ET.SubElement(root,'channel')
    ET.SubElement(channel,'title').text='Second Wind'
    for row in rows + [episode(i+100) for i in range(count-len(rows))]:
        item=ET.SubElement(channel,'item')
        ET.SubElement(item,'title').text=row['title']
        ET.SubElement(item,'enclosure',url=row['url'])
        when=dt.datetime.fromisoformat(row['date']).replace(tzinfo=dt.timezone.utc)
        ET.SubElement(item,'pubDate').text=email.utils.format_datetime(when)
        ET.SubElement(item,'duration').text='20:00'
    return root

def worker(rows, age=0, failures=None):
    stamp=(dt.datetime.now(dt.timezone.utc)-dt.timedelta(minutes=age)).isoformat()
    return dict(checkedAt=stamp,youtube=stamp,failures=[] if failures is None else failures,
                videos=[{k:r[k] for k in ('id','date','title')} for r in rows],
                episodes=[{'bad':'worker podcast is not used'}],episodeCount=999)

def api_responses(rows, playlist=refresh.LONGFORM):
    return [
        {'items':[{'snippet':{'playlistId':playlist},'contentDetails':{'videoId':r['id']}} for r in rows]},
        {'items':[{'id':r['id'],'snippet':{'title':r['title'],'channelId':refresh.CHANNEL,
                    'publishedAt':r['date']+'T10:00:00Z','liveBroadcastContent':'none'},
                   'status':{'privacyStatus':'public'},
                   'contentDetails':{'duration':'PT1M2S' if r['length']=='1:02' else 'PT12M'}} for r in reversed(rows)]}
    ]

def unavailable(url=refresh.YOUTUBE):
    return HTTPError(url,503,'Service Unavailable',{},None)

class Response:
    def __init__(self, url, data):
        self.url=url
        self.data=data
    def __enter__(self):return self
    def __exit__(self,*_):pass
    def geturl(self):return self.url
    def read(self,limit):return self.data[:limit]

class RefreshTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
        self.path=self.root/'media.js'
        self.old={'videos':[video(i) for i in range(1,7)],
                  'episodes':[episode(i) for i in range(1,6)],'episodeCount':28}
        for row in self.old['videos']:
            (self.root/(row['id']+'.webp')).touch()
        self.before='const media = '+json.dumps(self.old,ensure_ascii=False,indent=2)+';\n'
        self.path.write_text(self.before)
        self.enterContext(patch.object(refresh,'ROOT',self.root))
        self.enterContext(patch.dict(os.environ,{},clear=True))
        self.stdout=self.enterContext(contextlib.redirect_stdout(io.StringIO()))
        self.stderr=self.enterContext(contextlib.redirect_stderr(io.StringIO()))

    def snapshot(self):
        return json.loads(self.path.read_text().split('=',1)[1].strip().removesuffix(';'))

    def test_healthy_rss_no_fallback_or_change(self):
        with patch.object(refresh,'getxml',side_effect=[atom(self.old['videos']),podcast(self.old['episodes'])]), \
             patch.object(refresh,'getjson') as alternate:
            self.assertEqual(refresh.refresh(self.path),[])
        alternate.assert_not_called()
        self.assertEqual(self.path.read_text(),self.before)
        self.assertIn('Video source: RSS',self.stdout.getvalue())

    def test_real_retry_loop_503_then_fresh_worker(self):
        def request(req,timeout):
            if req.full_url==refresh.YOUTUBE:raise unavailable()
            if req.full_url==refresh.WORKER:
                return Response(req.full_url,json.dumps(worker(self.old['videos'])).encode())
            if req.full_url==refresh.PODCAST:
                return Response(req.full_url,ET.tostring(podcast(self.old['episodes'])))
            self.fail(req.full_url)
        with patch.object(refresh,'urlopen',side_effect=request) as opened, \
             patch.object(refresh.time,'sleep') as sleep:
            self.assertEqual(refresh.refresh(self.path),[])
        self.assertEqual([x.args[0].full_url for x in opened.call_args_list],
                         [refresh.YOUTUBE]*3+[refresh.WORKER,refresh.PODCAST])
        self.assertEqual([x.args[0] for x in sleep.call_args_list],[3,9])
        self.assertEqual(self.path.read_text(),self.before)
        self.assertIn('HTTP 503',self.stderr.getvalue())
        self.assertIn('Cloudflare Worker',self.stdout.getvalue())

    def test_unconfirmed_worker_cannot_add_unknown_id(self):
        fresh=[video(0)]+self.old['videos'][:5]
        with patch.object(refresh,'getxml',side_effect=[unavailable(),podcast(self.old['episodes'])]), \
             patch.object(refresh,'getjson',return_value=worker(fresh)):
            self.assertEqual(refresh.refresh(self.path),['videos'])
        self.assertEqual(self.path.read_text(),self.before)

    def test_confirmed_worker_can_add_new_video_preserves_podcast(self):
        fresh=[video(0)]+self.old['videos'][:5]
        os.environ['JTA_WORKER_LONGFORM_CONFIRMED']='true'
        with patch.object(refresh,'getxml',side_effect=[unavailable(),podcast(self.old['episodes'])]), \
             patch.object(refresh,'getjson',return_value=worker(fresh)):
            self.assertEqual(refresh.refresh(self.path),[])
        result=self.snapshot()
        self.assertEqual(result['videos'][0]['id'],fresh[0]['id'])
        self.assertEqual(result['videos'][0]['thumbnail'],'https://i.ytimg.com/vi/vid00000000/hqdefault.jpg')
        self.assertEqual(result['videos'][1],self.old['videos'][0])
        self.assertEqual(result['episodes'],self.old['episodes'])
        self.assertEqual(result['episodeCount'],28)
        self.assertEqual(set(result),set(self.old))

    def test_worker_stale_failed_future_and_missing_timestamps_rejected(self):
        cases=[worker(self.old['videos'],age=46),
               worker(self.old['videos'],failures=['youtube']),
               worker(self.old['videos'],age=-10),
               {'videos':self.old['videos'],'failures':[]}]
        for data in cases:
            with self.subTest(data=data):
                with patch.object(refresh,'getxml',side_effect=[unavailable(),podcast(self.old['episodes'])]), \
                     patch.object(refresh,'getjson',return_value=data):
                    self.assertEqual(refresh.refresh(self.path),['videos'])
                self.assertEqual(self.path.read_text(),self.before)

    def test_invalid_worker_rows_rejected(self):
        for mutate in [
            lambda v:v.pop(),
            lambda v:v.__setitem__(1,copy.deepcopy(v[0])),
            lambda v:v[0].update(title=' '),
            lambda v:v[0].update(id='bad'),
            lambda v:v[0].update(date=date(-5)),
            lambda v:v[0].update(date=date(99)),
            lambda v:v.reverse(),
        ]:
            rows=copy.deepcopy(self.old['videos'])
            mutate(rows)
            with patch.object(refresh,'getxml',side_effect=[unavailable(),podcast(self.old['episodes'])]), \
                 patch.object(refresh,'getjson',return_value=worker(rows)):
                self.assertEqual(refresh.refresh(self.path),['videos'])
            self.assertEqual(self.path.read_text(),self.before)

    def test_wrong_rss_channel_or_playlist_uses_worker(self):
        for bad in [atom(self.old['videos'],channel='wrong'),
                    atom(self.old['videos'],playlist='UU'+refresh.CHANNEL[2:])]:
            with patch.object(refresh,'getxml',side_effect=[bad,podcast(self.old['episodes'])]), \
                 patch.object(refresh,'getjson',return_value=worker(self.old['videos'])):
                self.assertEqual(refresh.refresh(self.path),[])
            self.assertEqual(self.path.read_text(),self.before)

    def test_all_video_sources_down_podcast_still_updates_and_flags(self):
        new=[episode(0)]+self.old['episodes'][:4]
        output=self.root/'output'
        os.environ['GITHUB_OUTPUT']=str(output)
        with patch.object(refresh,'getxml',side_effect=[unavailable(),podcast(new,29)]), \
             patch.object(refresh,'getjson',side_effect=unavailable(refresh.WORKER)):
            self.assertEqual(refresh.refresh(self.path),['videos'])
        data=self.snapshot()
        self.assertEqual(data['videos'],self.old['videos'])
        self.assertEqual(data['episodeCount'],29)
        self.assertEqual(data['episodes'][0]['apple'],refresh.APPLE)
        self.assertEqual(data['episodes'][1:],self.old['episodes'][:4])
        self.assertEqual(output.read_text(),'stale=videos\n')

    def test_podcast_failure_does_not_block_video_update(self):
        fresh=[video(0)]+self.old['videos'][:5]
        with patch.object(refresh,'getxml',side_effect=[atom(fresh),unavailable(refresh.PODCAST)]):
            self.assertEqual(refresh.refresh(self.path),['episodes'])
        self.assertEqual(self.snapshot()['videos'][0]['id'],fresh[0]['id'])
        self.assertEqual(self.snapshot()['episodes'],self.old['episodes'])
        self.assertEqual(self.snapshot()['episodeCount'],28)

    def test_partial_podcast_archive_retained(self):
        with patch.object(refresh,'getxml',side_effect=[atom(self.old['videos']),podcast(self.old['episodes'],27)]):
            self.assertEqual(refresh.refresh(self.path),['episodes'])
        self.assertEqual(self.path.read_text(),self.before)

    def test_api_fallback_uses_only_longform_playlist_and_preserves_short_regular_video(self):
        fresh=[video(0)]+self.old['videos'][:5]
        os.environ['YOUTUBE_API_KEY']='fake-key'
        with patch.object(refresh,'getxml',side_effect=[unavailable(),podcast(self.old['episodes'])]), \
             patch.object(refresh,'getjson',side_effect=api_responses(fresh)) as api:
            self.assertEqual(refresh.refresh(self.path),[])
        self.assertEqual(api.call_count,2)
        call=api.call_args_list[0].args
        self.assertEqual(urlparse(call[0]).path,'/youtube/v3/playlistItems')
        self.assertEqual(parse_qs(urlparse(call[0]).query)['playlistId'],[refresh.LONGFORM])
        self.assertNotIn('fake-key',call[0])
        self.assertEqual(call[1],'fake-key')
        result=self.snapshot()
        self.assertEqual(result['videos'][0]['id'],fresh[0]['id'])
        self.assertEqual(result['videos'][0]['length'],'12:00')
        self.assertEqual(result['videos'][1]['length'],'1:02')
        self.assertEqual(result['episodes'],self.old['episodes'])

    def test_api_wrong_channel_wrong_playlist_duplicate_or_missing_rejected(self):
        for mutate in [
            lambda x:x[0]['items'][0]['snippet'].update(playlistId='other'),
            lambda x:x[0]['items'].append(x[0]['items'][0]),
            lambda x:x[1]['items'][0]['snippet'].update(channelId='other'),
            lambda x:x[1]['items'].pop(),
            lambda x:x[1]['items'][0]['status'].update(privacyStatus='private'),
        ]:
            responses=api_responses(self.old['videos'])
            mutate(responses)
            with patch.object(refresh,'getjson',side_effect=responses):
                with self.assertRaises(ValueError):
                    refresh.validate_videos(self.old['videos'],refresh.api_videos(self.old['videos'],'fake'))

    def test_api_all_uploads_or_shorts_override_not_permitted(self):
        for playlist in ('UU'+refresh.CHANNEL[2:],'UUSH'+refresh.CHANNEL[2:]):
            with patch.object(refresh,'getjson') as net:
                with self.assertRaises(ValueError):
                    refresh.api_videos(self.old['videos'],'fake',playlist)
            net.assert_not_called()

    def test_api_owner_curated_playlist_option(self):
        playlist='PLtestCurated'
        os.environ['YOUTUBE_LONGFORM_PLAYLIST_ID']=playlist
        os.environ['YOUTUBE_API_KEY']='fake'
        with patch.object(refresh,'getxml',side_effect=[unavailable(),podcast(self.old['episodes'])]), \
             patch.object(refresh,'getjson',side_effect=api_responses(self.old['videos'],playlist)) as api:
            self.assertEqual(refresh.refresh(self.path),[])
        self.assertEqual(parse_qs(urlparse(api.call_args_list[0].args[0]).query)['playlistId'],[playlist])

    def test_api_failure_falls_to_worker_without_leaking_secret(self):
        os.environ['YOUTUBE_API_KEY']='secret-should-not-be-logged'
        with patch.object(refresh,'getxml',side_effect=[unavailable(),podcast(self.old['episodes'])]), \
             patch.object(refresh,'getjson',side_effect=[ValueError(os.environ['YOUTUBE_API_KEY']),worker(self.old['videos'])]):
            self.assertEqual(refresh.refresh(self.path),[])
        self.assertNotIn(os.environ['YOUTUBE_API_KEY'],self.stderr.getvalue())
        self.assertIn('Cloudflare Worker',self.stdout.getvalue())

    def test_json_secure_key_header_and_bad_origin(self):
        url=refresh.API+'videos?part=snippet'
        with patch.object(refresh,'urlopen',return_value=Response(url,b'{"items":[]}')) as net:
            self.assertEqual(refresh.getjson(url,'fake-key'),{'items':[]})
        request=net.call_args.args[0]
        self.assertNotIn('fake-key',request.full_url)
        self.assertEqual(request.get_header('X-goog-api-key'),'fake-key')
        self.assertNotIn('X-goog-api-key',request.headers)
        with patch.object(refresh,'urlopen',return_value=Response('https://example.org/',b'{}')):
            with self.assertRaises(ValueError):refresh.getjson(url,'fake-key')

    def test_check_mode_and_fixture_mode_are_offline_and_nonwriting(self):
        fresh=[video(0)]+self.old['videos'][:5]
        ET.ElementTree(atom(fresh)).write(self.root/'longform.xml')
        ET.ElementTree(podcast(self.old['episodes'])).write(self.root/'podcast.xml')
        with patch.object(refresh,'urlopen') as net:
            self.assertEqual(refresh.refresh(self.path,self.root,check=True),[])
            self.assertEqual(self.path.read_text(),self.before)
            # Invalid local fixture must not cause live fallback.
            (self.root/'longform.xml').write_text('<bad')
            self.assertEqual(refresh.refresh(self.path,self.root,check=True),['videos'])
        net.assert_not_called()

if __name__=='__main__':
    unittest.main()
