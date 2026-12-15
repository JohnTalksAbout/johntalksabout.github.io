'use strict';
(() => {
const $=s=>document.querySelector(s);
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const nav=$('nav'), burger=$('.burger');
function showMenu(open){
  nav.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open);
  burger.innerHTML=icon(open?'close':'menu');
}
burger.onclick=()=>showMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(burger)&&nav.classList.contains('open'))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){showMenu(false);burger.focus()}});
})();
