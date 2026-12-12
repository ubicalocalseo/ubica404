(()=>{
 const doc=document,root=doc.documentElement;
 const toggle=doc.querySelector('.tu-head button');
 if(toggle){
 root.classList.add('has-menu');
 const set=v=>toggle.setAttribute('aria-expanded',String(v));
 toggle.onclick=()=>set(toggle.getAttribute('aria-expanded')!=='true');
 doc.addEventListener('click',e=>{if(!toggle.contains(e.target))set(false)});
 doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){set(false);toggle.focus()}});
 }
 // Configurar un único método: contenedor GTM con GA4 o medición GA4 directa.
 const tagId='';
 if(!/^(GTM|G)-[A-Z0-9]+$/.test(tagId))return;
 const key='tu-analytics-v1',gtm=tagId.startsWith('GTM-');
 let active=false,choice=null;
 try{const old=JSON.parse(localStorage.getItem(key));if(old?.expires>Date.now())choice=old.ok}catch{}
 const prefs=doc.querySelector('.prefs');prefs.hidden=false;
 const box=doc.createElement('section');box.className='pick';box.setAttribute('aria-label','Preferencias de medición');
 box.innerHTML='<strong>¿Nos ayudas a mejorar?</strong><p>Con tu permiso usamos Google Analytics para medir visitas y clics. <a href="/privacidad/#cookies">Más información</a></p><button>Rechazar</button><button>Aceptar</button>';
 doc.body.append(box);box.hidden=choice!==null;
 prefs.onclick=()=>{box.hidden=false;box.querySelector('button').focus()};
 function emit(event,params={}){
 if(!active)return;
 if(gtm)window.dataLayer.push({event,...params});else window.gtag('event',event,params)
 }
 function start(){
 if(active)return;
 active=true;window.dataLayer=window.dataLayer||[];
 window.gtag=function(){window.dataLayer.push(arguments)};
 window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 if(gtm)window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
 else{window.gtag('js',new Date());window.gtag('config',tagId,{allow_google_signals:false})}
 const t=doc.createElement('script');t.async=true;t.src='https://www.googletagmanager.com/'+(gtm?'gtm.js':'gtag/js')+'?id='+tagId;doc.head.append(t);
 const path=location.pathname;
 if(/^\/guias\/.+/.test(path))emit('view_guide',{content_path:path});
 if(/^\/proyectos\/.+/.test(path))emit('view_project',{content_path:path});
 }
 if(choice===true)start();
 box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 const ok=i===1;
 try{localStorage.setItem(key,JSON.stringify({ok,expires:Date.now()+180*86400000}))}catch{}
 box.hidden=true;
 if(ok) start();
 else if(active){
 active=false;window.gtag('consent','update',{analytics_storage:'denied'});
 for(const pair of doc.cookie.split(';')){const name=pair.split('=')[0].trim();if(/^_ga($|_)/.test(name))for(const suffix of ['',';domain=teubico.cl',';domain='+location.hostname])doc.cookie=name+'=;max-age=0;path=/'+suffix}
 location.reload()
 }
 });
 doc.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 if(a.dataset.plan)emit('select_plan',{plan_name:a.dataset.plan});
 if(a.protocol==='tel:')emit('click_phone');
 if(a.hostname==='wa.me'){
 emit('click_whatsapp',{plan_name:a.dataset.plan||'general'});
 if(/diagnóstico|auditoría/i.test(a.textContent+' '+new URL(a.href).searchParams.get('text')))emit('request_audit');
 }
 });
})();