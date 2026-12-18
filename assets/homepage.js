'use strict';
const $ = (s, el=document)=>el.querySelector(s);
const $$ = (s, el=document)=>[...el.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const formatDate = iso => new Date(iso+'T12:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const duration = n => Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function make(tag,cls,content){
  const el = document.createElement(tag);
  if(cls) el.className = cls;
  if(content!=null) el.textContent = content;
  return el;
}
const places={
  bali:['Bali, Indonesia','Asia/Makassar','WITA'],
  kl:['Kuala Lumpur, Malaysia','Asia/Kuala_Lumpur','MYT'],
  bangkok:['Bangkok, Thailand','Asia/Bangkok','ICT'],
  huahin:['Hua Hin, Thailand','Asia/Bangkok','ICT'],
  phuket:['Phuket, Thailand','Asia/Bangkok','ICT'],
  away:['On the road','UTC','UTC']
};
const [place,zone,abbrev]=places[currentPlace] || places.away;
$('#place').textContent=place;
function updateClock(){
  const now=new Date();
  const local = new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
  $('#clock').textContent=local+' '+abbrev;
  $('#clock').dateTime=local;
  const today = new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(now).split('/').reverse().map(Number);
  const days=Math.floor((Date.UTC(today[0],today[1]-1,today[2])-Date.UTC(2025,8,17))/86400000);
  $('#num-world').firstChild.data=String(days);
}
updateClock(); setInterval(updateClock,15000);
// Keep the final value available to screen readers and preserve the finished layout.
function animateStats(){
  if(!motion.matches || !('IntersectionObserver' in window))return;
  const durationMs=1100;
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting || entry.intersectionRatio<.6)continue;
      const number=entry.target;
      visible.unobserve(number);
      if(!motion.matches)continue;
      const raw=number.firstChild.data;
      const match=raw.match(/^([\d,]+)(?:\.(\d+))?([KM]?)$/);
      if(!match)continue;
      const end=Number(raw.replace(/[,KM]/g,''));
      if(!Number.isFinite(end)||end<=0)continue;
      const decimals=(match[2]||'').length;
      const format=new Intl.NumberFormat('en-GB',{
        minimumFractionDigits:decimals,maximumFractionDigits:decimals,useGrouping:raw.includes(',')
      });
      const layer=make('i','tally',format.format(0)+match[3]);
      layer.setAttribute('aria-hidden','true');
      number.append(layer);
      number.classList.add('counting');
      const start=performance.now();
      function frame(now){
        const progress=Math.max(0,Math.min(1,(now-start)/durationMs));
        if(progress===1 || !motion.matches || document.hidden){
          layer.remove();
          number.classList.remove('counting');
          return;
        }
        const value=end*(1-(1-progress)**3);
        layer.textContent=format.format(value)+match[3];
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
  },{threshold:.6});
  $$('.stats b').forEach(el=>visible.observe(el));
}
if(Number.isInteger(media.episodeCount))$('#num-mic').textContent=media.episodeCount;
animateStats();

// Advance the plane's tail and the dashes together in SVG coordinates.
function flyHeadline(){
  const route = document.getElementById('flight-route');
  const plane = document.getElementById('flight-plane');
  if (!route || !plane || !motion.matches || !route.getPointAtLength) return;
  const length = route.getTotalLength();
  if (!length) return;
  const [dash, gap] = route.getAttribute('stroke-dasharray').split(' ').map(Number);
  const cycle = dash + gap;
  const start = performance.now() + 380;
  function paint(now){
    const t = motion.matches ? Math.min(1, Math.max(0, (now - start) / 1650)) : 1;
    const distance = length * t * t * (3 - 2 * t);
    const tail = route.getPointAtLength(distance);
    const a = route.getPointAtLength(Math.max(0, distance - 2));
    const b = route.getPointAtLength(Math.min(length, distance + 2));
    const heading = 90 + Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    plane.setAttribute('transform', 'translate(' + tail.x + ' ' + tail.y + ') rotate(' + heading + ')');
    plane.setAttribute('opacity', Math.min(1, t * 7));
    // End the visible pattern at the tail, even where the curve crosses itself.
    if (t < 1) {
      const dashes = (dash + ' ' + gap + ' ').repeat(Math.floor(distance / cycle));
      route.setAttribute('stroke-dasharray', dashes + Math.min(distance % cycle, dash) + ' ' + length);
      requestAnimationFrame(paint);
    } else {
      route.setAttribute('stroke-dasharray', dash + ' ' + gap);
    }
  }
  paint(performance.now());
}
flyHeadline();

