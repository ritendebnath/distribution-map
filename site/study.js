const E=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll(String.fromCharCode(34),'&quot;');const $=id=>document.getElementById(id),reader=$('reader');const sums={
'Blinkit and Eternal':[['Old sale per pack (₹)',100],['Old fees (₹)',22],['New offer (₹)',82],['New deductions (₹)',6],(a,b,c,d)=>'Old offer ₹'+num(a-b)+' per pack. New offer ₹'+num(c-d)+'. '+(a-b===c-d?'Both leave the same amount.':'The '+(a-b>c-d?'old':'new')+' offer leaves ₹'+num(Math.abs(a-b-c+d))+' more before product costs.')],
'Mamaearth and Honasa':[['Opening bottles',200],['Bottles received',1000],['Sent to shops',600],['Days tracked',30],(a,b,c,d)=>c>a+b?'Shipments exceed available stock.':!d?'Enter at least one day.':num(a+b-c)+' bottles remain. '+(c?num((a+b-c)*d/c)+' days of stock at this pace.':'No sales yet to estimate days of stock.')],
'The FMCG distributor':[['Sales funded (₹)',100000],['Guaranteed share (%)',3.5],['Route costs (₹)',2900],['Days to payment',21],['Annual interest (%)',12],(a,b,c,d,e)=>b>100?'Check the guaranteed share.':'Funding costs ₹'+num(a*d*e/36500)+'. '+balance(a*b/100-c-a*d*e/36500,'after the route and interest')],
'United Spirits':[['Earlier units sold',1000],['Earlier earnings each (₹)',60],['New earnings each (₹)',75],(a,b,c)=>c?num(Math.ceil(a*b/c))+' units needed to match ₹'+num(a*b)+' at the new rate.':'Enter positive earnings per unit.'],
'Airtel and Jio':[['Registered shops',120],['Active shops',90],['Daily recharges per active shop',15],['Shops to reactivate',10],(a,b,c,d)=>b+d>a?'Active and returning shops cannot exceed the registered total.':a?num(100*b/a)+'% active. '+num(b*c)+' recharges today and '+num((b+d)*c)+' if those shops return.':'Enter the number of registered shops.'],
'DMart and Reliance Retail':[['Local trip (₹)',1800],['Local cases',90],['Longer trip (₹)',3600],['Cases on longer trip',120],(a,b,c,d)=>b&&d?'Local ₹'+num(a/b)+' per case. Longer trip ₹'+num(c/d)+' per case. '+(a?'Send at least '+num(Math.ceil(c*b/a))+' cases on the longer trip to match or beat local cost.':'Local transport is free.'):'Enter both case counts.'],
'Hyperpure':[['First crate (₹)',600],['Usable kilos in first',14],['Second crate (₹)',720],['Usable kilos in second',18],(a,b,c,d)=>b&&d?'First crate ₹'+num(a/b)+' per usable kilo. Second crate ₹'+num(c/d)+' per usable kilo.':'A crate with no usable stock needs a replacement or credit.'],
'Jan Aushadhi':[['Monthly sales before tax (₹)',200000],['Share (%)',20],['Running costs (₹)',35000],(a,b,c)=>b>100?'Use a share from 0 to 100%.':'Gross earnings ₹'+num(a*b/100)+'. '+balance(a*b/100-c,'after monthly running costs')],
'Thyrocare and Dr Lal PathLabs':[['Wait for pickup (hours)',2],['Travel (hours)',3],['Processing (hours)',4],['Missed pickup delay (hours)',6],(a,b,c,d)=>num(a+b+c)+' hours normally. '+num(a+b+c+d)+' hours with a missed pickup.'],
'Chik and CavinKare':[['Large packs sold',10],['Share per large pack (₹)',2],['Share per sachet (₹)',0.2],(a,b,c)=>c?num(Math.ceil(a*b/c))+' sachets needed to match ₹'+num(a*b)+' earned from larger packs.':'Enter what you earn per sachet.'],
'Bikaji and Balaji Wafers':[['Direct delivery (₹)',12000],['Bulk delivery (₹)',4000],['Partner fee (%)',4],['Monthly sales (₹)',150000],(a,b,c,d)=>c>100?'Check the fee percentage.':'Regional route ₹'+num(b+c*d/100)+'. '+(a===b+c*d/100?'The routes cost the same.':(a>b+c*d/100?'Regional':'Direct')+' delivery saves ₹'+num(Math.abs(a-b-c*d/100))+' a month.')],
'Kwality Wall’s':[['Freezer price (₹)',36000],['Earnings per unit (₹)',8],['Hot days per year',120],['Extra units per hot day',20],['Extra units per quiet day',5],['Running costs per year (₹)',9000],(a,b,c,d,e,f)=>{if(c>365)return 'Use at most 365 hot days.';const left=b*(c*d+(365-c)*e)-f;return left>0?'₹'+num(left)+' a year towards the freezer. About '+num(a/left)+' years to recover ₹'+num(a)+' at that pace.':'Running costs use all the earnings. The freezer won’t pay for itself at this rate.'}],
'Banking correspondents':[['Monthly costs (₹)',9000],['Pay per transaction (₹)',5],['Working days',25],['Possible fixed pay (₹)',3000],(a,b,c,d)=>!b||!c||c>31?'Enter a positive fee and 1 to 31 working days.':num(Math.ceil(a/b/c))+' transactions per day on commission alone. '+num(Math.ceil(Math.max(0,a-d)/b/c))+' with fixed pay.'],
'NCERT and CWC':[['Copies needed',600],['Already in stock',150],['Arriving on time',300],['Days left',10],(a,b,c,d)=>{const left=Math.max(a-b-c,0);return left?num(left)+' copies short. '+(d?'Find '+num(Math.ceil(left/d))+' per day, rounded up.':'The deadline is here.'):'All requests covered with '+num(b+c-a)+' copies to spare.'}],


 'Pepsi':[['Shops',10],['Lost sales per shop',6],['Rupees kept per bottle',4],['Extra trip (₹)',300],(a,b,c,d)=>balance(a*b*c-d,'after paying for the extra trip, if you recover every sale')],
 'Hindustan Unilever':[['Packs sold',80],['Rupees kept per pack',3],['Travel (₹)',60],['Hours worked',6],(a,b,c,d)=>d?balance((a*b-c)/d,'per hour after travel'):'Enter the time spent selling.'],
 'Cadbury':[['Bars',1000],['Extra cost per wrapper (₹)',.2],['Cost to replace one bar (₹)',10],(a,b,c)=>c?num(Math.ceil(a*b/c))+' replacements must be avoided to cover the wrappers.':'Enter a replacement cost.'],
 'Amul':[['Farms',5],['Separate trip per farm (₹)',150],['Shared van (₹)',500],(a,b,c)=>balance(a*b-c,'after hiring the van, before loading costs')],
 'Parle':[['Trip cost (₹)',80],['Packs sold',200],(a,b)=>b?'Delivery costs ₹'+num(a/b)+' per pack sold.':'Enter the number sold.'],
 'Britannia':[['Shops',10],['Boxes per shop',2],['Rupees kept per box',15],['Trip cost (₹)',180],(a,b,c,d)=>balance(a*b*c-d,'after travel, before paying for time')],
 'ITC':[['First offer (₹)',1000],['First trip per bag (₹)',40],['Second offer (₹)',1030],['Second trip per bag (₹)',90],(a,b,c,d)=>'After transport you keep ₹'+num(a-b)+' per bag with the first buyer and ₹'+num(c-d)+' with the second.'],
 'Asian Paints':[['Tins sold',12],['Extra tins requested',6],['Sales recovered',4],['Earnings per tin (₹)',120],['Extra trip (₹)',300],(a,b,c,d,e)=>c>b?'Recovered sales cannot exceed missed requests.':num(a+b)+' tins requested. '+balance(c*d-e,'after the extra delivery')],
 'Marico':[['Pouches',100],['Extra cost per seal (₹)',1],['Leaks prevented',3],['Loss per leak (₹)',40],(a,b,c,d)=>c>a?'Check the number of leaks.':balance(c*d-a*b,'after paying for the new seals')],
 'Tata Consumer':[['First list',30],['Second list',30],['Shops on both',10],(a,b,c)=>c>Math.min(a,b)?'Shared shops must appear on both lists.':num(a+b-c)+' separate shops to visit.'],
 'Godrej Consumer':[['Van and wages (₹)',1200],['Rupees kept per order',60],(a,b)=>cover(a,b,'orders')],
 'Berger Paints':[['Monthly machine cost (₹)',3000],['Rupees kept per extra tin',75],(a,b)=>cover(a,b,'extra tins')],
 'UltraTech':[['Boxes in stock',20],['Cost per box (₹)',500],(a,b)=>'₹'+num(a*b)+' tied up in stock.'],
 'Maruti Suzuki':[['Repair requests',15],['Average days waiting',7],(a,b)=>num(a*b)+' days of waiting across all customers.'],
 'Indian Oil':[['Monthly cost (₹)',6000],['Rupees kept per repair',150],(a,b)=>cover(a,b,'repairs')],
 'Havells':[['Models',5],['Colours per model',4],['Cost per fan (₹)',2000],(a,b,c)=>b>=1?'₹'+num(a*(b-1)*c)+' freed up by keeping one colour per model.':'Enter at least one colour.'],
 'India Post':[['Extra tasks',10],['Minutes per task',4],['Minutes to spare',15],(a,b,c)=>a*b>c?num(a*b-c)+' minutes late if nothing else changes.':num(c-a*b)+' minutes still available.'],
 'Nerolac':[['Orders',10],['Direct cost each (₹)',400],['Shared truck (₹)',2500],['Local drop each (₹)',100],(a,b,c,d)=>balance(a*b-c-a*d,'with a shared truck, before storage and handling')],
 'Shree Cement':[['Trip cost (₹)',6000],['Tables per truck',20],['Kits per truck',60],['Assembly each (₹)',150],(a,b,c,d)=>b&&c?balance(a/b-a/c-d,'per table after local assembly'):'Enter both load sizes.'],
 'Royal Enfield':[['Monthly rent saved (₹)',60000],['Extra visits',40],['Cost per visit (₹)',800],(a,b,c)=>balance(a-b*c,'per month after the extra trips')],
 'Coca-Cola':[['Original bill (₹)',2000],['Already paid (₹)',1400],['Credit for returns (₹)',100],(a,b,c)=>a>=b+c?'₹'+num(a-b-c)+' still due. Give both suppliers a copy of this balance.':'The shop has ₹'+num(b+c-a)+' in credit. Check the receipts before collecting.'],
 'Nestlé India':[['Packs promised',100],['Packs made',80],['Packs delivered',80],(a,b,c)=>c>b?'Check the delivery count. Count only packs from this batch.':num(Math.max(a-b,0))+' packs short at the dairy. Another '+num(Math.max(Math.min(a,b)-c,0))+' promised packs missed the van.'],
 'Dabur':[['Visits replaced',6],['Minutes per visit',25],['Minutes per call',5],(a,b,c)=>num(a*Math.abs(b-c))+' minutes '+(b>=c?'saved':'extra')+' on orders. Check how many calls led to an incorrect delivery.'],
 'Bisleri':[['Deliveries',10],['Minutes per drop',5],['Parking once (min)',10],['Driving per separate stop (min)',10],(a,b,c,d)=>num(a*b+(a?c:0))+' minutes in one building compared with '+num(a*(b+d))+' minutes at separate stops.'],
 'Colgate':[['People trained',20],['Can do it alone',12],(a,b)=>b>a?'Check how many people attended.':num(a-b)+' still need help.'+rate(b,a,'can do it alone')],
 'Emami':[['Shops checked',50],['Supplied by you',30],['Supplied by others only',12],(a,b,c)=>b+c>a?'Count each shop once.':num(a-b-c)+' shops don’t sell your product yet. Ask them what would make a first order worthwhile.'],
 'Pidilite':[['Buyers asked',10],['Carpenter chose',8],(a,b)=>b>a?'Check the number of buyers.':a?num(100*b/a)+'% left the choice to the carpenter. '+num(a-b)+' buyers gave a different answer.':'Ask at least one buyer.'],
 'Hero MotoCorp':[['Appointments',12],['Minutes each',30],['Test rides',8],['Bookings after rides',2],(a,b,c,d)=>c>a||d>c?'Check the counts. Each booking needs a ride and each ride needs a slot.':num(a*b/60)+' staff hours reserved. '+num(a-c)+' slots went unused.'+rate(d,c,'of riders booked')],
 'Titan':[['Visitors shown the fitting process',30],['Orders from them',18],['Other visitors',30],['Other orders',12],(a,b,c,d)=>b>a||d>c?'Count each visitor who ordered once.':a&&c?num(100*b/a)+'% ordered after the demonstration, compared with '+num(100*d/c)+'% of other visitors. Compare similar groups before drawing conclusions.':'Enter visitors for both groups.'],
 'Bata':[['Pairs sold',40],['Missed size requests',12],(a,b)=>'Up to '+num(a+b)+' pairs could have sold if every missing size had been available and every shopper had bought a pair.'],
 'Cipla':[['Dealers called',10],['Ready today',4],['Ready tomorrow only',3],(a,b,c)=>b+c>a?'Count each dealer once.':num(a-b-c)+' dealers have no confirmed date.'+rate(b+c,a,'can supply by tomorrow')],
 'IFFCO':[['Growers interested',20],['Growers confirmed',14],['Boxes per grower',50],(a,b,c)=>b>a?'Confirmed growers must be part of the interested group.':num(b*c)+' boxes confirmed. Wait for dates before ordering the remaining '+num((a-b)*c)+'.'],
 'LIC':[['Weekly requests',50],['Sent to manager',20],['Of those, routine cases',10],(a,b,c)=>c>b||b>a?'Check how many requests went to the manager and how many of those were routine.':num(b-c)+' would still need the manager.'+rate(a-b+c,a,'could be handled at the desk under the new rules')],
 'State Bank of India':[['Bags per day',20],['Fee per bag (₹)',10],['Daily handling cost (₹)',0],(a,b,c)=>balance(a*b-c,'per day after handling costs')],
 'Nandini':[['First pickup hour',6],['Second pickup hour',8],['Departure hour',9],(a,b,c)=>a>b||b>c||c>23?'Use hours from 0 to 23 in the order they happen on the same day.':'First load waits '+num(c-a)+' hours. Second load waits '+num(c-b)+' hours.'],
 'TVS Motor':[['Cables to keep',2],['Price each (₹)',80],['Days to restock',3],(a,b,c)=>'₹'+num(a*b)+' tied up in parts. If each cable prevents a separate wait, customers save up to '+num(a*c)+' days in total.'],
 'Bajaj Auto':[['Visitors',50],['Test rides',20],['Riders who booked',5],(a,b,c)=>c>b||b>a?'Check the visitor, ride and booking counts.':num(a-b)+' skipped the ride. '+num(b-c)+' rode but didn’t book.'+rate(c,b,'of riders booked')],
 'Bharat Petroleum':[['Town trip one way (min)',30],['Hill trip one way (min)',90],(a,b)=>'Return trips take '+num(a*2)+' and '+num(b*2)+' minutes. Allow '+num(Math.abs(b-a)*2/60)+' extra hours for the longer route.'],
 'Hindustan Petroleum':[['Requests received',3],['Separate orders',1],['Cost per cake (₹)',350],(a,b,c)=>b>a?'Orders cannot exceed requests.':num(a-b)+' duplicate requests. Checking order numbers could save ₹'+num((a-b)*c)+' in baking costs.'],
 'HDFC Bank':[['Calls per week',100],['Delivery date calls',60],['Minutes per call',4],(a,b,c)=>b>a?'Check the total number of calls.':num(a-b)+' other calls remain. Showing dates could free up to '+num(b*c/60)+' staff hours a week.'],
 'Punjab National Bank':[['Original bill (₹)',800],['Refund at A (₹)',800],['Refund at B (₹)',800],(a,b,c)=>b+c>a?'₹'+num(b+c-a)+' refunded above the bill. Check both receipts.':'₹'+num(a-b-c)+' of the original bill remains unrefunded.'],
 'Bank of Baroda':[['Vouchers from A',40],['Vouchers from B',60],['Already used',15],(a,b,c)=>c>a+b?'More vouchers were used than issued. Check for duplicates.':num(a+b-c)+' of '+num(a+b)+' vouchers should still work at either till.']
};
const rate=(part,total,label)=>total?' '+num(100*part/total)+'% '+label+'.':'';
const num=n=>n.toLocaleString('en-IN',{maximumFractionDigits:2});
const balance=(n,label)=>n===0?'You break even '+label+'.':'₹'+num(Math.abs(n))+(n<0?' short ':' left ')+label+'.';
const cover=(a,b,u)=>b?num(Math.ceil(a/b))+' '+u+' needed to cover the cost.':'Each sale needs to leave some money to cover costs.';
function calculator(b){
 const v=sums[b];if(!v)return '';
 return `<form id="math"><div><strong>Try your own numbers</strong><button type="reset">Reset</button></div><div class="fields">${v.slice(0,-1).map(([t,n])=>`<label>${E(t)}<input type="number" min="0" max="1000000000" step="${/₹|%|kilos|rupees|hours|minutes|min\)/i.test(t)?'any':'1'}" required inputmode="decimal" value="${n}"></label>`).join('')}</div><output aria-live="polite"></output></form>`
}
function setMath(b){
 const form=$('math');if(!form)return;
 $('jumpMath').onclick=()=>{
  const example=reader.querySelector('.example');
  example.tabIndex=-1;
  example.focus({preventScroll:true});
  example.scrollIntoView({block:'start'});
 };
 const update=()=>{const xs=[...form.querySelectorAll('input')];form.querySelector('output').textContent=xs.every(x=>x.validity.valid)?sums[b].at(-1)(...xs.map(x=>x.valueAsNumber)):'Enter zero or more in each box. Use whole numbers for counts.'};
 form.oninput=update;form.onreset=()=>requestAnimationFrame(update);form.onsubmit=e=>e.preventDefault();update()
}
function voice(v){
 if(!v)return '';
 if(Array.isArray(v[0]))return v.map(voice).join('');
 const [name,role,quote,note,url,linkedin,post]=v;
 return `<aside class="voice">${quote?`<blockquote>“${E(quote)}”</blockquote>`:''}<strong>${E(name)}</strong> · ${E(role)}<p>${E(note)}</p><div class="citations"><a href="${E(url)}" target="_blank" rel="noopener">Read the source ↗</a>${linkedin?` · <a href="${E(linkedin)}" target="_blank" rel="noopener">${E(post||name)} on LinkedIn ↗</a>`:''}</div></aside>`
}

setMath(reader.querySelector('article').dataset.brand);$('copyStudy').onclick=async e=>{try{await navigator.clipboard.writeText(document.querySelector('link[rel=canonical]').href);e.target.textContent='Copied'}catch{prompt('Copy this address',location.href)}}