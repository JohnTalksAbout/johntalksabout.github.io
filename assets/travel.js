'use strict';
// The reader guide is delivered through the existing confirmed opt-in.
const guideDialog=$('#guide-modal');
$('#guide-open').onclick=()=>{
  if(!$('#guide-form form')){
    const optin=$('.lead .signup').cloneNode(true);
    $('button',optin).textContent='Send me the guide';
    if(!Object.hasOwn(tags,source)){
      $('[name=meta_adtracking]',optin).value='website_guide';
      const extra=make('input');extra.type='hidden';extra.name='meta_tags';extra.value='src-website-guide';optin.append(extra);
    }
    $('#guide-form').append(optin);
  }
  showDialog(guideDialog);
};

const album=$('#album'), stage=$('.stage',album), pile=$('.stack'), stops=$('#stops');
let cardIndex=0, pointer=null;
const cache=new Map();
function photoCard(i){
  if(cache.has(i))return cache.get(i);
  const m=journey[i], c=make('div','print');
  const im=make('img');im.alt=m.alt;im.src='assets/'+m.image+'.webp';im.draggable=false;
  im.style.objectPosition=m.position||'50% 50%';c.append(im);
  c.append(make('div','scribble',m.place));
  cache.set(i,c);return c;
}
journey.forEach((stop,i)=>{
  const b=make('button','stop',stop.short);b.setAttribute('aria-label',stop.place+', '+stop.date);b.onclick=()=>flip(i);stops.append(b);
});
function flip(next,initial=false){
  const n=journey.length;
  const before=pile.firstElementChild,dir=next<cardIndex?-1:1;
  cardIndex=(next+n)%n;
  const m=journey[cardIndex],active=photoCard(cardIndex);
  const layers=[active,photoCard((cardIndex+1)%n),photoCard((cardIndex+n-1)%n)];
  pile.replaceChildren(...new Set(layers));
  layers.forEach((node,j)=>{node.style.removeProperty('transform');node.setAttribute('aria-hidden',String(j!==0))});
  if(!initial&&motion.matches&&before!==active){
    const over=before.cloneNode(true);
    over.className='print out';over.setAttribute('aria-hidden','true');pile.append(over);
    const turn=over.animate([{transform:'rotate(-3deg)'},{transform:'translateX('+(-dir*72)+'%) translateY(-6%) rotate('+(-dir*18)+'deg)',opacity:0}],{duration:325,easing:'ease-out',fill:'forwards'});
    turn.onfinish=()=>over.remove();
    active.animate([{transform:'rotate(5deg) scale(.94)'},{transform:'rotate(-3deg)'}],{duration:380,easing:'cubic-bezier(.18,.8,.32,1)'});
  }
  $('.frame-no').textContent=(cardIndex+1)+' / '+n;
  const moment=$('#moment');
  moment.replaceChildren(make('div','moment-date',m.date),make('h2','',m.title),make('p','',m.note));
  if(m.video){
    const a=make('a','link',m.link);a.href='https://www.youtube.com/watch?v='+m.video;a.target='_blank';a.rel='noopener';moment.append(a);
  }
  if(motion.matches&&!initial)moment.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:340});
  [...stops.children].forEach((btn,j)=>btn.setAttribute('aria-current',j===cardIndex?'step':'false'));
  const point=stops.children[cardIndex];
  stops.scrollLeft=point.offsetLeft-stops.clientWidth/2+point.offsetWidth/2;
  $('#prev').disabled=cardIndex===0;
  $('#next').textContent=cardIndex===n-1?'Start again':'Next stop';
}
function openAlbum(){
  showDialog(album);flip(cardIndex,true);
}
$$('[data-album]').forEach(b=>b.onclick=openAlbum);
$('#prev').onclick=()=>flip(Math.max(0,cardIndex-1));
$('#next').onclick=()=>flip(cardIndex+1);
album.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();flip(Math.max(0,cardIndex+(e.key==='ArrowRight'?1:-1)));
  }
});
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(!pointer||pointer.id!==e.pointerId||!motion.matches)return;
  const delta=Math.min(110,Math.max(-110,e.clientX-pointer.x));
  pile.firstElementChild.style.transform='translateX('+delta+'px) rotate('+(-3+delta/15)+'deg)';
});
function finishDrag(e){
  if(!pointer||e.pointerId!==pointer.id)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;
  pile.firstElementChild.style.removeProperty('transform');
  if(e.type==='pointerup'&&Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))flip(Math.max(0,cardIndex+(dx<0?1:-1)));
}
stage.addEventListener('pointerup',finishDrag);stage.addEventListener('pointercancel',finishDrag);
if(location.hash==='#journey')openAlbum();
window.addEventListener('hashchange',()=>{if(location.hash==='#journey')openAlbum()});
