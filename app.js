/* Raise this and the number in version.json together. Open apps then update themselves. */
var V = 3;
var SITE = 'https://ulsk1928.github.io/clinify-reps/';
var PRE = (new URLSearchParams(location.search).get('uni')||'').slice(0,80);
var $ = function(i){return document.getElementById(i)};
var S = null, camp = '', busy = false, loadedAt = 0, pending = null, shortName = '';
var YEARS = ['1','2','3','4','5','6','Foundation'];
var mem = {};
function load(k){try{var v=localStorage.getItem('clinify-'+k);if(v!==null)return JSON.parse(v)}catch(e){}return mem[k]||null}
function save(k,v){mem[k]=v;try{localStorage.setItem('clinify-'+k,JSON.stringify(v))}catch(e){}}
var receipts = load('receipts') || {};
function newId(){var a=new Uint8Array(16);crypto.getRandomValues(a);return [].map.call(a,function(b){return ('0'+b.toString(16)).slice(-2)}).join('')}
/* One answer per call, and never wait for ever. */
function call(fn,args,ok,bad){
  /* Try twice by itself. Every save has its own id, so the tracker never counts it twice. */
  once(fn,args,ok,function(){if(navigator.onLine===false)bad();else setTimeout(function(){once(fn,args,ok,bad)},1200)});
}
function once(fn,args,ok,bad){
  var over=false,t=setTimeout(function(){end(bad)},40000);
  function end(f,v){if(over)return;over=true;clearTimeout(t);f(v)}
  /* Plain text keeps this a simple request, which is all Google accepts from another site. */
  fetch(API,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:fn,args:args})})
    .then(function(r){return r.json()}).then(function(v){if(v&&v.ok)end(ok,v.ok);else end(bad)}).catch(function(){end(bad)});
}
function net(what){return navigator.onLine===false?"You're offline. Connect and tap again.":"That didn't "+what+". Tap again, it won't count twice."}
function opt(sel,val,text){var o=document.createElement('option');o.value=val;o.textContent=text;sel.appendChild(o)}
function current(){for(var i=0;i<S.campaigns.length;i++)if(S.campaigns[i].name===camp)return S.campaigns[i];return S.campaigns[0]}
/* "Black Friday / End Of November 2026" reads as "Black Friday", "Christmas 2026" as "Christmas". */
function nice(n){return n.split(' / ')[0].replace(/ 20[0-9][0-9]$/,'')}
function key(c){return (c||camp)+'|'+$('uni').value}
function mine(c){var r=receipts[key(c)];return typeof r==='string'?{id:r}:r}
function picked(){return {years:$('onyear').checked?YEARS.filter(function(p,i){return $('w'+i).checked}):[],societies:$('onsoc').checked?socs().map(function(i){return i.value.trim()}).filter(Boolean):[]}}
function socs(){return [].slice.call($('socs').querySelectorAll('input'))}
function addSoc(v){var n=socs().length+1,i=document.createElement('input');i.type='text';i.maxLength=80;i.value=v||'';i.id='soc'+n;i.setAttribute('aria-label','Society '+n);$('socs').appendChild(i);$('moresoc').hidden=n>=8;return i}
function setSocs(list){$('socs').textContent='';(list.length?list:['']).forEach(addSoc)}
function used(){return ['onyear','noyear','onsoc','nosoc'].some(function(x){return $(x).checked})||$('note').value}
function open2(){$('yearbox').hidden=!$('onyear').checked;$('socbox').hidden=!$('onsoc').checked}
function join(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
function yrs(a){return (a.length>1?'Years ':'Year ')+join(a)}
function missing(){var got=current().years[$('uni').value]||[];return [1,2,3,4,5].filter(function(y){return got.indexOf(y)<0})}
function tips(){
  var uni=$('uni').value,m=missing();
  $('tip').textContent=(uni&&m.length&&m.length<5?uni+' still needs '+yrs(m)+'. ':'')+
    (uni&&!m.length?uni+' has years 1 to 5 covered. ':'Team up with your fellow uni rep so it goes to every year group chat.');
  $('lefthead').textContent=m.length?'Still to cover: '+yrs(m):'Years 1 to 5 are all covered';
  $('left').textContent=m.length?'Message your fellow uni rep so every year group chat gets it.':'Nothing left to do for this one.';
  $('nudge').hidden=!m.length;
  var w=(mine()||{}).w||{},had=w.years||[],nums=had.filter(function(y){return y!=='Foundation'}),c=nice(current().name);
  $('nudge').href='https://wa.me/?text='+encodeURIComponent('Hey! '+(nums.length?"I've posted the Clinify "+c+' promo in '+yrs(nums)+'. ':"I've posted the Clinify "+c+' promo. ')+'Could you post it in '+yrs(m)+' if you can? Then mark it here: '+SITE+'?uni='+encodeURIComponent(uni));
  var d=current().done.slice().sort(function(a,b){return a.localeCompare(b)});
  $('list').textContent=d.length?d.join(', '):'None yet. Yours could be the first.';
}
function kind(){return $('pre').checked?'Pre-clinical':$('clin').checked?'Clinical':''}
function stage(){var s=$('stage').value;return s.length===1?'Year '+s:s}
function progress(){
  var c=current();$('camp').textContent=nice(c.name)+' promotion';marks();
  $('prog').hidden=false;$('ptext').textContent=c.sent+' of '+c.total+' med schools done';
  $('pbar').style.width=(c.total?100*c.sent/c.total:0)+'%';
  var uni=$('uni').value,on=uni&&c.done.indexOf(uni)>=0&&!mine();
  $('already').hidden=!on;$('already').textContent=on?uni+' is already ticked. If you posted it too, add yours below.':'';
  tips();
}
/* The promotion list: which one is on now, and what this rep has already marked. */
function marks(){
  var uni=$('uni').value,left=[];
  S.campaigns.forEach(function(c,i){
    var gone=uni&&c.absent.indexOf(uni)>=0,did=uni&&mine(c.name);
    $('c'+i).checked=c.name===camp;$('c'+i).disabled=!!gone;
    $('s'+i).textContent=gone?'Not for your uni':did?'You marked this':uni&&c.done.indexOf(uni)>=0?'Uni already ticked':i?'Earlier':'On now';
    if(!gone&&!did&&c.name!==camp)left.push(c);
  });
  $('others').textContent='';$('more').hidden=!left.length;
  left.forEach(function(c){var b=document.createElement('button');b.type='button';b.className='plain';b.textContent='Mark '+nice(c.name);
    b.onclick=function(){if(busy)return;camp=c.name;fill();$('err').textContent='';show();window.scrollTo(0,0)};$('others').appendChild(b)});
}
function who(open){
  var known=!open&&$('uni').value&&$('name').value.trim().indexOf(' ')>0&&kind()&&stage();
  $('mebox').hidden=!known;$('who').hidden=!!known;
  $('mename').textContent=$('name').value.trim();$('meuni').textContent=$('uni').value+', '+kind().toLowerCase()+' rep, '+stage();
}
function screen(id){['load','form','done'].forEach(function(s){$(s).hidden=s!==id})}
function show(){
  progress();
  if(!mine()){screen('form');return}
  var m=mine();$('donetext').textContent=$('uni').value+' is ticked off for '+nice(camp)+'.';$('saved').textContent=m.t?'Saved to the Clinify tracker, '+m.t:'';screen('done');
}
function fill(p,n){
  var had=!!(p&&p.years),so=had?(p.societies||(p.society?[p.society]:[])):[];p=had?p:{years:[]};
  YEARS.forEach(function(x,i){$('w'+i).checked=p.years.indexOf(x)>=0});
  $('onyear').checked=p.years.length>0;$('noyear').checked=had&&!p.years.length;$('onsoc').checked=so.length>0;$('nosoc').checked=had&&!so.length;setSocs(so);$('note').value=n||'';open2();
}
function start(s){
  var first=!S,uni=$('uni').value,open=$('mebox').hidden;
  S=s;loadedAt=Date.now();
  if(!s.campaigns.length||!s.unis.length){$('spin').hidden=true;$('loadtext').textContent='Nothing to post right now. Check back soon.';$('retry').hidden=false;$('prog').hidden=true;S=null;screen('load');return}
  $('uni').textContent='';$('camps').textContent='';
  opt($('uni'),'','Choose your uni');
  s.unis.forEach(function(u){opt($('uni'),u,u)});
  if(!s.campaigns.some(function(c){return c.name===camp}))camp=s.campaigns[0].name;
  s.campaigns.forEach(function(c,i){
    var l=document.createElement('label'),r=document.createElement('input'),t=document.createElement('span'),m=document.createElement('small');
    c.absent=c.absent||[];l.className='camp';r.type='radio';r.name='c';r.id='c'+i;m.id='s'+i;t.textContent=nice(c.name);t.appendChild(m);l.appendChild(r);l.appendChild(t);$('camps').appendChild(l);
    r.onchange=function(){camp=c.name;show()}});
  $('msg').textContent=s.message;$('msgbox').hidden=!s.message;
  if(first){
    var me=load('me')||{};
    uni=me.uni||PRE||load('link')||'';$('name').value=me.name||'';$('pre').checked=me.kind==='Pre-clinical';$('clin').checked=me.kind==='Clinical';$('stage').value=me.year||'';open=false;
  }
  if(s.unis.indexOf(uni)>=0)$('uni').value=uni;else open=true;
  who(open);show();
}
function begin(){
  $('retry').hidden=true;$('spin').hidden=false;$('loadtext').textContent='Opening...';screen('load');
  call('getState',[],start,function(){$('spin').hidden=true;$('loadtext').textContent=navigator.onLine===false?"You're offline.":"Couldn't open it.";$('retry').hidden=false});
}
YEARS.forEach(function(w,n){
  var l=document.createElement('label'),i=document.createElement('input'),t=document.createElement('span');
  i.type='checkbox';i.value=w;i.id='w'+n;t.textContent=n<6?'Year '+w:w;l.appendChild(i);l.appendChild(t);$('years').appendChild(l)});
['onyear','noyear','onsoc','nosoc'].forEach(function(x){$(x).onchange=open2});
setSocs([]);$('moresoc').onclick=function(){addSoc().focus()};
$('all').onclick=function(){for(var i=0;i<5;i++)$('w'+i).checked=true};
$('retry').onclick=begin;
$('uni').onchange=progress;
$('change').onclick=function(){who(true);$('uni').focus()};
$('copy').onclick=function(){
  var b=this,done=function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy message'},1800)};
  var old=function(){var t=document.createElement('textarea');t.value=S.message;document.body.appendChild(t);t.select();
    var ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();
    if(ok)done();else b.textContent='Press and hold the message to copy it'};
  if(navigator.clipboard)navigator.clipboard.writeText(S.message).then(done,old);else old();
};
function stop(text,el){$('err').textContent=text;if(el)el.focus()}
function lock(on){busy=on;$('go').disabled=on;$('go').textContent=on?'Saving...':"I've posted it";[].forEach.call($('form').querySelectorAll('input,select,textarea,button'),function(e){e.disabled=on});if(!on)marks()}
$('go').onclick=function(){
  if(busy)return;
  var uni=$('uni').value,name=$('name').value.trim().split(' ').filter(Boolean).join(' '),c=camp,w=picked(),note=$('note').value.trim();
  $('err').textContent='';
  if(!uni){who(true);return stop('Choose your uni first.',$('uni'))}
  if(!name){who(true);return stop('Add your full name.',$('name'))}
  /* Some people have one name, so a second tap lets it through. */
  if(name.indexOf(' ')<0&&shortName!==name){shortName=name;who(true);return stop('Add your last name too. Only have one name? Tap again.',$('name'))}
  if(!kind()){who(true);return stop('Tap pre-clinical or clinical.',$('pre'))}
  if(!stage()){who(true);return stop('Choose what year you are in.',$('stage'))}
  if(current().absent.indexOf(uni)>=0)return stop('Your uni is not in that promotion. Choose another one.',$('c0'));
  if(!$('onyear').checked&&!$('noyear').checked)return stop('Did you send it to any year group chats? Tap Yes or No.',$('onyear'));
  if($('onyear').checked&&!w.years.length)return stop('Tick which years you sent it to.',$('w0'));
  if(!$('onsoc').checked&&!$('nosoc').checked)return stop('Did you send it to any societies? Tap Yes or No.',$('onsoc'));
  if($('onsoc').checked&&!w.societies.length)return stop('Add which society you sent it to.',socs()[0]);
  if(!w.years.length&&!w.societies.length)return stop("Send it to a year group chat or a society first, then come back.",$('onyear'));
  $('name').value=name;var rep={kind:kind(),year:$('stage').value};save('me',{uni:uni,name:name,kind:rep.kind,year:rep.year});
  /* The same answer keeps the same id, so a retry can never be saved twice. */
  var sig=JSON.stringify([c,uni,name,w,note,rep]);
  if(!pending||pending.sig!==sig)pending={sig:sig,id:newId()};
  lock(true);
  call('markSent',[c,uni,name,w,note,pending.id,rep],function(r){
    lock(false);
    if(!r||r.error){stop(r?r.error:net('save'));return}
    pending=null;receipts[key()]={id:r.receipt,w:w,n:note,t:new Date().toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};save('receipts',receipts);
    var k=current();k.sent=r.sent;if(k.done.indexOf(uni)<0)k.done.push(uni);k.years[uni]=r.years||[];
    who(false);show();window.scrollTo(0,0);$('done').focus();
    try{if(window.confetti)confetti({particleCount:70,spread:75,startVelocity:32,origin:{y:.3},colors:['#41d89f','#8ff0cb','#ffffff'],disableForReducedMotion:true})}catch(e){}
  },function(){lock(false);stop(net('save'))});
};
$('edit').onclick=function(){
  if(busy)return;var r=mine()||{};fill(r.w,r.n);$('err').textContent='';screen('form');window.scrollTo(0,0);
};
$('undo').onclick=function(){
  if(busy)return;busy=true;var b=this;b.textContent='Undoing...';$('err2').textContent='';
  var end=function(){busy=false;b.textContent='Undo, I tapped by mistake'};
  call('undoSent',[mine().id],function(r){
    end();delete receipts[key()];save('receipts',receipts);fill();
    screen('form');progress();$('already').hidden=true;call('getState',[],function(s){if(!busy)start(s)},function(){});
  },function(){end();$('err2').textContent=net('undo')});
};
/* Opened again later from the Home Screen: get the newest campaign and counts. */
function typing(){return !$('form').hidden&&used()}
document.addEventListener('visibilitychange',function(){
  if(document.hidden||busy)return;
  fresh();
  if(!S||Date.now()-loadedAt<300000||typing())return;
  loadedAt=Date.now();
  call('getState',[],function(s){if(busy||typing())return;camp='';start(s)},function(){});
});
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
function gate(){
  $('gate').hidden=false;if(PRE)save('link',PRE);
  /* Without the manifest, iPhone keeps the full link, so a rep's uni comes with it. */
  if(apple&&document.querySelector('link[rel=manifest]'))document.querySelector('link[rel=manifest]').remove();
  $('install').hidden=!ask||!droid;
  $('iossteps').hidden=!apple;$('droidsteps').hidden=!droid||!!ask;$('desksteps').hidden=apple||droid;$('steps').hidden=droid&&!!ask;
  $('safari').hidden=/Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS|GSA|Instagram|FBAN/.test(ua);
  if(!apple&&!droid){$('gatehead').textContent='Open this on your phone';$('gatelead').textContent='Clinify Reps is a phone app.';$('have').hidden=true}
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;if(!onHome)gate()});
window.addEventListener('appinstalled',function(){if(onHome)return;$('gatehead').textContent='Added!';$('gatelead').textContent='Now open Clinify Reps from your Home Screen.';$('install').hidden=true;$('steps').hidden=true;$('have').hidden=true});
$('install').onclick=function(){if(ask)ask.prompt();ask=null;gate()};
$('share').hidden=!navigator.share;
$('share').onclick=function(){navigator.share({title:'Clinify Reps',text:'Mark your Clinify promo posts here',url:SITE}).catch(function(){})};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
if(onHome){fresh();begin()}else gate();
