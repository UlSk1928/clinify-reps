var SITE = 'https://ulsk1928.github.io/clinify-reps/';
var PRE = (new URLSearchParams(location.search).get('uni')||'').slice(0,80);
var $ = function(i){return document.getElementById(i)};
var S = null, busy = false, loadedAt = 0, pending = null, shortName = '';
var YEARS = ['1','2','3','4','5','6','Foundation'];
var mem = {};
function load(k){try{var v=localStorage.getItem('clinify-'+k);if(v!==null)return JSON.parse(v)}catch(e){}return mem[k]||null}
function save(k,v){mem[k]=v;try{localStorage.setItem('clinify-'+k,JSON.stringify(v))}catch(e){}}
var receipts = load('receipts') || {};
function newId(){var a=new Uint8Array(16);crypto.getRandomValues(a);return [].map.call(a,function(b){return ('0'+b.toString(16)).slice(-2)}).join('')}
/* One answer per call, and never wait for ever. */
function call(fn,args,ok,bad){
  var over=false,t=setTimeout(function(){end(bad)},40000);
  function end(f,v){if(over)return;over=true;clearTimeout(t);f(v)}
  /* Plain text keeps this a simple request, which is all Google accepts from another site. */
  fetch(API,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:fn,args:args})})
    .then(function(r){return r.json()}).then(function(v){if(v&&v.ok)end(ok,v.ok);else end(bad)}).catch(function(){end(bad)});
}
function net(what){return navigator.onLine===false?"You're offline. Connect and tap again.":"That didn't "+what+". Tap again, it won't count twice."}
function opt(sel,val,text){var o=document.createElement('option');o.value=val;o.textContent=text;sel.appendChild(o)}
function current(){for(var i=0;i<S.campaigns.length;i++)if(S.campaigns[i].name===$('which').value)return S.campaigns[i];return S.campaigns[0]}
function key(){return $('which').value+'|'+$('uni').value}
function mine(){var r=receipts[key()];return typeof r==='string'?{id:r}:r}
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
  var w=(mine()||{}).w||{},had=w.years||[],nums=had.filter(function(y){return y!=='Foundation'}),c=current().name.slice(0,-5);
  $('nudge').href='https://wa.me/?text='+encodeURIComponent('Hey! '+(nums.length?"I've posted the Clinify "+c+' promo in '+yrs(nums)+'. ':"I've posted the Clinify "+c+' promo. ')+'Could you post it in '+yrs(m)+' if you can? Then mark it here: '+SITE+'?uni='+encodeURIComponent(uni));
  var d=current().done.slice().sort(function(a,b){return a.localeCompare(b)});
  $('list').textContent=d.length?d.join(', '):'None yet. Yours could be the first.';
}
function progress(){
  var c=current();$('camp').textContent=c.name;
  $('prog').hidden=false;$('ptext').textContent=c.sent+' of '+c.total+' med schools done';
  $('pbar').style.width=(c.total?100*c.sent/c.total:0)+'%';
  var uni=$('uni').value,on=uni&&c.done.indexOf(uni)>=0&&!mine();
  $('already').hidden=!on;$('already').textContent=on?uni+' is already ticked. If you posted it too, add yours below.':'';
  tips();
}
function who(open){
  var known=!open&&$('uni').value&&$('name').value.trim().indexOf(' ')>0;
  $('mebox').hidden=!known;$('who').hidden=!!known;
  $('mename').textContent=$('name').value.trim();$('meuni').textContent=$('uni').value;
}
function screen(id){['load','form','done'].forEach(function(s){$(s).hidden=s!==id})}
function show(){
  progress();
  if(!mine()){screen('form');return}
  $('donetext').textContent=$('uni').value+' is ticked off for '+$('which').value+'.';screen('done');
}
function fill(p,n){
  var had=!!(p&&p.years),so=had?(p.societies||(p.society?[p.society]:[])):[];p=had?p:{years:[]};
  YEARS.forEach(function(x,i){$('w'+i).checked=p.years.indexOf(x)>=0});
  $('onyear').checked=p.years.length>0;$('noyear').checked=had&&!p.years.length;$('onsoc').checked=so.length>0;$('nosoc').checked=had&&!so.length;setSocs(so);$('note').value=n||'';open2();
}
function start(s){
  var first=!S,uni=$('uni').value,camp=$('which').value,open=$('mebox').hidden;
  S=s;loadedAt=Date.now();
  if(!s.campaigns.length||!s.unis.length){$('spin').hidden=true;$('loadtext').textContent='Nothing to post right now. Check back soon.';$('retry').hidden=false;$('prog').hidden=true;S=null;screen('load');return}
  $('uni').textContent='';$('which').textContent='';
  opt($('uni'),'','Choose your uni');
  s.unis.forEach(function(u){opt($('uni'),u,u)});
  s.campaigns.forEach(function(c,i){opt($('which'),c.name,c.name+(i?' (the one before)':''))});
  $('msg').textContent=s.message;$('msgbox').hidden=!s.message;
  if(first){
    var me=load('me')||{};
    uni=PRE||me.uni||'';$('name').value=me.name||'';open=false;
  }
  if(s.unis.indexOf(uni)>=0)$('uni').value=uni;else open=true;
  if(s.campaigns.some(function(c){return c.name===camp}))$('which').value=camp;else{$('prevbox').hidden=true}
  $('older').hidden=s.campaigns.length<2||!$('prevbox').hidden;
  if(s.campaigns[1])$('older').textContent='Mark '+s.campaigns[1].name.slice(0,-5)+' instead';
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
$('which').onchange=show;
$('uni').onchange=progress;
$('change').onclick=function(){who(true);$('uni').focus()};
$('older').onclick=function(){$('prevbox').hidden=false;this.hidden=true;if(S.campaigns[1])$('which').value=S.campaigns[1].name;show();if(!$('form').hidden)$('which').focus()};
$('copy').onclick=function(){
  var b=this,done=function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy message'},1800)};
  var old=function(){var t=document.createElement('textarea');t.value=S.message;document.body.appendChild(t);t.select();
    var ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();
    if(ok)done();else b.textContent='Press and hold the message to copy it'};
  if(navigator.clipboard)navigator.clipboard.writeText(S.message).then(done,old);else old();
};
function stop(text,el){$('err').textContent=text;if(el)el.focus()}
function lock(on){busy=on;$('go').disabled=on;$('go').textContent=on?'Saving...':"I've posted it";[].forEach.call($('form').querySelectorAll('input,select,textarea,button'),function(e){e.disabled=on})}
$('go').onclick=function(){
  if(busy)return;
  var uni=$('uni').value,name=$('name').value.trim().split(' ').filter(Boolean).join(' '),c=$('which').value,w=picked(),note=$('note').value.trim();
  $('err').textContent='';
  if(!uni){who(true);return stop('Choose your uni first.',$('uni'))}
  if(!name){who(true);return stop('Add your full name.',$('name'))}
  /* Some people have one name, so a second tap lets it through. */
  if(name.indexOf(' ')<0&&shortName!==name){shortName=name;who(true);return stop('Add your last name too. Only have one name? Tap again.',$('name'))}
  if(!$('onyear').checked&&!$('noyear').checked)return stop('Did you send it to any year group chats? Tap Yes or No.',$('onyear'));
  if($('onyear').checked&&!w.years.length)return stop('Tick which years you sent it to.',$('w0'));
  if(!$('onsoc').checked&&!$('nosoc').checked)return stop('Did you send it to any societies? Tap Yes or No.',$('onsoc'));
  if($('onsoc').checked&&!w.societies.length)return stop('Add which society you sent it to.',socs()[0]);
  if(!w.years.length&&!w.societies.length)return stop("Send it to a year group chat or a society first, then come back.",$('onyear'));
  $('name').value=name;save('me',{uni:uni,name:name});
  /* The same answer keeps the same id, so a retry can never be saved twice. */
  var sig=JSON.stringify([c,uni,name,w,note]);
  if(!pending||pending.sig!==sig)pending={sig:sig,id:newId()};
  lock(true);
  call('markSent',[c,uni,name,w,note,pending.id],function(r){
    lock(false);
    if(!r||r.error){stop(r?r.error:net('save'));return}
    pending=null;receipts[key()]={id:r.receipt,w:w,n:note};save('receipts',receipts);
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
document.addEventListener('visibilitychange',function(){
  if(document.hidden||busy||!S||Date.now()-loadedAt<300000)return;
  loadedAt=Date.now();if(!$('form').hidden&&used())return;
  call('getState',[],function(s){if(!busy)start(s)},function(){});
});
/* Home Screen help. Hidden once it is installed or the rep hides it. */
var ask=null,onHome=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
var apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function help(){
  var droid=/Android/.test(navigator.userAgent);
  $('get').hidden=onHome||load('hidehelp')===true||!(apple||droid||ask);$('install').hidden=!ask;
  $('how').textContent=ask?'Open it like any other app.':apple?'Tap the Share button (it may be under the three dots), then Add to Home Screen.':'Tap the three dots, then Add to Home screen.';
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;help()});
window.addEventListener('appinstalled',function(){onHome=true;help()});
$('install').onclick=function(){if(ask)ask.prompt();ask=null;help()};
$('nothanks').onclick=function(){save('hidehelp',true);help()};
help();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
begin();
