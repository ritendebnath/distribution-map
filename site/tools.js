const el=id=>document.getElementById(id),money=x=>'₹'+x.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}),form=el('prices');
const fields=[
['mrp','MRP per pack (₹)',100],['tax','GST (%)',5],['cost','Factory cost per pack (₹)',45],['packs','Packs per case',24],['retail','Retailer (%)',20],['dist','Distributor (%)',10],['stock','Super stockist (%)',0],['scheme','Scheme discount (%)',2],['loss','Damage & expiry (%)',1],['freight','Freight per case (₹)',120],['days','Credit days',14],['volume','Cases per month',200],['fixed','Monthly fixed costs (₹)',30000]];
el('numbers').innerHTML=fields.map(([k,t,v])=>'<label>'+t+'<input required type="number" name="'+k+'" value="'+v+'" min="'+(['packs','mrp'].includes(k)?(k==='packs'?1:0.01):0)+'" max="'+(t.includes('%')?100:10000000)+'" step="'+(['packs','days','volume'].includes(k)?1:'any')+'"></label>').join('');
let results;
function calc(){
 results=null;
 const bad=t=>el('result').innerHTML='<p class="blue">'+t+'</p>';
 if(!form.checkValidity())return bad('Check the highlighted fields. Use a positive price, at least one pack per case and whole numbers for counts.');
 const mode=form.elements.basis.value,[m,g,c,n,r,d,s,h,l,f,a,v,z]=fields.map(([k])=>+form.elements[k].value);
 const back=(p,x)=>mode==='mrp'?p-m*x/100:mode==='sale'?p*(1-x/100):p/(1+x/100);
 const ptr=back(m,r),ptd=back(ptr,d),invoice=back(ptd,s)*(1-h/100),net=invoice/(1+g/100);
 if(net<1e-8)return bad('The discounts and seller shares leave no sales income. Check the percentages or change the basis.');
 const gross=net-c,unit=gross-net*l/100-f/n,each=unit*n,month=each*v-z;
 results=[['Price to retailer incl. GST',ptr],['Price to distributor incl. GST',ptd],['Brand invoice after discount incl. GST',invoice],['Net sales per pack before GST',net],['Gross profit per pack',gross],['Gross margin', (100*gross/net).toFixed(2)+'%'],['Contribution per case',each],['Monthly amount after fixed costs',month],['Unpaid invoices at steady sales',invoice*n*v*a/30],['Cases per month to break even',each>1e-8?String(Math.ceil(z/each-1e-10)):z===0&&Math.abs(each)<1e-8?'0':'No break-even at this price']];
 el('result').innerHTML='<div class="blue">After delivery and losses<b>'+money(unit)+' per pack</b>'+(each<=1e-8?'Each case leaves nothing to cover fixed costs. Check the price or costs.':month<0?'You still need '+money(-month)+' this month to cover fixed costs.':'Your monthly sales cover the fixed costs you entered.')+'</div>'+results.map(([t,x])=>'<div class="pair"><span>'+t+'</span><b>'+(typeof x==='number'?money(x):x)+'</b></div>').join('');
 results.unshift(['Contribution per pack',unit]);
}
const params=()=>new URLSearchParams(new FormData(form));
function restore(q){form.reset();for(const input of form.elements)if(q.has(input.name)&& (input.name!=='basis'||['mrp','sale','cost'].includes(q.get('basis'))))input.value=q.get(input.name);calc()}
form.oninput=()=>{calc();el('msg').textContent=''};form.onsubmit=e=>e.preventDefault();restore(new URLSearchParams(location.search));
el('clear').onclick=()=>{restore(new URLSearchParams());history.replaceState(null,'',location.pathname+'#margin');el('msg').textContent='Example restored.'};
function download(name,rows){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));link.download=name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
const key='distribution-plans-v1';let saved=[];
try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function renderSaved(){
 el('saved').replaceChildren();
 saved.forEach((value,i)=>{const row=document.createElement('div');row.className='actions';const q=new URLSearchParams(value);
 row.append('₹'+q.get('mrp')+' · '+q.get('volume')+' cases · '+q.get('basis'));
 for(const action of ['Load','Remove']){const btn=document.createElement('button');btn.textContent=action;btn.className='primary';btn.onclick=()=>{if(action==='Load'){restore(q);el('msg').textContent='Saved figures loaded.';el('margin').scrollIntoView()}else{saved.splice(i,1);persist()}};row.append(btn)}el('saved').append(row)})
}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved));el('msg').textContent='Saved list updated on this browser.'}catch{el('msg').textContent='Storage unavailable. Copy the link instead.'}renderSaved()}
renderSaved();
for(const id of ['save','copy','csv'])el(id).onclick=async()=>{
 if(!results){form.reportValidity();el('msg').textContent='Fix the inputs first.';return}
 const q=params();
 if(id==='save'){saved.unshift(q.toString());persist()}
 if(id==='copy'){const url=location.origin+location.pathname+'?'+q+'#margin';try{await navigator.clipboard.writeText(url);el('msg').textContent='Link copied.'}catch{prompt('Copy your link',url)}}
 if(id==='csv')download('margin',[['Item','Value'],['Basis',form.elements.basis.selectedOptions[0].text],...fields.map(([k,t])=>[t,q.get(k)]),...results.map(([t,x])=>[t,typeof x==='number'?x.toFixed(4):x])])
};
const questions=['Does it spoil within a week?','Does it need refrigeration?','Does it need a demonstration?','Will buyers need repairs?','Do most buyers live close together?','Can you afford to wait for payment?','Do customers buy it often?','Is it an impulse purchase?','Is it expensive for the buyer?','Does the seller need a licence?'];
el('choices').innerHTML=questions.map((t,i)=>'<label>'+t+'<select><option>No</option><option '+([4,6,7].includes(i)?'selected':'')+'>Yes</option></select></label>').join('');
function plan(){
 const [short,cold,demo,repair,local,credit,repeat,impulse,cost,permit]=Array.from(el('choices').elements,x=>x.selectedIndex);
 const specialist=demo||repair||cost;
 const [first,second,wait,hire,studies]=cold||short?['One short route with pre-orders','A nearby cluster of shops','Long routes until you measure waste','a route supervisor',['Amul','Nandini']]:specialist?['One specialist dealer offering appointments','A second trained dealer','Unattended counters until buyers can get help','a product trainer',['Titan','Bajaj Auto']]:local&&(impulse||repeat)?['Ten nearby shops on a walking route','A distributor serving the same area','New districts until shops reorder','a field seller',['Britannia','Emami']]:impulse?['A local distributor with an existing route','A second route in the same district','Dedicated vans until orders pay for them','a territory seller',['Parle','Dabur']]:['Direct orders with scheduled delivery','A pickup partner near repeat buyers','Bulk orders to stores until demand is clear','an order coordinator',['Bisleri','State Bank of India']];
 const tips=[permit?'Confirm seller permissions before taking an order. Use eligible partners only.':'',cold?'Check storage temperatures at every handover.':'',short?'Track unsold packs at closing time.':'',demo?'Count orders after a demonstration.':'',repair?'Name the repair contact before selling.':'',local?'Keep the first test within one neighbourhood.':'Group distant deliveries by day.',credit?'Set a written credit limit.':'Start with payment on delivery or in advance.',repeat?'Track repeat orders separately.':'Ask for referrals after delivery.',impulse?'Check shelf visibility.':'Give buyers a way to reserve ahead.',cost?'Show the full cost before taking a deposit.':''];
 el('plan').innerHTML='<h3>Try first · '+first+'</h3><p>'+tips.filter(Boolean).join(' ')+'</p><p><b>Try next</b> · '+second+'<br><b>Hold off</b> · '+wait+'<br><b>First hire to consider</b> · '+hire+'</p><div class="actions">'+studies.map(b=>'<a href="study-'+b.toLowerCase().replaceAll(' ','-')+'.html">'+b+' →</a>').join('')+'<a href="#margin">Test the cost ↑</a></div>'
}
el('choices').onchange=plan;plan();
const templates=[
['Distributor checklist','Agree on who pays for damaged stock before the first delivery. Get legal and tax advice before signing.',['Check','Evidence','Owner','Due date','Status'],...['Shop references','Storage and transport','Service territory','Existing competing brands','Payment terms and credit ceiling','Returns and expiry claims','Exit and outstanding payments','Day 30 active outlets target','Day 60 repeat orders target','Day 90 collections target'].map(t=>[t])],
['30-shop audit','Visit ten shops in each of three areas. Give one point each for stock, visibility and correct price. Ask why stock is missing.',['Shop','Area','Date','Stock 0/1','Visible 0/1','Correct price 0/1','Score /3','Price','Competitor','Expiry','Offer displayed','Photo permission','Reason if missing'],...Array.from({length:30},(_,i)=>[i+1,1+Math.floor(i/10),'','','','','=IF(COUNT(D'+(i+2)+':F'+(i+2)+')=3,SUM(D'+(i+2)+':F'+(i+2)+'),"")'])],
['Weekly route planner','Use a row for each day. Enter total visits, orders and product lines. The last row shows your week.',['Day','Route','Shops','Visits','Orders','Product lines','Billed ₹','Collected ₹','Orders per visit %','Lines per order','Collected vs billed %'],...['Mon','Tue','Wed','Thu','Fri','Sat','Sun','Week'].map((day,i)=>{let j=i+2;return [day,'','',...'DEFGH'.split('').map(c=>i===7?'=SUM('+c+'2:'+c+'8)':''),'=IFERROR(100*E'+j+'/D'+j+',"")','=IFERROR(F'+j+'/E'+j+',"")','=IFERROR(100*H'+j+'/G'+j+',"")']})],
['Sales hiring scorecard','Score each skill from 1 to 5 using examples. Record what the candidate did and check references with permission.',['Skill','Test','Score','Evidence','Concerns'],['Local knowledge','Plan a ten-shop walk'],['Visits','Set a reorder date'],['Maths','Work out delivery cost per pack'],['Collection','Handle a late invoice'],['Honesty','Explain a missed target'],['Reference','Would you hire them again?'],['Day 30','Check visits and repeat sales against records']]];
templates.forEach(([name,desc,...rows],i)=>{const box=document.createElement('section');box.className='card';box.innerHTML='<h3>'+name+'</h3><p>'+desc+'</p><button class="primary">Download CSV ↓</button>';box.querySelector('button').onclick=()=>download(name,rows);el('downloads').append(box)})
