/* Raise this and the number in version.json together. Open apps then update themselves. */
var V = 5;
/* Same link for ever: when a newer version is out, load it, but never while someone is filling it in. */
function fresh(){
  fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
    if(j.v>V&&!busy&&!typing()&&load('tried')!==j.v){save('tried',j.v);location.reload()}
  }).catch(function(){});
}
/* The app only opens from the Home Screen. In a browser, show how to add it. ?here=1 is a way in for the team. */
var ask=null,ua=navigator.userAgent,q=new URLSearchParams(location.search);
var apple=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),droid=/Android/.test(ua);
var onHome=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: minimal-ui)').matches||q.has('home')||q.has('here');
function steps(){$('iossteps').hidden=!$('isios').checked;$('droidsteps').hidden=!$('isdroid').checked}
$('isios').onchange=$('isdroid').onchange=steps;
function gate(){
  $('gate').hidden=false;if(PRE)save('link',PRE);
  /* Without the manifest, iPhone keeps the full link, so a rep's uni comes with it. */
  if(apple&&document.querySelector('link[rel=manifest]'))document.querySelector('link[rel=manifest]').remove();
  $('install').hidden=!ask||!droid;
  /* Each list starts with "open it in Safari / Chrome" unless they are already there. */
  $('safari').hidden=apple&&/Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS|GSA|Instagram|FBAN/.test(ua);
  $('chrome').hidden=droid&&/Chrome/.test(ua)&&!/SamsungBrowser|EdgA|OPR|Instagram|FBAN|; wv/.test(ua);
  if(!$('isios').checked&&!$('isdroid').checked)$(droid?'isdroid':'isios').checked=true;
  steps();
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;if(!onHome&&!desk)gate()});
window.addEventListener('appinstalled',function(){if(desk){$('desk').hidden=true;return}if(onHome)return;$('gatehead').textContent='Added!';$('gatelead').textContent='Now open Clinify Reps from your Home Screen.';['install','steps','have'].forEach(function(x){$(x).hidden=true});document.querySelector('.pick').hidden=true});
$('install').onclick=function(){if(ask)ask.prompt();ask=null;gate()};
$('share').hidden=!navigator.share;
$('share').onclick=function(){navigator.share({title:'Clinify Reps',text:'Mark your Clinify promo posts here',url:SITE}).catch(function(){})};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
/* A computer opens the app straight away, and says once how to keep it as an app. Phones add it to the Home Screen first. */
var desk=!apple&&!droid;
if(desk&&!onHome){if(PRE)save('link',PRE);$('desk').hidden=false}
if(onHome||desk){fresh();begin()}else gate();
