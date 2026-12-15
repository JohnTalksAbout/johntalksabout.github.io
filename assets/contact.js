'use strict';
(() => {
  const form=document.getElementById('enquiry');
  if(!form)return;
  const field=name=>form.elements.namedItem(name);
  const name=field('name'),email=field('email'),message=field('message');
  const help=document.getElementById('contact-help'),status=document.getElementById('contact-status');
  const copy=document.getElementById('copy-note'),manual=document.getElementById('manual-note');
  const recipient='john@johntalksabout.com';
  const subject='Work with me | A chat about life abroad';

  // Only compose on the reader's device. The mail client handles the actual send.
  function draft(){
    const text=message.value.trim().replace(/\r?\n/g,'\r\n');
    const signature=[name.value.trim(),email.value.trim()].filter(Boolean).join('\r\n');
    return 'Hi John,\r\n\r\n'+text+'\r\n\r\n'+signature;
  }
  function showHelp(text){
    help.hidden=false;
    status.textContent=text;
  }
  function validate(){
    name.setCustomValidity(name.value.trim()?'':'Please enter your name.');
    message.setCustomValidity(message.value.trim()?'':'What would you like to talk about?');
    return form.reportValidity();
  }
  for(const input of [name,email,message]){
    input.addEventListener('input',()=>{
      input.setCustomValidity('');
      help.hidden=true;
      manual.hidden=true;
      manual.value='';
      copy.textContent='Copy message';
    });
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!validate())return;
    const url='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft());
    manual.hidden=true;
    if(url.length>1900){
      showHelp('Your note may be too long for some email apps. Copy the full message and paste it into an email to John.');
      manual.value=draft();manual.hidden=false;
      return;
    }
    showHelp('Press Send in your email app to finish. If it didn’t open, copy your message and email it to John.');
    window.location.href=url;
  });
  copy.addEventListener('click',async()=>{
    if(!validate())return;
    const text=draft();
    try{
      await navigator.clipboard.writeText(text);
      if(draft()!==text)return;
      copy.textContent='Copied';
      manual.hidden=true;
      showHelp('Message copied. Paste it into your email and send it to John.');
    }catch{
      showHelp('Copy this text and paste it into an email to John.');
      manual.value=text;manual.hidden=false;manual.focus();manual.select();
    }
  });
})();
