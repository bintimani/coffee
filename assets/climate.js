(()=>{
const g=id=>document.getElementById(id),area=g('area'),units=g('units'),loc=g('district'),month=g('period');
const daily=[[.25,.75,2.09,3.64,15.1,14.54,8.89,13.62,14.22,12,6,.6],[.32,1.02,2.26,3.37,15.84,10.10,12.87,16.38,19.12,8.95,5.6,.32]];
const humidity=[[71.81,74.43,72.97,80.34,86.87,90.95,91.24,91.54,91.17,89.87,87.65,58.03],[70.30,72.12,74.39,79.56,86.93,90.04,90.72,90.84,89.85,88.14,85.32,54.69]];
const days=[31,28,31,30,31,30,31,31,30,31,30,31],mm=(d,m)=>daily[d][m]*days[m],volume=(d,m)=>10*mm(d,m)*area.valueAsNumber*(units.selectedIndex?0.40468564224:1);
const names=Array.from(month.options,o=>o.textContent);
const bars=names.map((name,m)=>{
 const b=document.createElement('button');
 b.title=name+' · Kenema '+mm(0,m).toFixed(2)+' mm · Kailahun '+mm(1,m).toFixed(2)+' mm';
 b.setAttribute('aria-label',b.title);
 b.innerHTML=[0,1].map(d=>'<i style="height:'+mm(d,m)/6+'%"></i>').join('')+'<span>'+name.slice(0,3)+'</span>';
 b.onclick=()=>{month.selectedIndex=m;render()};g('bars').append(b);return b;
});
function render(){
 const m=month.selectedIndex,d=loc.selectedIndex;
 bars.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===m)));
 const v=volume(d,m),valid=area.checkValidity();
 g('volume').textContent=valid?v.toLocaleString('en-US',{maximumFractionDigits:2})+' m³\n'+Math.round(v*1000).toLocaleString('en-US')+' litres':'Enter a valid positive plot size.';
 g('download').disabled=!valid;
 g('obs').textContent=loc.value+' · '+names[m]+' · '+mm(d,m).toFixed(2)+' mm ('+daily[d][m].toFixed(2)+' mm/day) · '+humidity[d][m].toFixed(1)+'% relative humidity. '+loc.options[1-d].textContent+' received '+mm(1-d,m).toFixed(2)+' mm that month.';
}
[area,units,month,loc].forEach(e=>e.oninput=e.onchange=render);
g('download').onclick=()=>{
 const lines=['Year,Month,Location,Mean mm/day,Monthly mm,Relative humidity percent,Area,Unit,Rain volume m3'];
 names.forEach((name,m)=>[0,1].forEach(d=>lines.push([2023,name,loc.options[d].textContent,daily[d][m],mm(d,m).toFixed(2),humidity[d][m],area.valueAsNumber,units.value,volume(d,m).toFixed(4)].join(','))));
 const a=document.createElement('a');a.download='Fortis-rainfall-2023.csv';a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};render();
})();
