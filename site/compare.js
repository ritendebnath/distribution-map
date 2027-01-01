const $=id=>document.getElementById(id),body=document.querySelector('tbody'),rows=[...body.rows];
function filter(){
 const col=[0,0,1,2][$('order').selectedIndex],sign=$('order').selectedIndex===1?-1:1;
 const value=(r,i)=>r.cells[i].firstChild.textContent;
 let n=0;
 for(const row of rows.sort((a,b)=>sign*(value(a,col).localeCompare(value(b,col))||value(a,0).localeCompare(value(b,0))))){
 row.hidden=!!(($('sector').value&&value(row,1)!==$('sector').value)||($('problem').value&&value(row,2)!==$('problem').value)||!value(row,0).toLowerCase().includes($('company').value.trim().toLowerCase()));
 if(!row.hidden)n++;body.append(row)}
 $('count').textContent=n?n+(n===1?' company':' companies'):'No matches. Clear the company name or widen the filters.'
}
document.addEventListener('input',filter);filter()