function showDialog(modal){
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
$$('dialog').forEach(d=>{
  $('[data-close]',d).onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d) return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
});
function join(){
  const opened=$('dialog[open]'); if(opened)opened.close();
  const form=$('#letter .signup');
  if(form.getBoundingClientRect().top<0||form.getBoundingClientRect().bottom>window.innerHeight)form.scrollIntoView({block:'center',behavior:motion.matches?'smooth':'instant'});
  $('input[name=name]',form).focus({preventScroll:true});
}
$$('[data-join]').forEach(b=>b.onclick=join);
const params=signups.query,source=signups.source;
if(source==='instagram'){
  $('#pitch').textContent='Yvonne and I tried 22 places to stay in Southeast Asia. Get our free guide when you join my Friday letter. Confirm your email and I’ll send it straight over.';
  $('.lead .signup button').textContent='Send me the guide';
}
const entries = {
  bali: 'You’ve seen our £42 day in Bali. Across November, life here averaged £56.97 a day for the two of us. Every Friday I write about how we pay for it.',
  hmrc: 'My video about leaving the UK tax system split the comments in two. I wrote about both sides in my Friday letter. You can read a bit of it below.'
};
const entry = source!=='instagram' && Object.hasOwn(entries,params.get('from')) ? params.get('from') : '';
if(entry){
  $('#pitch').textContent=entries[entry];
  $('[data-sample]').textContent=entry==='hmrc'?'Read the follow-up':'Read November’s costs';
}
const issue=$('#issue'),originalIssue=issue.innerHTML;
function openIssue(which){
  issue.innerHTML=(which==='hmrc')?$('#hmrc-issue').innerHTML:originalIssue;
  $('#sample .ask-note h3').textContent=which==='hmrc'?'A question about leaving the UK?':'A question about our figures?';
  showDialog($('#sample'));
}
$$('[data-sample]').forEach(b=>b.onclick=()=>openIssue(b.hasAttribute('data-november')?'':entry));
$('#related').onclick=()=>{
  const which=$('#related').dataset.issue;
  cinema.close();openIssue(which);
};

function toggleMore(button,group,less,more){
  if(group.children.length<=3){button.hidden=true;return}
  button.onclick=()=>{
    const visible=button.getAttribute('aria-expanded')==='true';
    button.setAttribute('aria-expanded',!visible);
    [...group.children].slice(3).forEach(el=>el.hidden=visible);
    button.innerHTML=visible?more:less;
    if(visible)group.scrollIntoView({block:'nearest'});
    else group.children[3].focus({preventScroll:true});
  };
}
const cinema=$('#cinema');
const audio=$('#audio');
function watch(v){
  audio.pause();
  const video=document.createElement('iframe');
  video.title=v.title;
  video.src='https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0&playsinline=1';
  video.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  video.referrerPolicy='strict-origin-when-cross-origin';
  video.allowFullscreen=true;
  $('#frame').replaceChildren(video);
  $('#vid-title').textContent=v.title;
  $('#youtube-link').href='https://www.youtube.com/watch?v='+v.id;
  const related=$('#related');
  related.dataset.issue=v.id==='UnhLe0IIlLc'?'hmrc':'bali';
  related.hidden=!['UnhLe0IIlLc','vQHMgwtzfKo'].includes(v.id);
  related.textContent=v.id==='UnhLe0IIlLc'?'Read the follow-up letter':'Read November’s costs';
  showDialog(cinema);
}
cinema.addEventListener('close',()=>$('#frame').replaceChildren());
function renderVideos(){
  const expanded=$('#more-videos').getAttribute('aria-expanded')==='true';
  $('#grid').replaceChildren();
media.videos.forEach((v,i)=>{
  const b=make('button','video');
  const cover=make('span','thumb');
  const image=make('img');image.src=v.thumbnail||'assets/'+v.id+'.webp';image.loading='lazy';image.alt='';image.width=880;image.height=495;
  const circle=make('span','circle');circle.innerHTML=icon('play');
  cover.append(image,circle);
  if(v.length)cover.append(make('span','duration',v.length));
  const date=make('time','',formatDate(v.date));date.dateTime=v.date;
  b.append(cover,date,make('span','v-title',v.title));
  b.onclick=()=>watch(v);b.hidden=i>2&&!expanded;
  $('#grid').append(b);
});
}
renderVideos();
toggleMore($('#more-videos'),$('#grid'),icon('minus')+'Show fewer videos',icon('plus')+'Show more videos');

