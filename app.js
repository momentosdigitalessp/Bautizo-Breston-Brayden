'use strict';
const $=id=>document.getElementById(id);const audio=$('piano');let opened=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
for(let i=0;i<22;i++){const s=document.createElement('span');s.textContent=i%3?'✧':'✦';s.style.cssText=`left:${(i*37+9)%100}%;top:${(i*61+5)%100}%;font-size:${10+i%4*4}px;animation-delay:${-i*.31}s`; $('sparkles').append(s)}
function musicState(){const on=!audio.paused;$('music').setAttribute('aria-pressed',String(on));$('music').setAttribute('aria-label',on?'Pausar música':'Reproducir música');$('music').textContent=on?'♫':'♪';}
audio.volume=.55;audio.addEventListener('play',musicState);audio.addEventListener('pause',musicState);audio.addEventListener('error',musicState);
// Apertura super premium: 7,9 segundos. El usuario inicia esta animación
// voluntariamente; no depende de la configuración CSS de animaciones.
function playPremiumOpening(button,welcome,onFinish){
  const seal=button.querySelector('.seal'),flap=button.querySelector('.flap'),
    card=button.querySelector('.premium-card'),sheen=card.querySelector('.pr-sheen'),
    title=welcome.querySelector('h1'),eyebrow=welcome.querySelector('.eyebrow'),
    tap=welcome.querySelector('.tap');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const progress=(t,a,b)=>clamp((t-a)/(b-a));
  const ease=x=>x*x*(3-2*x);
  const lerp=(a,b,p)=>a+(b-a)*p;
  const set=(el,key,value)=>el.style.setProperty(key,String(value),'important');
  const render=t=>{
    // 0–0.65: el sello se separa del papel, con movimiento hacia adelante.
    const sealP=progress(t,0,650),sealLift=ease(sealP);
    set(seal,'opacity',1-ease(progress(t,310,650)));
    set(seal,'transform','translate(-50%,'+lerp(-50,-85,sealLift)+'%) scale('+ (1+.13*Math.sin(sealP*Math.PI)) +') rotate('+lerp(0,9,sealLift)+'deg)');
    set(tap,'opacity',1-ease(progress(t,180,560)));

    // 0.65–1.90: apertura de la solapa, sobre una bisagra fija.
    const hinge1=ease(progress(t,650,1240)),hinge2=ease(progress(t,1240,1900));
    const angle=t<1240?lerp(0,90,hinge1):lerp(90,145,hinge2);
    set(flap,'transform','perspective(1050px) rotateX('+angle+'deg)');
    set(flap,'z-index',t<1240?4:1);
    const headingOpacity=1-ease(progress(t,660,1120));
    set(title,'opacity',headingOpacity);set(eyebrow,'opacity',headingOpacity);

    // 1.95–3.75: extracción COMPLETA y lenta. El papel se ve salir
    // por encima del bolsillo; no cambia de capa mientras siga dentro.
    const rise=ease(progress(t,1950,3750));
    const forward=ease(progress(t,3750,4850));
    const hold=progress(t,4850,7150);
    const finish=ease(progress(t,7150,7900));
    const y=-107*rise+37*forward+4*finish;
    const scale=1+.12*forward+.025*Math.sin(hold*Math.PI)+.09*finish;
    const yaw=-15*Math.sin(forward*Math.PI);
    const roll=-2.6*forward+.9*hold+1.7*finish;
    set(card,'z-index',t<3750?2:6);
    set(card,'transform','translateY('+y+'%) perspective(850px) rotateY('+yaw+'deg) rotateZ('+roll+'deg) scale('+scale+')');
    if(t>=3750){
      const shadow=lerp(6,20,forward);
      set(card,'box-shadow','0 '+shadow+'px '+lerp(15,36,forward)+'px #24476165,0 0 0 1px #fff0d0 inset');
    }

    // 4.85–7.15: lectura. El brillo recorre el papel lentamente
    // sin sustituir el texto ni cambiar sus tamaños.
    const shine=ease(progress(t,4900,6250));
    set(sheen,'transform','translateX('+lerp(-125,125,shine)+'%)');

    // 7.15–7.90: el papel se acerca y se funde con la invitación.
    set(welcome,'opacity',1-finish);
  };
  button.classList.add('cinema-opening');
  welcome.classList.add('cinema-active');
  button.setAttribute('aria-disabled','true');
  render(0);
  let started=null;
  function frame(now){
    if(started===null)started=now;
    const elapsed=Math.min(7900,Math.max(0,now-started));
    render(elapsed);
    if(elapsed<7900){
      requestAnimationFrame(frame);
    }else{
      onFinish();
    }
  }
  requestAnimationFrame(frame);
}
$('open').addEventListener('click',()=>{
  if(opened)return;
  opened=true;
  audio.play().catch(musicState);
  const welcome=$('welcome');
  if(!$('open').querySelector('.premium-card')){
    $('open').classList.add('opening');
    setTimeout(()=>{welcome.hidden=true;$('invitation').hidden=false;window.scrollTo(0,0);const heroPhoto=document.querySelector('.portrait-wrap');if(heroPhoto){heroPhoto.classList.remove('photo-animate');requestAnimationFrame(()=>heroPhoto.classList.add('photo-animate'));}musicState();},2750);
    return;
  }
  playPremiumOpening($('open'),welcome,()=>{
    welcome.hidden=true;
    $('invitation').hidden=false;
    window.scrollTo(0,0);
    const heroPhoto=document.querySelector('.portrait-wrap');
    if(heroPhoto){heroPhoto.classList.remove('photo-animate');requestAnimationFrame(()=>heroPhoto.classList.add('photo-animate'));}
    musicState();
  });
});
$('music').addEventListener('click',()=>audio.paused?audio.play().catch(musicState):audio.pause());
const eventDate=new Date('2026-12-12T12:30:00-05:00').getTime();function tick(){let t=Math.max(0,Math.floor((eventDate-Date.now())/1000));const values=[Math.floor(t/86400),Math.floor(t%86400/3600),Math.floor(t%3600/60),t%60];['days','hours','minutes','seconds'].forEach((id,i)=>$(id).textContent=String(values[i]).padStart(2,'0'));if(!t)$('countmsg').textContent='¡Ha llegado el día de mi bautizo!'}tick();setInterval(tick,1000);
// V4: el giro se dibuja cuadro a cuadro sobre un único plano.
// El contenido cambia en el punto de canto: no depende de backface-visibility.
document.querySelectorAll('.flip').forEach(card=>{
  const inner=card.querySelector('.flip-inner'),front=card.querySelector('.front'),rear=card.querySelector('.rear');
  let busy=false, startTouch=null, lastTouch=-Infinity;
  function show(flipped){card.classList.toggle('is-flipped',flipped);card.setAttribute('aria-pressed',String(flipped));front.setAttribute('aria-hidden',String(flipped));rear.setAttribute('aria-hidden',String(!flipped));}
  show(false);
  function turn(){if(busy)return;busy=true;const target=card.getAttribute('aria-pressed')!=='true';const direction=target?1:-1;let start=null,swapped=false;inner.classList.add('v4-turning');
    function frame(now){if(start===null)start=now;const t=Math.min(1,(now-start)/1100);const ease=t*t*(3-2*t);const phase=ease*180;const angle=direction*(phase<90?phase:phase-180);
      if(phase>=90&&!swapped){show(target);swapped=true;}
      inner.style.setProperty('--turn',angle.toFixed(2)+'deg');inner.style.setProperty('--raise',(Math.sin(Math.PI*t)*18).toFixed(2)+'px');
      if(t<1)requestAnimationFrame(frame);else{show(target);inner.classList.remove('v4-turning');inner.style.removeProperty('--turn');inner.style.removeProperty('--raise');busy=false;}}
    requestAnimationFrame(frame);
  }
  card.addEventListener('touchstart',e=>{if(e.touches.length!==1){startTouch=null;return}const t=e.touches[0];startTouch={x:t.clientX,y:t.clientY};},{passive:true});
  card.addEventListener('touchcancel',()=>{startTouch=null},{passive:true});
  card.addEventListener('touchend',e=>{const p=startTouch;startTouch=null;const t=e.changedTouches[0];if(!p||!t||Math.hypot(t.clientX-p.x,t.clientY-p.y)>12)return;lastTouch=performance.now();if(e.cancelable)e.preventDefault();turn();},{passive:false});
  card.addEventListener('click',e=>{if(performance.now()-lastTouch<850&&e.detail!==0)return;turn();});
});

$('rsvp').addEventListener('submit',ev=>{ev.preventDefault();const name=$('guest').value.trim();if(!name){$('guest').focus();return}const message=$('answer').value==='yes'?`¡Hola! Soy ${name}. Con mucho cariño confirmo mi asistencia al bautizo de Breston Brayden Ramírez. Gracias por invitarnos a compartir este día tan especial. 🤍`:`¡Hola! Soy ${name}. Muchas gracias por la invitación al bautizo de Breston Brayden Ramírez. Lamentablemente no podré asistir. Les deseo muchas bendiciones. 🤍`;window.location.href='https://wa.me/13479812188?text='+encodeURIComponent(message)});
