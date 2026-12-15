'use strict';
(() => {
  const form=document.getElementById('enquiry');
  if(!form)return;
  const field=k=>form.elements.namedItem(k);
  const name=field('name'),email=field('email'),note=field('message');
  const copy=document.getElementById('copy-note'),manual=document.getElementById('manual-note');
  const help=document.getElementById('contact-help'),status=document.getElementById('contact-status');
  const submit=form.querySelector('button[type=submit]');
  const fields=[name,email,note];
  const caption=submit.innerHTML;
  let pending=false;
  function show(text,sent=false){
    help.classList.toggle('sent',sent);
    help.hidden=false;status.textContent=text;
  }
  function draft(){return 'Hi John,\n\n'+note.value.trim()+'\n\n'+name.value.trim()+'\n'+email.value.trim()}
  function valid(){
    name.setCustomValidity(name.value.trim()?'':'Please enter your name.');
    note.setCustomValidity(note.value.trim()?'':'Please tell me a little about your plans.');
    return form.reportValidity();
  }
  fields.forEach(f=>f.addEventListener('input',()=>{
    f.setCustomValidity('');help.hidden=manual.hidden=true;manual.value='';copy.textContent='Copy message';
  }));
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(pending||!valid()||field('_honey').value)return;
    if(!navigator.onLine){show('You’re offline. Your message is still here. Reconnect to send it or copy it to email me later.');return}
    const packet={name:name.value.trim(),email:email.value.trim(),message:note.value.trim(),
      _subject:field('_subject').value,_honey:'',_url:location.origin+location.pathname};
    pending=submit.disabled=copy.disabled=true;
    fields.forEach(f=>f.readOnly=true);
    manual.hidden=true;manual.value='';
    submit.textContent='Sending…';form.setAttribute('aria-busy','true');
    show('Sending your note to John…');
    const controller=new AbortController();
    const slow=setTimeout(()=>show('Still sending. This can take a minute. Please keep this page open.'),6500);
    const stop=setTimeout(()=>controller.abort(),125000);
    try{
      const r=await fetch('https://formsubmit.co/ajax/john@johntalksabout.com',{
        method:'POST',credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin',
        headers:{'Content-Type':'application/json',Accept:'application/json'},
        signal:controller.signal,body:JSON.stringify(packet)
      });
      if(!r.ok)throw Error();
      const result=await r.json();
      if(!(result.success===true||result.success==='true')||/activat|verif|captcha/i.test(result.message||''))throw Error();
      form.reset();copy.textContent='Copy message';
      show('Thanks, '+packet.name+'. Your message has been sent to John. You haven’t booked a call or joined a mailing list.',true);
    }catch{
      show('I couldn’t confirm delivery. Your note is still here. Copy it and email me directly if you need to.');
    }finally{
      clearTimeout(slow);clearTimeout(stop);
      fields.forEach(f=>f.readOnly=false);pending=submit.disabled=copy.disabled=false;
      form.removeAttribute('aria-busy');submit.innerHTML=caption;
      if(form.contains(document.activeElement)||document.activeElement===document.body)help.focus({preventScroll:true});
    }
  });
  copy.addEventListener('click',async()=>{
    if(pending||!note.value.trim()){if(!pending)note.focus();return}
    const message=draft();
    try{
      await navigator.clipboard.writeText(message);
      if(pending||draft()!==message)return;
      copy.textContent='Copied';manual.hidden=true;
      show('Message copied. Paste it into your email and send it to John.');
    }catch{
      show('Select and copy your message, then paste it into your email.');
      manual.value=message;manual.hidden=false;manual.focus();manual.select();
    }
  });
})();
