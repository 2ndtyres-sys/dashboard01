// CHAURASIA TYRES - poora backend (inventory + quotation + tally)
// Nayi Google Sheet > Extensions > Apps Script > sab purana hata kar ye paste karein > setup() chalayein.

var TABS = {
  users:['User ID','Full Name','Username','Role','Status'],
  tyres:['Tyre ID','Brand','Pattern','Size','Rim Size','Load Index','Speed Rating','Position','Tube Type','Tyre Type','Grade','Category','Repairing','Condition','DOT','Serial No','Purchase Rate','A Rate','B Rate','C Rate','Reorder Level','Pic','Status'],
  warehouses:['Warehouse ID','Warehouse Name','Code','Address','City','Manager','Contact','Status'],
  locations:['Location ID','Warehouse ID','Rack','Row','Bay','Bin','Location Name','Status'],
  suppliers:['Supplier ID','Supplier Name','Contact','Email','GST/VAT','State','City','Address','Opening Balance','Status'],
  customers:['Customer ID','Customer Name','Contact','Email','GST/VAT','State','City','Address','Opening Balance','Status'],
  purchases:['Purchase ID','Date','Invoice No','Supplier ID','Supplier Name','Tyre ID','Qty','Purchase Rate','Amount','Warehouse ID','Location ID','Condition','Payment Status','Remarks'],
  transfers:['Transfer ID','Date','Tyre ID','Qty','From Warehouse ID','From Location ID','To Warehouse ID','To Location ID','Condition','Remarks'],
  sales:['Sale ID','Date','Invoice No','Customer ID','Customer Name','Tyre ID','Qty','Rate Type','Unit Rate','Amount','Warehouse ID','Location ID','Condition','Remarks'],
  rates:['Rate ID','Tyre ID','A Rate','B Rate','C Rate','Effective From'],
  vehicles:['Vehicle ID','Make','Model','Variant','Year From','Year To','Vehicle Type','Original Front Size','Original Rear Size','Notes','Status'],
  fitments:['Fitment ID','Vehicle ID','Make','Model','Variant','Original Size','Alternative Size','Fitment Type','Why Alternative','Front/Rear','Load Index','Speed Rating','Notes','Status'],
  receipts:['Receipt ID','Date','Customer ID','Customer Name','Invoice No','Payment Mode','Amount Received','Reference','Remarks'],
  payments:['Payment ID','Date','Supplier ID','Supplier Name','Invoice No','Payment Mode','Amount Paid','Reference','Remarks'],
  transactions:['Transaction ID','Transaction Date','Transaction Type','Reference ID','Tyre ID','Warehouse ID','Location ID','Condition','Qty In','Qty Out','qty','Amount'],
  inventory:['Tyre ID','Warehouse ID','Location ID','Condition','Quantity','Stock Value','Reorder Level','Stock Status']
};
var SAVE = {saveTyre:['tyres','TYR'],saveWarehouse:['warehouses','WH'],saveLocation:['locations','LOC'],saveSupplier:['suppliers','SUP'],saveCustomer:['customers','CUS'],saveVehicle:['vehicles','VEH'],saveFitment:['fitments','FIT']};
var NUMERIC = ['Purchase Rate','A Rate','B Rate','C Rate','Reorder Level','Opening Balance','Qty','Unit Rate','Amount','Amount Received','Amount Paid','Qty In','Qty Out','qty','Quantity','Stock Value'];

