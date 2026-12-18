'use strict';
// The first question is also present in the markup.
(() => {
  const examples=[
    [
        "/assets/room-bento.webp",
        "John in a room in Bali",
        "Bali",
        "How do you decide what’s worth paying for a room?"
    ],
    [
        "/assets/kl-rooftop.webp",
        "John and Yvonne by the rooftop pool in Kuala Lumpur",
        "Kuala Lumpur",
        "What did you get wrong in your first month away?"
    ],
    [
        "/assets/sunset-bento.webp",
        "John and Yvonne at sunset in Bali",
        "Bali",
        "What if one of us wants to go home and the other doesn’t?"
    ]
];
  let current=0;
  const photo=$('.snap-view img'),question=$('.question-text'),card=$('.snap');
  function change(by){
    current=(current+by+examples.length)%examples.length;
    const [src,alt,where,text]=examples[current];
    photo.src=src;photo.alt=alt;photo.style.objectPosition=['64% 46%','50% 79%','50% 41%'][current];
    $('.snap-place span').textContent=where;
    $('.snap-nav small').textContent=(current+1)+' / '+examples.length;
    question.textContent=text;
    if(by&&motion.matches&&photo.animate){
      photo.animate([{opacity:.5,transform:'scale(1.04)'},{opacity:1,transform:'scale(1)'}],{duration:360,easing:'ease-out'});
      question.animate([{opacity:0,transform:'translateX('+by*9+'px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
    }
  }
  $$('.snap button').forEach((b,i)=>b.onclick=()=>change(i?1:-1));
  card.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}};
  let start;
  card.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  card.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.5))change(dx>0?-1:1);
    start=null;
  },{passive:true});
  card.addEventListener('touchcancel',()=>{start=null});
})();
