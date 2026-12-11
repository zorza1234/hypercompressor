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

  // Winter atmosphere (corner snowdrifts + subtle snow + rare Minecraft-style corner surprise buddy)
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const initWinter=()=>{
      if(document.getElementById('hc-snow-field'))return;
      const snowField=document.createElement('div');
      snowField.id='hc-snow-field';
      snowField.className='hc-snow-field';
      snowField.setAttribute('aria-hidden','true');

      for(let i=0;i<18;i++){
        const f=document.createElement('span');
        const isStar=i%5===0;
        f.className='hc-flake'+(isStar?' is-star':'');
        if(isStar){
          f.textContent='❄';
        }else{
          const sz=(4.2+(i%4)*1.5).toFixed(1);
          f.style.width=`${sz}px`;
          f.style.height=`${sz}px`;
        }
        f.style.left=`${(i*5.6+Math.random()*3.5).toFixed(1)}%`;
        f.style.setProperty('--dur',`${(10+(i%6)*2.4).toFixed(1)}s`);
        f.style.setProperty('--delay',`-${(i*1.35).toFixed(2)}s`);
        f.style.setProperty('--drift',`${((i%2===0?1:-1)*(14+(i%4)*8))}px`);
        f.style.setProperty('--op',`${(0.56+(i%4)*0.11).toFixed(2)}`);
        snowField.appendChild(f);
      }

      const driftSvg='<svg viewBox="0 0 180 68" aria-hidden="true"><path class="hc-drift-fill" d="M0,68 L0,22 C24,20 34,38 62,36 C92,34 106,50 136,52 C156,53 168,60 180,68 Z"/><path class="hc-drift-edge" stroke-width="1.5" d="M0,22 C24,20 34,38 62,36 C92,34 106,50 136,52 C156,53 168,60 180,68"/></svg>';
      const dl=document.createElement('div');dl.className='hc-corner-drift hc-corner-drift-l';dl.innerHTML=driftSvg;
      const dr=document.createElement('div');dr.className='hc-corner-drift hc-corner-drift-r';dr.innerHTML=driftSvg;

      const buddy=document.createElement('div');
      buddy.id='hc-buddy';
      buddy.className='hc-buddy is-bottom-r';
      buddy.setAttribute('role','button');
      buddy.setAttribute('tabindex','-1');
      buddy.setAttribute('aria-label','Cozy winter pixel buddy');
      buddy.innerHTML=`<span class="hc-buddy-bubble" id="hc-buddy-bubble"></span><svg viewBox="0 0 56 66" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="4" width="24" height="8" rx="3" fill="#135d66"/><circle cx="28" cy="4" r="4" fill="#f7f8f8"/><rect x="14" y="10" width="28" height="24" rx="5" fill="#172126" stroke="#5cb8c2" stroke-width="1.5"/><rect class="hc-buddy-eye" x="19" y="19" width="6" height="4" rx="1" fill="#7ccbd3"/><rect class="hc-buddy-eye" x="31" y="19" width="6" height="4" rx="1" fill="#7ccbd3"/><rect x="13" y="33" width="30" height="6" rx="2.5" fill="#c86428"/><rect x="35" y="36" width="6" height="10" rx="2" fill="#e58b54"/><rect x="19" y="39" width="18" height="18" rx="3" fill="#172126"/><rect x="8" y="39" width="8" height="15" rx="3" fill="#172126"/><rect x="40" y="39" width="8" height="15" rx="3" fill="#172126"/><rect x="3" y="34" width="12" height="12" rx="2.5" fill="#1b6f79" stroke="#f7f8f8" stroke-width="1.4"/><rect x="21" y="56" width="5" height="9" rx="2" fill="#172126"/><rect x="30" y="56" width="5" height="9" rx="2" fill="#172126"/></svg>`;

      document.body.append(snowField,dl,dr,buddy);

      const quotes=[
        'Shrunk a snowball to 10 KB!',
        'Zero ads, just cozy snow.',
        'Teleported cleanly · 0 KB wasted!',
        'Stay warm & keep files tiny!',
        'Found the secret pixel buddy!'
      ];
      let busy=false,hideTimer=null,loopTimer=null;

      const emitSparks=(x,y)=>{
        const colors=['#5cb8c2','#e58b54','#ffffff','#135d66'];
        for(let i=0;i<6;i++){
          const s=document.createElement('span');
          s.className='hc-spark-dot';
          s.style.left=`${x}px`;
          s.style.top=`${y}px`;
          s.style.background=colors[i%colors.length];
          s.style.setProperty('--tx',`${Math.round((Math.random()-0.5)*56)}px`);
          s.style.setProperty('--ty',`${Math.round(-12-Math.random()*42)}px`);
          document.body.appendChild(s);
          setTimeout(()=>s.remove(),680);
        }
      };

      const tossSnowball=(x,y)=>{
        const b=document.createElement('span');
        b.className='hc-tossed-snow';
        b.style.left=`${x}px`;
        b.style.top=`${y}px`;
        const reach=85+Math.random()*95;
        const peak=58+Math.random()*58;
        b.style.setProperty('--mx',`${Math.round(-reach*0.48)}px`);
        b.style.setProperty('--my',`${Math.round(-peak)}px`);
        b.style.setProperty('--ex',`${Math.round(-reach)}px`);
        b.style.setProperty('--ey',`${Math.round(14+Math.random()*24)}px`);
        document.body.appendChild(b);
        setTimeout(()=>{
          const r=b.getBoundingClientRect();
          emitSparks(r.left+4,r.top+4);
          b.remove();
        },900);
      };

      const throwVolley=(count=1)=>{
        for(let i=0;i<count;i++){
          setTimeout(()=>{
            if(!buddy.classList.contains('is-visible'))return;
            const pos=buddy.getBoundingClientRect();
            tossSnowball(pos.left+8,pos.top+24);
          },380+i*360);
        }
      };

      const hideBuddy=(withSparks=false)=>{
        if(withSparks){
          const r=buddy.getBoundingClientRect();
          emitSparks(r.left+r.width/2,r.top+r.height/2);
        }
        buddy.classList.remove('is-visible','has-bubble','is-hopping','is-tilting');
        busy=false;
      };

      const triggerSurprise=(forcedKind=null)=>{
        if(busy||document.hidden)return;
        busy=true;
        clearTimeout(hideTimer);

        const kinds=['snowball','snowball-volley','teleport-top','peek','hop-quote'];
        const kind=forcedKind||kinds[Math.floor(Math.random()*kinds.length)];
        const bubble=document.getElementById('hc-buddy-bubble');

        buddy.className='hc-buddy '+(kind==='teleport-top'?'is-top-r':'is-bottom-r');
        void buddy.offsetWidth;
        buddy.classList.add('is-visible');

        const r=buddy.getBoundingClientRect();
        emitSparks(r.left+28,kind==='teleport-top'?78:window.innerHeight-28);

        if(kind==='peek'){
          buddy.classList.add('is-tilting');
          if(Math.random()<0.6)throwVolley(1);
        }else if(kind==='snowball'){
          buddy.classList.add('is-hopping');
          throwVolley(1);
        }else if(kind==='snowball-volley'){
          buddy.classList.add('is-hopping');
          throwVolley(2+Math.floor(Math.random()*2));
        }else if(kind==='hop-quote'||kind==='teleport-top'){
          buddy.classList.add('is-hopping');
          if(kind==='hop-quote'&&Math.random()<0.5)throwVolley(1);
          if(bubble){
            bubble.textContent=quotes[Math.floor(Math.random()*quotes.length)];
            setTimeout(()=>buddy.classList.add('has-bubble'),260);
          }
        }

        hideTimer=setTimeout(()=>hideBuddy(kind==='teleport-top'),3900);
      };

      buddy.addEventListener('click',()=>{
        clearTimeout(hideTimer);
        const r=buddy.getBoundingClientRect();
        emitSparks(r.left+28,r.top+28);
        throwVolley(2);
        buddy.classList.add('is-hopping','has-bubble');
        const bubble=document.getElementById('hc-buddy-bubble');
        if(bubble)bubble.textContent=quotes[Math.floor(Math.random()*quotes.length)];
        hideTimer=setTimeout(()=>hideBuddy(true),3200);
      });

      const scheduleNext=()=>{
        clearTimeout(loopTimer);
        loopTimer=setTimeout(()=>{
          triggerSurprise();
          scheduleNext();
        },38000+Math.random()*34000);
      };

      // Quick friendly wave + snowball ~3s after load, then calm rare surprises (~38-72s)
      setTimeout(()=>{
        triggerSurprise('snowball');
        scheduleNext();
      },3000);
    };

    if(document.readyState==='complete'){
      setTimeout(initWinter,120);
    }else{
      window.addEventListener('load',()=>setTimeout(initWinter,120),{once:true});
    }
  }
})();
