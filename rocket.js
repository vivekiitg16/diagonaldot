/* ================= ROCKET CURSOR (mouse only) ================= */
(function(){
 if(window.matchMedia('(prefers-reduced-motion:reduce)').matches||!window.matchMedia('(pointer:fine)').matches)return;
 var $=function(id){return document.getElementById(id)};
 document.body.insertAdjacentHTML('afterbegin','<canvas id="trail" aria-hidden="true"></canvas> <div id="rocket" aria-hidden="true"><svg viewBox="0 0 24 30">  <path class="flame" d="M9.8 16.5h4.4C14 20 12.8 21.5 12 24c-.8-2.5-2-4-2.2-7.5z" fill="#E5482D"/>  <g stroke-linecap="round" stroke-linejoin="round"><g fill="#121110" stroke="#121110" stroke-width="3.6"><path d="M7.5 12.5L5 15.5V19l2.5-3M16.5 12.5l2.5 3V19l-2.5-3M10.5 18.5V20M13.5 18.5V20"/><path d="M12 3c3 2.2 4.5 5.2 4.5 8.5V16h-9v-4.5C7.5 8.2 9 5.2 12 3z"/></g><g fill="#121110" stroke="#F5F3F0" stroke-width="1.4"><path d="M7.5 12.5L5 15.5V19l2.5-3M16.5 12.5l2.5 3V19l-2.5-3M10.5 18.5V20M13.5 18.5V20"/><path d="M12 3c3 2.2 4.5 5.2 4.5 8.5V16h-9v-4.5C7.5 8.2 9 5.2 12 3z"/></g></g>  <circle cx="12" cy="10" r="1.8" fill="#E5482D"/></svg></div>');
 var rk=$('rocket'),flame=rk.querySelector('.flame'),tc=$('trail'),tx=tc.getContext('2d'),root=document.documentElement;
 var inside=false,sx=0,sy=0,x=0,y=0,ax=0,ay=0,lx=0,ly=0,lt=0,moved=0,speed=0,ang=-45,head=-45,pts=[],on=false,loop=0;
 function size(){var d=Math.min(2,window.devicePixelRatio||1);tc.width=innerWidth*d;tc.height=innerHeight*d;tx.setTransform(d,0,0,d,0,0)}
 size();window.addEventListener('resize',size);
 function turn(a,b){return ((b-a)%360+540)%360-180}
 function hide(){on=false;rk.style.opacity=0;root.classList.remove('rocket-on');pts=[];tx.clearRect(0,0,innerWidth,innerHeight);cancelAnimationFrame(loop)}
 document.addEventListener('pointermove',function(e){
  if(e.pointerType==='touch'){hide();return}
  var now=performance.now();
  /* text fields keep the normal caret so typing stays easy */
  inside=true;sx=e.clientX;sy=e.clientY;
  if(e.target.closest&&e.target.closest('input,textarea,select')){hide();return}
  if(!on){on=true;x=ax=lx=e.clientX;y=ay=ly=e.clientY;lt=now;root.classList.add('rocket-on');rk.style.opacity=1;loop=requestAnimationFrame(draw)}
  x=e.clientX;y=e.clientY;
  var step=Math.hypot(x-lx,y-ly),v=step/Math.max(8,now-lt);speed=speed*.6+v*.4;lx=x;ly=y;lt=now;if(step>0)moved=now;
  /* nose points the way the mouse is travelling */
  if(Math.hypot(x-ax,y-ay)>6){head=Math.atan2(y-ay,x-ax)*180/Math.PI+90;ax=x;ay=y}
  rk.classList.toggle('over',!!(e.target.closest&&e.target.closest('a,button,summary,label')));
 },{passive:true});
 document.documentElement.addEventListener('mouseleave',function(){inside=false;hide()});
 window.addEventListener('blur',function(){inside=false;hide()});
 /* scrolling moves content under a still mouse without a pointermove: look again */
 var sq=0;
 window.addEventListener('scroll',function(){if(!inside||sq)return;sq=requestAnimationFrame(function(){sq=0;
  var t=document.elementFromPoint(sx,sy),field=!!(t&&t.closest('input,textarea,select'));
  if(field){if(on)hide();return}
  if(!on){on=true;x=ax=sx;y=ay=sy;root.classList.add('rocket-on');rk.style.opacity=1;loop=requestAnimationFrame(draw)}
  rk.classList.toggle('over',!!(t&&t.closest('a,button,summary,label')))})},{passive:true});
 function draw(now){
  /* settle into the idle pose gradually: wait 0.4s, then ease in and out over 1.6s */
  var rest=now-moved-400,idle=rest>0,e=Math.max(0,Math.min(1,rest/1600));e=e*e*(3-2*e);
  var want=head,bob=0,sway=0,hover=Math.sin(now/150)*5*e;
  if(now-moved>60)speed*=.85;
  
  /* pages can ask the rocket to point down (0 to 1) */
  if(window.rocketSwing){var n=window.rocketSwing(x,y);if(n>0){want+=turn(want,180)*n;if(n>.85)bob=Math.sin(now/170)*5*(1-e)}}
  ang+=turn(ang,want)*.18;
  rk.style.transform='translate('+(x+hover*Math.sin(ang*Math.PI/180)).toFixed(2)+'px,'+(y+bob-hover*Math.cos(ang*Math.PI/180)).toFixed(2)+'px) rotate('+(ang+sway).toFixed(1)+'deg)';
  var f=(.75+Math.min(1,speed/2)*.7)*(1-e)+.55*e+Math.sin(now/45)*.15;
  flame.style.transform='scaleY('+f.toFixed(2)+')';
  /* trail from the tail, only when moving fast */
  var a=(ang-90)*Math.PI/180;
  if(speed>1.1&&!idle)pts.push({x:x-Math.cos(a)*26,y:y-Math.sin(a)*26,t:now});
  else if(pts.length&&pts[pts.length-1])pts.push(null);
  while(pts.length&&(!pts[0]||now-pts[0].t>380))pts.shift();
  tx.clearRect(0,0,innerWidth,innerHeight);tx.lineCap='round';
  for(var i=1;i<pts.length;i++){var p=pts[i-1],q=pts[i];if(!p||!q)continue;var life=Math.max(0,1-(now-q.t)/380);
   tx.strokeStyle='rgba(229,72,45,'+(life*.85).toFixed(2)+')';tx.lineWidth=2+life*8;tx.beginPath();tx.moveTo(p.x,p.y);tx.lineTo(q.x,q.y);tx.stroke()}
  if(on)loop=requestAnimationFrame(draw)}
})();
