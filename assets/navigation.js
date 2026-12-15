'use strict';
(() => {
  const nav=document.querySelector('#nav');
  const burger=document.querySelector('.burger');
  const join=document.querySelector('.joinbtn');
  const compact=matchMedia('(max-width: 960px)');

  function showMenu(open){
    nav.classList.toggle('open',open);
    burger.setAttribute('aria-expanded',String(open));
    burger.querySelector('use').setAttribute('href',open?'#i-close':'#i-menu');
  }
  // Follow the visual order. Tab enters the open menu immediately after the toggle.
  function layout(){
    const wasInMenu=nav.contains(document.activeElement);
    showMenu(false);
    if(compact.matches)burger.after(nav);
    else join.before(nav);
    if(wasInMenu && compact.matches)burger.focus({preventScroll:true});
  }
  layout();
  compact.addEventListener('change',layout);
  burger.addEventListener('click',()=>showMenu(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{
    if(!burger.contains(e.target)&&nav.classList.contains('open'))showMenu(false);
  });
  document.addEventListener('focusin',e=>{
    if(nav.classList.contains('open')&&!nav.contains(e.target)&&!burger.contains(e.target))showMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){
      showMenu(false);
      burger.focus();
    }
  });
})();
