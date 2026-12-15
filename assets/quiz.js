'use strict';
// Custom line icons. The motifs follow the wording of each question.
const art={
 compass:'<circle cx="16" cy="16" r="13"/><path class="accent" d="m23 9-4.5 9.5L9 23l4.5-9.5Z"/><path d="m13.5 13.5 5 5"/>',
 house:'<path d="M3 15 16 4l13 11m-23-2v15h20V13"/><path class="accent" d="M13 28v-9h6v9M22 8V5h4v6"/>',
 clock:'<circle cx="16" cy="16" r="13"/><path class="accent" d="M16 8v9l6 3"/>',
 chat:'<path d="M4 21C0 8 9 4 17 4c7 0 12 5 12 11s-6 11-14 11c-2 0-4 0-5-1l-7 3Z"/><path class="accent" d="M10 12h12m-12 6h7"/>',
 people:'<circle cx="12" cy="10" r="5"/><path d="M3 27v-2c0-4 3-7 9-7s9 3 9 7v2"/><path class="accent" d="M21 5a5 5 0 0 1 0 10m2 4c4 0 6 3 6 6v2"/>',
 heart:'<path d="M16 28 5 17C-3 7 9 0 16 9 23 0 35 7 27 17Z"/><path class="accent" d="M7 12q0-3 3-3"/>',
 case:'<rect x="4" y="9" width="24" height="18" rx="3"/><path d="M11 9V6q0-2 2-2h6q2 0 2 2v3"/><path class="accent" d="M10 10v16m12-16v16"/>',
 mountain:'<path d="m2 26 12-21 6 10 3-5 7 16Z"/><path class="accent" d="m9 14 3 2 3-3 3 2 1-1m1 1-4 7"/>',
 sun:'<path class="accent" d="M8 21a8 8 0 0 1 16 0M16 4v4M5 8l3 3m19-3-3 3M2 17h2m24 0h2"/><path d="M2 22h28M7 27h18"/>',
 map:'<path d="M3 8 12 4l9 4 8-4v20l-8 4-9-4-9 4Z"/><path class="accent" d="M12 5v18m9-14v18"/>',
 cup:'<path d="M4 12h19v8q0 7-7 7h-5q-7 0-7-7Zm19 1h3q7 4 0 8h-3"/><path class="accent" d="M10 8c-2-3 2-3 0-6m7 6c-2-3 2-3 0-6"/>',
 wallet:'<path d="M27 10H6a3 3 0 0 1-.5-6H24v6M3 7v18a3 3 0 0 0 3 3h21v-6"/><path class="accent" d="M29 15v7h-8a3.5 3.5 0 0 1 0-7Zm-7 3.5h.1"/>',
 calendar:'<rect x="4" y="6" width="24" height="22" rx="3"/><path d="M4 13h24M10 3v6m12-6v6"/><path class="accent" d="m11 20 3 3 7-6"/>',
 shield:'<path d="M16 3q6 4 12 4c0 14-3 17-12 22C7 24 4 21 4 7q6 0 12-4Z"/><path class="accent" d="m11 15 4 4 7-7"/>',
 storm:'<path d="M8 20a6 6 0 1 1 0-12 9 9 0 0 1 17 3 5 5 0 0 1 0 10h-3"/><path class="accent" d="m17 14-5 8h6l-4 7"/>',
 flag:'<path d="M6 29V4m-3 25h6"/><path class="accent" d="M6 5c8-7 13 6 21 0v13c-8 6-13-7-21 0"/>',
 receipt:'<path d="M6 3l5 2 5-2 5 2 5-2v26l-5-2-5 2-5-2-5 2Z"/><path class="accent" d="M11 11h10m-10 5h10m-5 5h5"/>',
 doc:'<path d="M6 3h14l6 6v20H6ZM20 3v7h6"/><path class="accent" d="M11 15h10m-10 5h10m-10 5h5"/>',
 key:'<path d="M15 16a8 8 0 1 1 3 3L14 23h-4v4H4v-6Z"/><circle cx="22" cy="10" r="2" class="accent"/>',
 sunbeam:'<circle cx="16" cy="16" r="7"/><path class="accent" d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2"/>',
 route:'<circle cx="7" cy="7" r="4"/><circle cx="25" cy="25" r="4"/><path class="accent" d="M11 7h12a4.5 4.5 0 1 1 0 9H9a4.5 4.5 0 1 0 0 9h12"/>',
 coins:'<circle cx="16" cy="16" r="13"/><path class="accent" d="M21 10c-3-5-10-2-8 4s0 7-2 9h10m-11-7h8"/>',
 check:'<path d="m6 17 6 6L26 9"/>'
};
const glyph=key=>'<svg aria-hidden="true" class="glyph" viewBox="0 0 32 32">'+art[key]+'</svg>';
const themes={
  why:['Why leave?', 'compass','house route clock chat compass flag house sun sunbeam storm calendar map',
  'Write down what you want from an ordinary week. How much of it depends on changing country?'],
  people:['People you love','people','heart house people people chat heart house chat cup heart people case',
  'Think of the person you’d miss on a quiet Tuesday. Ask what would make staying in touch feel easy for both of you.'],
  mindset:['Facing change','mountain','storm sun map route mountain compass storm flag clock calendar case route',
  'Picture a difficult week abroad. Write down who you’d call, what would get you out of the house and what would make you change your plans.'],
  money:['Making it add up','wallet','coins wallet receipt storm case clock map shield shield wallet cup receipt',
  'Look back at one real month of spending. Mark the bills you’d still be paying back home, then compare that list with the costs you’ve budgeted for abroad.'],
  expectations:['Everyday life','sun','cup people heart flag storm route chat key doc calendar sunbeam shield',
  'Imagine the novelty has worn off. Plan an ordinary Tuesday from breakfast to bedtime. Who will you see and what will you look forward to?']
};
const quiz=$('#questions'), qbody=$('.qbody',quiz),launch=$('[data-quiz]');
const sections=Object.keys(themes);
let draw=[],answers=[],pos=0,pending=false;
function shuffle(pool){
  const items=pool.slice();
  for(let n=items.length-1;n>0;n--){
    const r=Math.floor(Math.random()*(n+1));
    [items[n],items[r]]=[items[r],items[n]];
  }
  return items;
}
function beginQuiz(){
  draw=sections.flatMap(key=>{
    const motifs=themes[key][2].split(' ');
    const group=BANK.filter(q=>q.c===key).map((q,i)=>({...q,pic:motifs[i],o:shuffle(q.o)}));
    return shuffle(group).slice(0,4);
  });
  answers=[];pos=0;pending=false;renderQuiz();
}
function focusStep(){
  quiz.scrollTop=0;
  const h=$('h2',qbody);h.tabIndex=-1;h.focus({preventScroll:true});
}
function renderQuiz(){
  if(pos>=draw.length)return results();
  const q=draw[pos], index=sections.indexOf(q.c);
  const heading=make('div','quiz-top');
  const badge=make('div','topic-icon');badge.innerHTML=glyph(q.pic);
  const topic=make('div','qtopic');
  topic.append(make('span','','Could you leave?'),make('strong','',themes[q.c][0]));
  heading.append(badge,topic);
  const path=make('div','route-progress');
  path.setAttribute('role','progressbar');path.setAttribute('aria-label','Quiz progress');path.setAttribute('aria-valuemax',draw.length);path.setAttribute('aria-valuenow',pos+1);
  sections.forEach((key,i)=>{
    const marker=make('div','marker'+(i<index?' done':i===index?' here':''));
    marker.innerHTML=glyph(i<index?'check':themes[key][1]);marker.title=themes[key][0];
    path.append(marker);
    if(i<sections.length-1){const rail=make('div','rail');rail.style.setProperty('--step',Math.min(100,Math.max(0,(pos-i*4)*25))+'%');path.append(rail)}
  });
  const prompt=make('div','prompt');
  const count=make('div','count','Question '+(pos+1)+' of '+draw.length);
  const opts=make('div','answers');
  q.o.forEach(([label,score],i)=>{
    const btn=make('button',answers[pos]?.i===i?'chosen':'');
    btn.append(make('span','abc','ABCD'[i]),make('span','word',label));
    btn.onclick=()=>{
      if(pending)return;
      pending=true;
      answers[pos]={i,score};
      $$('.answers button',quiz).forEach(b=>b.classList.remove('chosen'));
      btn.classList.add('chosen');$('.abc',btn).innerHTML=glyph('check');
      const advance=()=>{pos++;pending=false;renderQuiz()};
      if(motion.matches)setTimeout(advance,210);else advance();
    };
    opts.append(btn);
  });
  const controls=make('div','qrow');
  const back=make('button','link','Previous question');
  back.onclick=()=>{if(!pending&&pos>0){pos--;renderQuiz()}};back.disabled=!pos;
  const hint=make('span','hint','Use A, B, C or D');
  controls.append(back,hint);
  prompt.append(count,make('h2','',q.q),opts,controls);
  qbody.replaceChildren(heading,path,prompt);focusStep();
  launch.textContent=pos?'Resume quiz':'Take the quiz';
  if(motion.matches&&pos%4===0)badge.classList.add('new-topic');
}
function results(){
  const breakdown=sections.map(k=>{
    let total=0;
    draw.forEach((q,i)=>{if(q.c===k)total+=answers[i].score});
    return {k,pct:Math.round(total*100/12)};
  });
  const low=breakdown.reduce((a,b)=>a.pct<=b.pct?a:b);
  const overall=Math.round(answers.reduce((t,a)=>t+a.score,0)*100/60);
  const summary=make('div','quiz-top finished');
  const ring=make('div','ring-score',overall+'%');
  ring.style.setProperty('--pct',overall+'%');
  const head=make('div','qtopic');
  head.append(make('span','','20 of 20 answered'),make('h2','',overall>=80?'You’ve done the thinking.':overall>=50?'A plan is taking shape.':'Start with one question.'));
  summary.append(ring,head);
  const note=make('p','scoreline','Your score reflects how much you’ve considered. Only you can decide whether to go.');
  const rows=make('div','scores');
  const detail=make('div','detail-note');detail.setAttribute('aria-live','polite');
  function tips(k){
    const topic=themes[k];
    detail.replaceChildren(make('strong','',topic[0]),make('p','',topic[3]));
    [...rows.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.area===k)));
  }
  for(const {k,pct} of breakdown){
    const r=make('button','score-row');
    r.dataset.area=k;r.innerHTML=glyph(themes[k][1]);
    const meter=make('span','meter');meter.append(make('span'));meter.style.setProperty('--value',pct+'%');
    r.append(make('span','',themes[k][0]),meter,make('strong','',pct+'%'));
    r.onclick=()=>tips(k);rows.append(r);
  }
  const actions=make('div','qrow result-actions'),again=make('button','link','Try again'),letter=make('button','button orange','Get the Friday letter');
  again.onclick=beginQuiz;letter.onclick=join;actions.append(letter,again);
  qbody.replaceChildren(summary,note,make('div','count','Choose a topic for a next step'),rows,detail,actions);
  tips(low.k);focusStep();launch.textContent='View your results';
}
quiz.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||pending||pos===draw.length)return;
  const key=e.key.toLowerCase();
  if(/^[a-d]$/.test(key)){e.preventDefault();$$('.answers button',quiz)['abcd'.indexOf(key)].click()}
  if(key==='backspace'&&pos){e.preventDefault();pos--;renderQuiz()}
});
function openQuiz(){
  showDialog(quiz);
  if(!draw.length)beginQuiz();else if(!pending)renderQuiz();
}
launch.onclick=openQuiz;
if(location.hash==='#take-quiz')openQuiz();
window.addEventListener('hashchange',()=>{if(location.hash==='#take-quiz')openQuiz()});
