var CONSENT={"title": "Consentimiento de medición", "text": "¿Aceptás cookies de medición? El sitio funciona igual si las rechazás.", "yes": "Aceptar", "no": "Rechazar"};
(function(){
'use strict';
/* Medición preparada y apagada: completar solo con un ID real (GTM-XXXXXXX). */
var GTM_ID = '';
window.dataLayer = window.dataLayer || [];
function track(name, data){ var o={event:name}; for(var k in (data||{})) o[k]=data[k]; window.dataLayer.push(o); }
function each(sel, fn){ Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
var store = { get:function(k){ try{return window.localStorage.getItem(k)}catch(e){return null} }, set:function(k,v){ try{window.localStorage.setItem(k,v);return true}catch(e){return false} }, del:function(k){ try{window.localStorage.removeItem(k)}catch(e){} } };
var framed; try{ framed = window.self !== window.top; }catch(e){ framed = true; }

var mb = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
if(mb && menu){
  mb.addEventListener('click', function(){ var o = mb.getAttribute('aria-expanded')!=='true'; mb.setAttribute('aria-expanded', String(o)); menu.classList.toggle('open', o); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && menu.classList.contains('open')){ menu.classList.remove('open'); mb.setAttribute('aria-expanded','false'); mb.focus(); } });
}
each('[data-cta]', function(a){ a.addEventListener('click', function(){ track('cta_click', {cta_position:a.getAttribute('data-cta')}); }); });
each('[data-contact]', function(a){ a.addEventListener('click', function(){ track('contact_click', {cta_position:a.getAttribute('data-contact')}); }); });

/* La impresión no se puede abrir dentro de una vista previa enmarcada: ahí se explica en vez de ofrecer el botón. */
each('[data-print-btn]', function(b){ b.hidden = framed; });
each('[data-print-note]', function(n){ n.hidden = !framed; });

var form = document.getElementById('demo-form');
if(form){
  var btn = form.querySelector('button[type=submit]'), status = form.querySelector('.status'); btn.disabled = false;
  form.addEventListener('submit', function(e){
    e.preventDefault(); var first=null;
    each('#demo-form input, #demo-form textarea', function(f){
      var v=f.value.trim(), msg='';
      if(!v) msg=form.getAttribute('data-req'); else if(f.type==='email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg=form.getAttribute('data-mail');
      document.getElementById(f.id+'-err').textContent=msg; f.setAttribute('aria-invalid', msg?'true':'false'); if(msg && !first) first=f;
    });
    if(first){ status.textContent=form.getAttribute('data-fix'); status.className='status bad'; first.focus(); return; }
    form.reset(); status.textContent=form.getAttribute('data-ok'); status.className='status ok'; track('form_demo_submit');
  });
}

if(GTM_ID){
  var load=function(){ track('gtm.js',{'gtm.start':Date.now()}); var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(GTM_ID); document.head.appendChild(s); };
  var c=store.get('consent');
  if(c==='yes') load(); else if(c!=='no'){
    var d=document.createElement('div'); d.className='consent'; d.setAttribute('role','region'); d.setAttribute('aria-label', CONSENT.title);
    d.innerHTML='<p></p><button type="button" class="btn btn-sm" data-v="yes"></button><button type="button" class="btn btn-sm btn-alt" data-v="no"></button>';
    d.querySelector('p').textContent=CONSENT.text; d.querySelector('[data-v=yes]').textContent=CONSENT.yes; d.querySelector('[data-v=no]').textContent=CONSENT.no;
    d.addEventListener('click', function(e){ var v=e.target.getAttribute && e.target.getAttribute('data-v'); if(!v) return; store.set('consent',v); d.remove(); if(v==='yes') load(); });
    document.body.appendChild(d);
  }
}

var pick=document.querySelector('.langpick'), groups=document.querySelectorAll('.signs');
if(groups.length){
  Array.prototype.forEach.call(document.querySelectorAll('.langpick'),function(p){p.hidden=false});
  var setLang=function(v){ Array.prototype.forEach.call(groups,function(g){g.setAttribute('data-lang',v)}); Array.prototype.forEach.call(document.querySelectorAll('.langpick input'),function(i){i.checked=i.value===v}); };
  document.addEventListener('change',function(e){ if(e.target.name==='idioma'){ setLang(e.target.value); track('language_change',{language:e.target.value}); } });
  var done=function(){ document.body.removeAttribute('data-print'); each('.printing,.printing-section',function(x){x.classList.remove('printing','printing-section')}); };
  window.addEventListener('afterprint',done);
  each('[data-sign]',function(b){ b.addEventListener('click',function(){ done(); var s=document.getElementById(b.getAttribute('data-sign')); s.classList.add('printing'); s.closest('section').classList.add('printing-section'); document.body.setAttribute('data-print','1'); track('sample_print',{sample:s.id}); window.print(); }); });
  each('[data-copy]',function(b){ b.hidden=false; b.addEventListener('click',function(){ var s=b.closest('.sign'), lang=s.closest('.signs').getAttribute('data-lang'), out=['BORRADOR'];
    Array.prototype.forEach.call(s.querySelectorAll('.l'),function(l){ if(lang==='all'||l.classList.contains('l-'+lang)) out.push(Array.prototype.map.call(l.children,function(c){return c.textContent}).join('\n')); });
    var note=s.querySelector('.copied'), fail=function(){ var r=document.createRange(); r.selectNodeContents(s.querySelector('.sign-body')); var sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(r); note.textContent='Texto seleccionado: copialo con tu teclado.'; };
    try{ navigator.clipboard.writeText(out.join('\n\n')).then(function(){note.textContent='Texto copiado.'},fail); }catch(e){ fail(); } }); });
}

})();