let active=-1;
const seek=$('#seek'), transport=$('#player'), playToggle=$('#pause');
$('.seek').prepend($('.seek svg').cloneNode(true));
function updatePlayback(){
  $$('.episode').forEach((b,i)=>{
    const playing=i===active&&!audio.paused;
    b.setAttribute('aria-pressed',playing);
    $('.circle',b).innerHTML=icon(playing?'pause':'play');
    $('.circle',b).prepend(make('span','sr',playing?'Pause ':'Play '));
  });
  playToggle.title=audio.paused?'Play':'Pause';
  playToggle.setAttribute('aria-label',playToggle.title);
  playToggle.innerHTML=icon(audio.paused?'play':'pause');
  $('.now span').textContent=audio.paused?'Paused':'Now playing';
}
function updateSeek(){
  const end=Number.isFinite(audio.duration)?audio.duration:media.episodes[active].duration;
  const now=audio.currentTime||0;
  $('#counter').textContent=duration(now)+' / '+duration(end);
  seek.value=Math.round(now*1000/end);
  seek.setAttribute('aria-valuetext',duration(now)+' of '+duration(end));
  $('.seek').style.setProperty('--played',now*100/end+'%');
}
function failed(){
  if(active<0)return;
  const link=make('a','', 'Listen on Apple Podcasts');
  link.href=media.episodes[active].apple;link.target='_blank';link.rel='noopener';
  $('#pod-status').replaceChildren('Audio unavailable here. ',link);
  updatePlayback();
}
function playAudio(i){
  if(i===active&&!audio.paused){audio.pause();return}
  const current=media.episodes[i];
  if(active!==i||audio.error){
    active=i;audio.src=current.url;audio.playbackRate=rates[speed];
    $('#current-title').textContent=current.title;
    transport.hidden=false;
    updateSeek();
  }
  $('#pod-status').textContent='';
  audio.play().catch(err=>{if(err.name!=='AbortError')failed()});
}
function renderEpisodes(){
  const expanded=$('#more-episodes').getAttribute('aria-expanded')==='true';
  $('#episodes').replaceChildren();
media.episodes.forEach((ep,i)=>{
  const b=make('button','episode');
  const span=make('span','circle'),text=make('span');
  text.append(make('strong','',ep.title),make('small','',formatDate(ep.date)+'  ·  '+duration(ep.duration)));
  b.append(span,text);
  b.hidden=i>2&&!expanded;b.onclick=()=>playAudio(i);
  $('#episodes').append(b);
});
}
renderEpisodes();
const rates=[1,1.25,1.5,1.75,2,.75];let speed=0;
$('#speed').onclick=()=>{speed=(speed+1)%rates.length;audio.playbackRate=rates[speed];$('#speed').textContent=rates[speed]+'×'};
playToggle.onclick=()=>playAudio(active);
seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=seek.value*audio.duration/1000};
audio.ontimeupdate=()=>{if(active>=0)updateSeek()};
audio.onplay=audio.onpause=audio.onended=updatePlayback;
audio.onerror=failed;updatePlayback();
toggleMore($('#more-episodes'),$('#episodes'),'Fewer episodes','More episodes');

const shots=[
 ['dubai','Dubai, 19 September 2025','One suitcase each.','Two days earlier Yvonne and I had left the UK. Dubai was our first stop.'],
 ['kl-rooftop','Kuala Lumpur, Malaysia','Our first month.','£770 for the two of us. A pool on the roof and a shower that flooded the bathroom.'],
 ['toronto','Toronto, Canada','Six weeks on foot.','I took my camera out to see Toronto. That’s the CN Tower in the glass. Then it was back to Asia via Singapore.'],
 ['room','Bali, November 2026','£56.97 a day.','That was our cost of living for two, excluding the channel. Every Friday I write about how we pay for it.']
];
const reel=$('#reel'), filmPlay=$('#film-play');
let playhead=0,last=0,raf=0,rolling=false,loaded=false;
function loadFilm(){
  if(loaded)return;
  shots.forEach(([file,label,title,body],i)=>{
    const slide=make('div','shot');
    const img=make('img'); img.src='assets/'+file+'.webp';img.alt='';
    const caption=make('div','shot-caption');
    caption.append(make('div','shot-label',label),make('h3','',title),make('p','',body));
    slide.append(img,caption);$('.sequence').append(slide);
    const part=make('button');part.title=title;part.setAttribute('aria-label',title);
    part.onclick=()=>{playhead=i*5000;last=performance.now();paintFilm()};
    $('#chapters').append(part);
  });
  loaded=true;
}
function paintFilm(){
  const chapter=Math.min(shots.length-1,Math.floor(playhead/5000));
  $$('.shot').forEach((s,i)=>{
    s.classList.toggle('active',chapter===i);
    s.setAttribute('aria-hidden',chapter!==i);
    $('#chapters').children[i].style.setProperty('--pct',Math.min(100,Math.max(0,(playhead-i*5000)/50))+'%');
  });
  $('#elapsed').textContent=duration(playhead/1000);
}
function advance(t){
  if(!rolling)return;
  playhead=Math.min(20000,playhead+Math.max(0,t-last));last=t;paintFilm();
  if(playhead>=20000)return roll(false);
  raf=requestAnimationFrame(advance);
}
function roll(start){
  cancelAnimationFrame(raf);
  rolling=start;
  if(start){
    if(playhead>=20000)playhead=0;
    last=performance.now();raf=requestAnimationFrame(advance);
  }
  filmPlay.innerHTML=icon(start?'pause':'play');
  filmPlay.setAttribute('aria-label',start?'Pause':playhead>=20000?'Replay':'Play');
}
filmPlay.onclick=()=>roll(!rolling);
$$('[data-film]').forEach(b=>b.onclick=()=>{
  loadFilm();audio.pause();playhead=0;paintFilm();showDialog(reel);roll(true);
});
reel.addEventListener('close',()=>roll(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&rolling)roll(false)});

