'use strict';
// Only known campaign labels are passed on. Names, addresses and quiz answers stay out of analytics.
const signups = (() => {
  const query = new URLSearchParams(location.search);
  const tags = {instagram:'instagram',ig:'instagram',youtube:'youtube',yt:'youtube','yt-community':'yt_community','yt-description':'yt_description','yt-pinned':'yt_pinned_comment',qr:'qr_code',kofi:'kofi','ko-fi':'kofi',facebook:'facebook',patreon:'patreon',podcast:'podcast'};
  const known = key => Object.hasOwn(tags,key);
  let src = (query.get('src')||query.get('utm_source')||'').toLowerCase().trim();
  const offer=known(src)?tags[src]:'';
  let topic = query.get('from');
  const topics=['bali','hmrc','quiz','share'];
  try {
    const prior=JSON.parse(sessionStorage.getItem('jta-source')||'null');
    if (!known(src)&&prior&&Date.now()-prior.time<1800000) {
      src=prior.src;
      topic=topic||prior.topic;
    }
    if (known(src)||topics.includes(topic)) sessionStorage.setItem('jta-source',JSON.stringify({
      time:Date.now(),src:known(src)?src:'',topic:topics.includes(topic)?topic:''
    }));
  } catch {}
  const source=known(src)?tags[src]:'';
  const labels={hero:'Homepage',footer:'Website_Footer',sample:'Sample_Letter',guide:'website_guide',subscribe:'Subscribe_Page_Form',quiz:'Could_You_Leave_Quiz'};
  function setup(form,place){
    function field(name,value){
      let el=form.elements.namedItem(name);
      if (!el) {el=document.createElement('input');el.type='hidden';el.name=name;form.append(el)}
      el.value=value;
    }
    const tags=['jta-site','jta-'+place];
    if(source)tags.push('src-'+source.replaceAll('_','-'));
    else if(place==='guide')tags.push('src-website-guide');
    if(topics.includes(topic))tags.push('jta-from-'+topic);
    field('meta_adtracking',place==='quiz'?labels.quiz:(source||labels[place]));
    field('meta_tags',tags.join(','));
    form.addEventListener('submit',()=>{
      for (const name of ['name','email']) {
        const el=form.elements.namedItem(name);
        el.value=el.value.trim();
      }
    });
  }
  document.querySelectorAll('.signup').forEach(form=>setup(form,form.dataset.placement||'hero'));
  if(document.body.classList.contains('letter-landing')&&offer==='instagram'){
    document.querySelector('[data-offer]').textContent='Free guide · 22 places we stayed';
    document.querySelector('[data-promise]').textContent='Get our Southeast Asia guide and my Friday letter. Confirm your email and I’ll send the link to all 22 stays.';
    document.querySelector('.signup button').textContent='Send me the guide';
  }
  return {setup,source:offer,query};
})();
