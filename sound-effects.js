/* Subtle interface and activity sounds. Audio starts only after a user interaction. */
(function(){
 if(window.__smartStartSoundsLoaded)return;window.__smartStartSoundsLoaded=true;
 let enabled=true,ctx=null;try{enabled=localStorage.getItem("smartstart-sounds")!=="off";}catch(_){}
 function tone(freq,duration,volume,delay=0,wave="sine"){
  if(!enabled)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{ctx=ctx||new C();if(ctx.state==="suspended")ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
   o.type=wave;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+duration+.025);
  }catch(_){}
 }
 const sounds={
  click(){tone(560,.035,.012);},
  correct(){tone(660,.09,.025);tone(880,.13,.022,.075);},
  wrong(){tone(245,.10,.022);tone(185,.12,.018,.09);}
 };
 window.smartStartPlaySound=function(type){if(sounds[type])sounds[type]();};
 const toggle=document.createElement("button");toggle.type="button";toggle.className="sound-toggle";toggle.textContent=enabled?"Sound on":"Sound off";toggle.setAttribute("aria-label","Toggle interface sounds");
 Object.assign(toggle.style,{position:"fixed",right:"14px",bottom:"14px",zIndex:"9999",border:"1px solid #d8e5f1",borderRadius:"999px",padding:"8px 12px",background:"#fff",color:"#24445f",font:"600 12px system-ui,sans-serif",boxShadow:"0 2px 10px rgba(30,60,90,.12)",cursor:"pointer"});
 toggle.addEventListener("click",()=>{enabled=!enabled;try{localStorage.setItem("smartstart-sounds",enabled?"on":"off");}catch(_){}toggle.textContent=enabled?"Sound on":"Sound off";toggle.setAttribute("aria-pressed",String(enabled));if(enabled)sounds.correct();});
 document.addEventListener("click",e=>{if(!enabled||e.target.closest(".sound-toggle"))return;const el=e.target.closest("button,a,[role=button],summary");if(el&&!el.disabled&&el.getAttribute("aria-disabled")!=="true"&&!el.matches(".option-button,.check-answer"))sounds.click();});
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>document.body.append(toggle));else document.body.append(toggle);
})();