if(motion.matches&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('arrive');io.unobserve(e.target)}
  }),{threshold:.09});
  $$('.sectionhead,.video,.pod-cover,.prints,.copy,.quizcopy,.airmail,.mailout').forEach(el=>io.observe(el));
}

// Show the bundled snapshot immediately. The independent public feed can advance each section.
const feedURL='https://jta-media.john-aff.workers.dev/media.json';
const showURL='https://podcasts.apple.com/gb/podcast/second-wind/id1896755899';
let nextCheck=0;
function refreshListings(){
  if(document.hidden||Date.now()+1000<nextCheck)return;
  nextCheck=Date.now()+900000;
  const timeout=new AbortController(),stop=setTimeout(()=>timeout.abort(),9000);
  fetch(feedURL,{credentials:'omit',referrerPolicy:'no-referrer',signal:timeout.signal})
  .then(r=>{if(!r.ok)throw Error();return r.json()})
  .then(data=>{
    const valid=item=>item&&typeof item.title==='string'&&item.title.length<=400&&item.title.trim()&&/^\d{4}-\d\d-\d\d$/.test(item.date)&&Date.parse(item.date)<Date.now()+86400000;
    const usable=(items,old,field,check)=>Array.isArray(items)&&items.length===old.length&&items.every(x=>valid(x)&&check(x))&&new Set(items.map(x=>x[field])).size===items.length&&items[0].date>=old[0].date;
    const videos=data.videos;
    if(usable(videos,media.videos,'id',x=>/^[a-zA-Z0-9_-]{11}$/.test(x.id)) &&
      !$('#grid').contains(document.activeElement)&&!cinema.open&&videos.some((x,i)=>x.id!==media.videos[i].id||x.title!==media.videos[i].title)){
      media.videos=videos.map(({title,date,id})=>{
        const old=media.videos.find(x=>x.id===id);
        return {...(old||{thumbnail:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}),title,date,id};
      });
      renderVideos();
    }
    const episodes=data.episodes;
    if(active<0&&!$('#episodes').contains(document.activeElement)&&Number.isInteger(data.episodeCount)&&data.episodeCount>=media.episodeCount&&
      usable(episodes,media.episodes,'url',x=>Number.isInteger(x.duration)&&x.duration>0&&/^https:\/\/(anchor\.fm|podcasters\.spotify\.com|creators\.spotify\.com|d3ctxlq1ktw2nl\.cloudfront\.net)\//.test(x.url))){
      if(episodes.some((x,i)=>x.url!==media.episodes[i].url||x.title!==media.episodes[i].title)){
        media.episodes=episodes.map(({url,title,date,duration})=>({url,title,date,duration,apple:media.episodes.find(x=>x.url===url)?.apple||showURL}));
        renderEpisodes();
      }
      if(data.episodeCount!==media.episodeCount){
        media.episodeCount=data.episodeCount;
        $('#num-mic').firstChild.data=String(data.episodeCount);
      }
    }
  }).catch(()=>{nextCheck=Date.now()+60000}).finally(()=>clearTimeout(stop));
}
refreshListings();
setInterval(refreshListings,60000);
document.addEventListener('visibilitychange',refreshListings);
