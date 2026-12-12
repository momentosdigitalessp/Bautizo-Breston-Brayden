'use strict';
const $=id=>document.getElementById(id);const audio=$('piano');let opened=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
for(let i=0;i<22;i++){const s=document.createElement('span');s.textContent=i%3?'✧':'✦';s.style.cssText=`left:${(i*37+9)%100}%;top:${(i*61+5)%100}%;font-size:${10+i%4*4}px;animation-delay:${-i*.31}s`; $('sparkles').append(s)}
function musicState(){const on=!audio.paused;$('music').setAttribute('aria-pressed',String(on));$('music').setAttribute('aria-label',on?'Pausar música':'Reproducir música');$('music').textContent=on?'♫':'♪';}
audio.volume=.55;audio.addEventListener('play',musicState);audio.addEventListener('pause',musicState);audio.addEventListener('error',musicState);
$('open').addEventListener('click',()=>{if(opened)return;opened=true;audio.play().catch(musicState);$('open').classList.add('opening');setTimeout(()=>{$('welcome').hidden=true;$('invitation').hidden=false;window.scrollTo(0,0);const heroPhoto=document.querySelector('.portrait-wrap');if(heroPhoto){heroPhoto.classList.remove('photo-animate');requestAnimationFrame(()=>heroPhoto.classList.add('photo-animate'));}musicState();},2750)});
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

$('rsvp').addEventListener('submit',ev=>{ev.preventDefault();const name=$('guest').value.trim();if(!name){$('guest').focus();return}const message=$('answer').value==='yes'?`¡Hola! Soy ${name}. Con mucho cariño confirmo mi asistencia al bautizo de Breston Brayden Ramírez. Gracias por invitarnos a compartir este día tan especial. 🤍`:`¡Hola! Soy ${name}. Muchas gracias por la invitación al bautizo de Breston Brayden Ramírez. Lamentablemente no podré asistir. Les deseo muchas bendiciones. 🤍`;const authorization=$('reminder-opt-in')?.checked?'\n\nAutorizo recibir recordatorios de este evento por WhatsApp, si se habilita el servicio.':'';window.location.href='https://wa.me/13479812188?text='+encodeURIComponent(message+authorization)});
