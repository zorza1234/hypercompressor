(() => {
  const get=k=>{try{return localStorage.getItem(k);}catch{return null;}},set=(k,v)=>{try{localStorage.setItem(k,v);}catch{}};
  const toggle=document.getElementById('theme-toggle');
  function theme(dark){document.documentElement.classList.toggle('dark',dark);toggle?.setAttribute('aria-pressed',String(dark));}
  theme(get('hc-theme')==='dark');
  toggle?.addEventListener('click',()=>{const dark=!document.documentElement.classList.contains('dark');theme(dark);set('hc-theme',dark?'dark':'light');});
  const box=document.getElementById('cookie-choice');let loaded=false;
  function analytics(allow){window['ga-disable-G-SQHRL04M0S']=!allow;if(allow&&!loaded){loaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());window.gtag('config','G-SQHRL04M0S');const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-SQHRL04M0S';document.head.appendChild(s);}if(!allow){for(const c of document.cookie.split(';')){const name=c.split('=')[0].trim();if(name.startsWith('_ga'))for(const domain of ['',`;domain=${location.hostname}`,`;domain=.hypercompressor.online`])document.cookie=`${name}=;Max-Age=0;path=/${domain};SameSite=Lax`;}}}
  analytics(get('hc-analytics')==='yes');if(!get('hc-analytics'))box.hidden=false;
  for(const [id,value]of [['analytics-accept','yes'],['analytics-decline','no']])document.getElementById(id)?.addEventListener('click',()=>{set('hc-analytics',value);box.hidden=true;analytics(value==='yes');});
  document.getElementById('analytics-settings')?.addEventListener('click',()=>{box.hidden=false;document.getElementById('analytics-decline').focus();});

  // Below-the-fold scroll reveal (never hides above-the-fold LCP content)
  if('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const targets=[...document.querySelectorAll('.exclusive-card,.tool-grid .tool-card,.how-section li,.spec-section,.guide-section,.faq-section,.blog-preview .post-card,.blog-home .post-card')].filter(el=>el.getBoundingClientRect().top>window.innerHeight*0.92);
    if(targets.length){
      const io=new IntersectionObserver((entries)=>{
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          entry.target.classList.add('hc-in');
          io.unobserve(entry.target);
        }
      },{threshold:0.06,rootMargin:'0px 0px -20px 0px'});
      targets.forEach((el,i)=>{el.style.transitionDelay=`${(i%6)*35}ms`;el.classList.add('hc-will-reveal');io.observe(el);});
      const revealAll=()=>document.querySelectorAll('.hc-will-reveal').forEach(el=>{el.style.transitionDelay='0ms';el.classList.add('hc-in');});
      document.getElementById('tool-search')?.addEventListener('input',revealAll,{once:true});
      for(const b of document.querySelectorAll('[data-cat]'))b.addEventListener('click',revealAll,{once:true});
    }
  }

  // Blog category filters
  const blogGrid=document.getElementById('blog-post-grid');
  if(blogGrid){
    const btns=[...document.querySelectorAll('[data-blog-cat]')];
    for(const btn of btns){
      btn.addEventListener('click',()=>{
        const cat=btn.dataset.blogCat;
        for(const b of btns){const on=b===btn;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));}
        for(const card of blogGrid.querySelectorAll('.post-card'))card.hidden=cat!=='all'&&card.dataset.blogCat!==cat;
      });
    }
  }
})();