function setup(){
  var p=PropertiesService.getScriptProperties();
  if(!p.getProperty('KEY')) p.setProperty('KEY',Utilities.getUuid().slice(0,13));
  Object.keys(TABS).forEach(function(m){
    var s=sheetOf(m);
    s.getRange(1,1,1,TABS[m].length).setFontWeight('bold').setBackground('#24364b').setFontColor('#ffffff');
    s.setFrozenRows(1);
  });
  tab('data',['col','id','rev','deleted','json','updated']);
  if(!read('users').length) add('users',{'User ID':'U001','Full Name':'Administrator','Username':'admin','Role':'Admin','Status':'Active'});
  Logger.log('TEAM KEY: '+p.getProperty('KEY'));
}
function title(m){ return m.charAt(0).toUpperCase()+m.slice(1); }
function sheetOf(m){ return tab(title(m),TABS[m]); }
function read(m){
  var v=sheetOf(m).getDataRange().getValues(),h=v[0];
  return v.slice(1).map(function(r){
    var o={};
    h.forEach(function(k,i){ o[k]=r[i] instanceof Date?Utilities.formatDate(r[i],Session.getScriptTimeZone(),'yyyy-MM-dd'):r[i]; });
    return o;
  });
}
// sheet mein columns ka order badle to bhi header ke naam se likhta hai
function put(s,n,o){
  var h=s.getDataRange().getValues()[0];
  var row=h.map(function(k){ var v=o[k]===undefined?'':o[k]; return NUMERIC.indexOf(k)>=0&&v!==''?Number(v)||0:v; });
  grow(s,n,h.length);
  var range=s.getRange(n,1,1,h.length);
  range.setNumberFormats([row.map(function(v){ return typeof v==='number'?'General':'@'; })]);
  range.setValues([row.map(safe)]);
}
function add(m,o){ var s=sheetOf(m); put(s,s.getLastRow()+1,o); }
function newId(m,prefix){
  var key=TABS[m][0],max=0;
  read(m).forEach(function(r){ var x=String(r[key]).match(/(\d+)$/); if(x) max=Math.max(max,Number(x[1])); });
  return prefix+('00000'+(max+1)).slice(-5);
}
function today(){ return Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd'); }
function copy(q){ var o={}; Object.keys(q).forEach(function(k){ o[k]=q[k]; }); return o; }
function find(m,id){ var key=TABS[m][0]; return read(m).filter(function(r){ return String(r[key])===String(id); })[0]; }
function need(m,id){ var r=id&&find(m,id); if(!r) throw new Error(title(m)+' mein ID nahi mila: '+(id||'(khali)')); return r; }

function upsert(m,prefix,q){
  var s=sheetOf(m),key=TABS[m][0],id=q[key],rows=read(m),i=-1;
  if(id) rows.forEach(function(r,n){ if(String(r[key])===String(id)) i=n; });
  if(id&&i<0) throw new Error('Record nahi mila: '+id);
  var o=i<0?{Status:'Active'}:rows[i];
  TABS[m].forEach(function(k){ if(q[k]!==undefined) o[k]=q[k]; });
  o[key]=id||newId(m,prefix);
  put(s,i<0?s.getLastRow()+1:i+2,o);
  return o[key];
}

// ---- stock ----
function stockKey(t,w,l,c){ return [t,w,l,String(c||'New').toLowerCase()].join('|'); }
function stock(){
  var at={};
  read('transactions').forEach(function(t){
    var k=stockKey(t['Tyre ID'],t['Warehouse ID'],t['Location ID'],t.Condition);
    if(!at[k]) at[k]={'Tyre ID':t['Tyre ID'],'Warehouse ID':t['Warehouse ID'],'Location ID':t['Location ID'],Condition:t.Condition||'New',Quantity:0};
    at[k].Quantity+=Number(t['Qty In']||0)-Number(t['Qty Out']||0);
  });
  return at;
}
function writeInventory(){
  var tyres={}; read('tyres').forEach(function(t){ tyres[t['Tyre ID']]=t; });
  var at=stock(),head=TABS.inventory;
  var rows=Object.keys(at).map(function(k){
    var r=at[k],t=tyres[r['Tyre ID']]||{},min=Number(t['Reorder Level']||0);
    r['Stock Value']=r.Quantity*Number(t['Purchase Rate']||0);
    r['Reorder Level']=min;
    r['Stock Status']=r.Quantity<=min?'REORDER':'OK';
    return head.map(function(h){ return r[h]; });
  });
  write('Inventory',head,rows);
}
function move(type,ref,q,wh,loc,qtyIn,qtyOut,amount){
  add('transactions',{'Transaction ID':newId('transactions','TXN'),'Transaction Date':today(),'Transaction Type':type,'Reference ID':ref,
    'Tyre ID':q['Tyre ID'],'Warehouse ID':wh,'Location ID':loc,Condition:q.Condition||'New','Qty In':qtyIn,'Qty Out':qtyOut,qty:qtyIn||qtyOut,Amount:amount});
}
function checkPlace(wh,loc){
  need('warehouses',wh);
  if(String(need('locations',loc)['Warehouse ID'])!==String(wh)) throw new Error('Ye location us godown ki nahi hai');
}
function checkStock(q,wh,loc,qty){
  var r=stock()[stockKey(q['Tyre ID'],wh,loc,q.Condition)],have=r?r.Quantity:0;
  if(qty>have) throw new Error('Stock kam hai (available '+have+')');
}
function qtyOf(q){ var n=Number(q.Qty); if(!(n>0)) throw new Error('Qty 0 se zyada honi chahiye'); need('tyres',q['Tyre ID']); return n; }

function entry(m,prefix,q,extra){
  var o=copy(q),key=TABS[m][0];
  o[key]=newId(m,prefix); o.Date=today();
  Object.keys(extra||{}).forEach(function(k){ o[k]=extra[k]; });
  add(m,o); return o[key];
}

var WRITE = {
  purchase:function(q){
    var n=qtyOf(q),wh=q['Warehouse ID'],loc=q['Location ID']; checkPlace(wh,loc);
    var amt=n*Number(q['Purchase Rate']||0),id=entry('purchases','PUR',q,{Amount:amt});
    move('Purchase',id,q,wh,loc,n,0,amt); writeInventory(); return id;
  },
  sale:function(q){
    var n=qtyOf(q),wh=q['Warehouse ID'],loc=q['Location ID']; checkPlace(wh,loc); need('customers',q['Customer ID']); checkStock(q,wh,loc,n);
    var amt=n*Number(q['Unit Rate']||0),id=entry('sales','SAL',q,{Amount:amt});
    move('Sale',id,q,wh,loc,0,n,amt); writeInventory(); return id;
  },
  transfer:function(q){
    var n=qtyOf(q),a=q['From Warehouse ID'],al=q['From Location ID'],b=q['To Warehouse ID'],bl=q['To Location ID'];
    checkPlace(a,al); checkPlace(b,bl); if(String(al)===String(bl)) throw new Error('Source aur destination same hain');
    checkStock(q,a,al,n);
    var id=entry('transfers','TRF',q);
    move('Transfer OUT',id,q,a,al,0,n,0); move('Transfer IN',id,q,b,bl,n,0,0); writeInventory(); return id;
  },
  receipt:function(q){ need('customers',q['Customer ID']); return entry('receipts','REC',q); },
  payment:function(q){ need('suppliers',q['Supplier ID']); return entry('payments','PAY',q); },
  saveRate:function(q){
    need('tyres',q['Tyre ID']);
    upsert('tyres','TYR',{'Tyre ID':q['Tyre ID'],'A Rate':q['A Rate'],'B Rate':q['B Rate'],'C Rate':q['C Rate']});
    return entry('rates','RAT',q);
  }
};

function doGet(e){
  var q=(e&&e.parameter)||{},key=PropertiesService.getScriptProperties().getProperty('KEY');
  if(!key||q.key!==key) return out({ok:false,error:'KEY'});
  var lock=LockService.getScriptLock();
  try{
    if(q.action==='getData'){
      if(!TABS[q.module]) throw new Error('Unknown module: '+q.module);
      return out({ok:true,data:read(q.module)});
    }
    if(q.action==='inventory') return out({ok:true,data:read('inventory')});
    if(!SAVE[q.action]&&!WRITE[q.action]) throw new Error('Unknown action: '+q.action);
    lock.waitLock(25000);
    var id=SAVE[q.action]?upsert(SAVE[q.action][0],SAVE[q.action][1],q):WRITE[q.action](q);
    if(q.action==='saveTyre') writeInventory();
    SpreadsheetApp.flush();
    return out({ok:true,id:id});
  }catch(err){ return out({ok:false,error:String(err.message||err)}); }
  finally{ if(lock.hasLock()) lock.releaseLock(); }
}

// ---- quotation + tally sync (aapka purana code, bina badlav) ----
function tab(n,head){ var ss=SpreadsheetApp.getActive(),s=ss.getSheetByName(n)||ss.insertSheet(n); grow(s,1,head.length); if(!s.getLastRow()) s.appendRow(head); return s; }
function grow(s,rows,cols){
  if(rows>s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(),rows-s.getMaxRows()+200);
  if(cols>s.getMaxColumns()) s.insertColumnsAfter(s.getMaxColumns(),cols-s.getMaxColumns());
}
function out(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doPost(e){
  var q=JSON.parse(e.postData.contents),p=PropertiesService.getScriptProperties();
  if(!q.key||q.key!==p.getProperty('KEY')) return out({error:'KEY'});
  var lock=LockService.getScriptLock(); lock.waitLock(25000);
  try{
    var ver=Number(p.getProperty('VER')||0);
    if(!q.ops.length&&q.ver===ver) return out({same:true});
    var s=tab('data',['col','id','rev','deleted','json','updated']),rows=s.getDataRange().getValues().slice(1),at={},done={},copies=[];
    rows.forEach(function(r,i){ at[r[0]+'/'+r[1]]=i; });
    q.ops.forEach(function(o){
      var k=o.col+'/'+o.id,i=at[k],r=i===undefined?null:rows[i],cur=r&&!r[3]?r[2]:0,id=o.id;
      var json=o.data?JSON.stringify(o.data):'';
      if(json.length>49000) throw new Error('Record bahut bada hai: '+o.id);
      if(r&&(o.data?!r[3]&&r[4]===json:r[3])){ done[k]=r[2]; return; }
      if(cur!==o.base){
        if(!o.data){ done[k]=cur; return; }
        var n=2; while(at[o.col+'/'+o.id+'-'+n]!==undefined) n++;
        id=o.id+'-'+n; if(o.data.id) o.data.id=id; json=JSON.stringify(o.data);
        copies.push(id); done[k]=-1; i=undefined; r=null;
      }
      var row=[o.col,id,(r?r[2]:0)+1,!o.data,json,new Date()];
      if(i===undefined){ i=rows.length; at[o.col+'/'+id]=i; }
      rows[i]=row; grow(s,i+2,6); var range=s.getRange(i+2,1,1,6); range.setNumberFormats([['@','@','0','General','@','dd-mm-yyyy hh:mm']]); range.setValues([row]);
      if(id===o.id) done[k]=row[2];
    });
    var docs=rows.filter(function(r){return !r[3];}).map(function(r){return {col:r[0],id:r[1],rev:r[2],data:JSON.parse(r[4])};});
    if(q.ops.length){ p.setProperty('VER',String(++ver)); report(docs); }
    return out({ver:ver,docs:docs,done:done,copies:copies});
  }catch(err){ return out({error:String(err)}); }
  finally{ lock.releaseLock(); }
}
function safe(v){ return typeof v==='string'&&/^[=+\-@]/.test(v)?"'"+v:v===undefined||v===null?'':v; }
function write(n,head,rows){ var s=tab(n,head); s.clearContents(); var all=[head].concat(rows.map(function(r){return r.map(safe);})); grow(s,all.length,head.length); s.getRange(1,1,all.length,head.length).setValues(all); }
// Quotation aur Tally ke har section ka alag tab (ye tabs sirf dekhne ke liye hain, har sync par dobara bante hain)
function n0(v){ return Number(v)||0; }
function report(docs){
  function of(col){ return docs.filter(function(d){return d.col===col;}); }
  var Q=of('quotations').map(function(d){return d.data;});
  function tot(r){ return r.totals||{}; }
  function later(r){ return (r.payments||[]).reduce(function(a,p){return a+n0(p.amount);},0); }
  function bal(r){ return String(r.payStatus||'').indexOf('A-')===0?0:n0(tot(r).totalBill)-later(r); }
  function live(r){ return r.orderStatus!=='cancle'&&r.orderStatus!=='NOT CONFIRM'&&r.invoiceStage!=='Cancel'; }
  function pick(r,keys){ return keys.map(function(k){return r[k];}); }

  var f=['id','date','partyName','marka','mobile','address','salesman','custType','transportName','transport','loading','hamali','purana','jama','discount','bilty','orderStatus','orderSthiti','malNikalne','qualityChecker','loadingPerson','payStatus','invoiceStage','invoiceOwner','remarks','remarksQ','savedAt'];
  write('Quotations',f.concat(['totalPcs','totalAmt','tyreCost','repairCost','saraTotal','totalBill']),
    Q.map(function(r){var t=tot(r);return pick(r,f).concat(pick(t,['totalPcs','totalAmt','tyreCost','repairCost','saraTotal','totalBill']));}));

  var items=[],sum={},pays=[],parties={},pack=[];
  Q.forEach(function(r){
    (r.items||[]).forEach(function(i){
      items.push([r.id,r.date,r.partyName,i.name,i.company,i.grade,i.repairing,i.rate,i.pcs,n0(i.rate)*n0(i.pcs)]);
      if(!live(r)) return;
      var k=[i.name,i.company,i.grade,i.repairing].join('|'),s=sum[k]||(sum[k]=[i.name,i.company,i.grade,i.repairing,0,0]);
      s[4]+=n0(i.pcs); s[5]+=n0(i.rate)*n0(i.pcs);
    });
    (r.payments||[]).forEach(function(p){ pays.push([r.id,r.partyName,p.date,p.amount,p.mode,p.bank,p.ref,p.account]); });
    var m=String(r.mobile||'').replace(/\D/g,'').slice(-10),k=m||String(r.partyName||'').toLowerCase();
    (parties[k]=parties[k]||[]).push(r);
    var x=r.packerExtra;
    if(x){ var done=(r.items||[]).filter(function(_,n){return (x.checked||[])[n];}).map(function(i){return i.name+' x '+i.pcs;});
      pack.push([r.id,r.partyName,x.stageOwner,x.recvDate,x.deadline,done.join(', ')]); }
  });
  write('Quotation_Items',['ID','Date','Party','Item','Company','Mal %','Repairing','Rate','Pcs','Total'],items);
  write('Q_Items_Summary',['Item','Company','Mal %','Repairing','Total Pcs','Total Amount'],Object.keys(sum).map(function(k){return sum[k];}));
  // Party ka hisaab app jaisa: pehle bill ke baad wala "purana bill" dobara nahi judta
  write('Q_Parties',['Party','Mobile','Marka','Address','Quotations','Total Pcs','Sales','Balance'],Object.keys(parties).map(function(k){
    var list=parties[k].slice().sort(function(a,b){return String(a.date).localeCompare(String(b.date))||String(a.id).localeCompare(String(b.id),undefined,{numeric:true});});
    var last=list[list.length-1],sales=0,pcs=0,b=0,first=true;
    list.filter(live).forEach(function(r){ var t=tot(r),carry=first?0:n0(t.purana); first=false;
      sales+=n0(t.totalBill)+n0(t.jama)-n0(t.purana); pcs+=n0(t.totalPcs);
      b=carry>0?bal(r):b+bal(r); });
    return [last.partyName,last.mobile,last.marka,last.address,list.length,pcs,sales,b];
  }));
  write('Q_Accounts',['ID','Date','Party','Mobile','Total Bill','Jama','Baad mein mila','Balance','Payment Status','Invoice Stage','Invoice Owner'],
    Q.filter(live).map(function(r){var t=tot(r);return [r.id,r.date,r.partyName,r.mobile,t.totalBill,t.jama,later(r),bal(r),r.payStatus,r.invoiceStage,r.invoiceOwner];}));
  write('Q_Payments',['ID','Party','Date','Amount','Mode','Bank','Ref / UTR','Account Name'],pays);
  write('Q_Dispatch',['ID','Party','Mobile','Transport','Marka','Order Status','Order ki Sthiti','Bilty','Deadline','Mal Nikalne','Quality Checker','Loading Person'],
    Q.filter(live).map(function(r){return [r.id,r.partyName,r.mobile,r.transportName,r.marka,r.orderStatus,r.orderSthiti,r.bilty,(r.packerExtra||{}).deadline,r.malNikalne,r.qualityChecker,r.loadingPerson];}));
  var pf=['sendDate','senderName','senderAddr','salesIn','packerName','gst'];
  write('Q_Photo',['ID','Party','Send Date','Sender Name','Sender Address','Sales In','Packer','GST'],
    Q.filter(function(r){return r.photoExtra;}).map(function(r){return [r.id,r.partyName].concat(pick(r.photoExtra,pf));}));
  write('Q_Packer_Slip',['ID','Party','Stage Owner','Receiving Date','Deadline','Checked Items'],pack);

  // ---- Tyre Tally ----
  var set=of('settings').filter(function(d){return d.id==='payfactor';})[0],map=(set&&set.data.map)||{},def={2:1,3:2,4:3,5:4,6:5};
  function dd(r){ return parseInt(r.d,10)>0?parseInt(r.d,10):1; }
  function units(r){ return n0(r.b)*(n0(r.bs)||6)+n0(r.l); }
  function factor(d){ return map[d]!==undefined&&map[d]!==''?n0(map[d]):def[d]!==undefined?def[d]:Math.max(1,d-1); }
  var loads=[],rows=[],opens=[],summary={},emp={};
  of('loads').forEach(function(d){
    var L=d.data,total=0,pt=0;
    (L.rows||[]).forEach(function(r){
      var u=units(r),t=dd(r)*u; total+=t; pt+=u*factor(dd(r));
      if(!t) return;
      rows.push([d.id,L.date,L.container,r.size,r.brand,r.type,dd(r),n0(r.b),n0(r.bs)||6,n0(r.l),t,u*factor(dd(r)),r.note]);
      var k=[r.size,r.brand,r.type].join('|'),s=summary[k]||(summary[k]=[r.size,r.brand,r.type,0]); s[3]+=t;
    });
    (L.opens||[]).forEach(function(o){ opens.push([d.id,o.date,L.container,o.size,o.brand,o.type,dd(o),n0(o.b),n0(o.bs)||6,dd(o)*n0(o.b)*(n0(o.bs)||6)]); });
    var pay=n0(L.rate)*pt,name=String(L.emp||'').trim()||'(naam nahi)';
    loads.push([d.id,L.date,L.container,L.vehicle,L.note,L.emp,total,pt,n0(L.rate),pay]);
    var e=emp[name]||(emp[name]=[name,0,0,0,0]); e[1]++; e[2]+=total; e[3]+=pt; e[4]+=pay;
  });
  write('Tally_Loads',['Load ID','Date','Container','Vehicle','Note','Employee','Kul Tyre','Payment Tyre','Rate','Payment'],loads);
  write('Tally_Counting',['Load ID','Date','Container','Size','Brand','Type','Doubling','Bundle','Bundle Size','Pcs','Kul Tyre','Payment Tyre','Note'],rows);
  write('Tally_Bundle_Khule',['Load ID','Date','Container','Size','Brand','Type','Doubling','Bundle','Bundle Size','Tyre'],opens);
  write('Tally_Summary',['Size','Brand','Type','Kul Tyre'],Object.keys(summary).map(function(k){return summary[k];}));
  write('Tally_Payment',['Employee','Container','Kul Tyre','Payment Tyre','Payment'],Object.keys(emp).map(function(k){return emp[k];}));
  write('Tally_Settings',['Doubling','Ginti'],[2,3,4,5,6].map(function(d){return [d,factor(d)];}));
}
