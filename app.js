'use strict';
const el=id=>document.getElementById(id);
const make=(tag,attrs={})=>{
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const k in attrs) node.setAttribute(k,attrs[k]);
 return node;
};
const group=(x,y,scale=1,sy=scale)=>make('g',{transform:'translate('+x+' '+y+') scale('+scale+' '+sy+')'});
const ref=(key,x=0,y=0)=>make('use',{href:'lettering.svg#'+key,x,y});
const bold={0:34,1:23,2:34,3:33,4:34,5:32,6:34,7:31,8:34,9:34,'#':45,':':14,P:33,A:41,M:49};
const normal={0:21,1:14,2:20,3:21,4:21,5:20,6:21,7:19,8:21,9:21,'-':14};
function glyphs(str,heavy=false){
 const line=group(0,0);
 let width=0;
 for(const c of str){
   const id=(heavy?'b':'r')+({'#':'n',':':'colon','-':'minus'}[c]||c);
   const glyph=el(id)?make('use',{href:'#'+id,x:width}):ref(id,width);
   line.append(glyph);
   width+=(heavy?bold:normal)[c];
 }
 return {line,width};
}
function etaAfterFiveMinutes(now){
 const t=new Date(now.getTime()+300000),hour=t.getHours();
 const pad=n=>String(n).padStart(2,'0');
 return pad(hour%12||12)+':'+pad(t.getMinutes())+(hour<12?'AM':'PM');
}
function renderOrder(x){
 const {line,width}=glyphs('#'+x,true);
 const title=el('title'),mine=el('mine');
 const heading=group((944-196-width)/2,0);
 heading.append(ref('order',-306),line.cloneNode(true));
 heading.lastChild.setAttribute('transform','translate(196 256)');
 title.replaceChildren(heading);
 title.setAttribute('aria-label','Order #'+x);
 const right=group(909-width*.825,1638.8,.825);
 right.append(line);
 mine.replaceChildren(right);
 mine.setAttribute('aria-label','Your order #'+x);
 const tiles=el('tiles');
 tiles.replaceChildren();
 [x-7,x-4,x-3,x-2,x-1,x].forEach((num,i)=>{
   const {line,width}=glyphs(String(num));
   const center=[174.75,472.75,770][i%3];
   const scale=Math.min(1,(i===5?130:236)/width);
   const tile=group(center-width*scale/2,i<3?1814:1924.5,scale,1);
   tile.setAttribute('role','listitem');
   tile.setAttribute('aria-label',(i===5?'Your order, order in':i?'Preparing':'Ready')+' #'+num);
   tile.append(line);
   tiles.append(tile);
 });
}
function renderTime(time){
 const {line,width}=glyphs(time,true);
 const big=el('estimate');
 const run=group(38,424);
 run.append(line);
 const divider=38+width+18;
 big.replaceChildren(run,make('path',{d:'M'+divider+' 428v39',stroke:'#ccc','stroke-width':2.5}),ref('next',divider+21-298));
 big.setAttribute('aria-label',time+", You're next");
 const small=el('pickupTime');
 const row=group(793,1694);
 const numbers=group(0,0);
 let left=0;
 for(const c of time.slice(0,5)){
   if(c===':'){
     for(const cy of [11,23])numbers.append(make('circle',{cx:left+3,cy,r:1.67}));
     left+=6;
   }else{
     const digit=glyphs(c);
     digit.line.setAttribute('transform','translate('+left+' 0)');
     numbers.append(digit.line);left+=digit.width;
   }
 }
 numbers.setAttribute('transform','translate(0 .65) scale('+(71/left)+' .86)');
 numbers.setAttribute('stroke','white');
 numbers.setAttribute('stroke-width','.57');
 numbers.setAttribute('paint-order','fill stroke');
 row.append(numbers,ref('small'+time.slice(-2),71));
 small.replaceChildren(row);small.setAttribute('aria-label','Pickup '+time);
}
const field=el('number');
let selected,eta;
el('entry').addEventListener('submit',event=>{
 event.preventDefault();
 if(!/^[0-9]{1,9}$/.test(field.value))return;
 selected=Number(field.value);
 eta=etaAfterFiveMinutes(new Date());
 field.blur();renderOrder(selected);renderTime(eta);
 el('start').hidden=true;
 el('screen').hidden=false;
 document.title='Order #'+selected+' · Pickup Preview';
 if(location.hash!=='#order')history.pushState(null,'','#order');
 window.scrollTo(0,0);
});
function edit(){
 el('screen').hidden=true;
 el('start').hidden=false;
 document.title='Campus Pickup · Order Preview';
 window.scrollTo(0,0);
 field.focus({preventScroll:true});field.select();
}
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
el('close').onclick=()=>{history.replaceState(null,'',location.pathname+location.search);edit()};
window.addEventListener('popstate',()=>{
 if(!location.hash)edit();
 else if(selected!==undefined){field.blur();el('start').hidden=true;el('screen').hidden=false}
});
function showInfo(details){
 el('dialogTitle').textContent=details?'Order #'+selected:'Order help';
 el('dialogBody').textContent=details?
 'Traditions at Scott - Mongolian Grill\n160 W Woodruff Ave\n\nIn queue · Pickup '+eta+'\n\nSimulated order for preview only.':
 'This preview can’t change or cancel an order. For a real order, open your order history in Grubhub and select Help.';
 el('info').showModal();
}
el('details').onclick=()=>showInfo(true);
el('support').onclick=el('help').onclick=()=>showInfo(false);
