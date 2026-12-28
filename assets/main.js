const $=id=>document.getElementById(id);
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',String($('links').classList.toggle('open')));
document.addEventListener('click',e=>{if(!e.target.closest('#menu')){$('links').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}});
const tabs=[...document.querySelectorAll('.tools button')];
let current=tabs[0];
function search(){
 let n=0;
 const words=$('search').value.toLowerCase().trim().split(/\s+/);
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===current)));
 for(const group of document.querySelectorAll('.group')){
  let hits=0;
  for(const a of group.querySelectorAll('a')){
   a.hidden=(current!==tabs[0]&&current.textContent!==group.querySelector('h3').textContent)||!words.every(w=>a.dataset.words.includes(w));
   if(!a.hidden)hits++;
  }
  group.hidden=!hits;n+=hits;
 }
 $('hits').textContent=n?(n+' guide'+(n===1?'':'s')):'No matches. Try “rain” or “lease”.';
}
tabs.forEach(b=>b.onclick=()=>{current=b;if(b===tabs[0])$('search').value='';search()});
$('search').oninput=search;
const requests=$('request');
const drafts={};
let active='General enquiry';
function choose(t){
 drafts[active]=$('message').value;
 active=$('topic').value=t;
 $('message').value=drafts[t]||'';
 $('tip').textContent=$('topic').selectedOptions[0].dataset.prompt;
 $('status').textContent='';
}
function ask(t,msg){
 choose(t);
 if(msg)$('message').value=msg+'\n\n'+$('message').value.replace(/^[\s\S]*?\[USD\]\s*/,'');
 $('dialog').showModal()
}
$('topic').onchange=()=>choose($('topic').value);
document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>ask(b.dataset.topic));
$('close').onclick=()=>$('dialog').close();
function body(){return ['Fortis Coffee & Cocoa Initiative — '+active,'',$('message').value.trim(),'',$('name').value.trim(),$('reply').value.trim()].join('\n').trim()}
requests.onsubmit=async e=>{
 e.preventDefault();const text=body(),encoded=encodeURIComponent(text);
 switch(e.submitter?.value){
 case 'email':location.href='mailto:fortesensl@gmail.com?subject='+encodeURIComponent('Fortis — '+active)+'&body='+encoded;break;
 case 'copy':try{await navigator.clipboard.writeText(text);$('status').textContent='Message copied.'}catch{$('fallback').value=text;$('fallback').hidden=false;$('fallback').select()}break;
 default:window.open('https://wa.me/23273808053?text='+encoded,'_blank','noopener,noreferrer')
 }
};
requests.oninput=()=>{$('fallback').hidden=true;$('status').textContent=''};
const quote=$('quote'),num=id=>$(id).valueAsNumber;
const money=(x,d=2)=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:d});
function calc(){
 const type=$('kind').value,land=type==='Land';
 $('areaUnits').hidden=!land;
 $('amountLabel').textContent=land?'Plot area':'Net weight (kg)';
 $('priceLabel').textContent=land?'Annual plot rent ($)':'Price per kg ($)';
 $('extraLabel').textContent=land?'Lease length (years)':'Transport for the lot ($)';
 $('extra').min=land?'1':'0';$('extra').step=land?'1':'any';
 $('note').textContent=land?'Flat annual rent for the whole plot, excluding fees and renewals.':'Use zero for transport if the buyer collects or delivery is included.';
 if(!quote.checkValidity()){$('result').textContent='Enter your figures to see the total.';return}
 const a=num('quantity'),p=num('price'),x=num('extra'),unit=$('unit').value;
 const ha=a*(unit==='acres'?0.40468564224:1);
 const result=land?'Total rent '+money(p*x)+'\nAnnual rent per hectare '+money(p/ha):'Total with transport '+money(a*p+x)+'\nDelivered price per kg '+money(p+x/a,4);
 $('result').textContent=result;
 return (land?'Land lease · '+a+' '+unit+' · '+money(p)+' per year for '+x+' years':type+' · '+a+' kg at '+money(p,4)+'/kg plus '+money(x)+' transport')+'\n'+result+' [USD]';
}
quote.oninput=calc;
$('kind').onchange=()=>{$('quantity').value=$('price').value='';$('extra').value=$('kind').value==='Land'?3:0;calc()};
quote.onreset=()=>requestAnimationFrame(calc);
quote.onsubmit=e=>{e.preventDefault();const msg=calc();if(msg)ask($('kind').value==='Land'?'Land lease':$('kind').value+' supply',msg)};
calc();
