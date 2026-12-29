(function(){
  var css=document.createElement('style');
  css.textContent='#qv{position:fixed;inset:0;z-index:9998;background:#fff;color:#000;overflow:auto;padding:8px;font:13px sans-serif}#qv table{width:100%;max-width:800px;margin:0 auto 8px;border-collapse:collapse}#qv td,#qv th{border:1px solid #000;padding:3px 5px;text-align:center;color:#000;background:#fff}#qv .bar{max-width:800px;margin:0 auto 8px;display:flex;gap:8px}@media print{body>*:not(#qv){display:none!important}#qv{position:static}#qv .bar{display:none}}';
  document.head.appendChild(css);
  var n2=function(v){return Number(v||0).toFixed(2);};
  var d=function(v){return v?String(v).split('-').reverse().join('-'):'';};
  function body(r){
    var x=loadPhotoExtra(r), t=computeTotalsFor(r), c=function(a){return '<tr>'+a.map(function(v,i){return i%2?'<td>'+esc(v)+'</td>':'<th>'+v+'</th>';}).join('')+'</tr>';};
    return '<table>'+[['कोटेशन ID',r.id,'',''],['तारीख',d(r.date),'भेजने की तारीख',d(x.sendDate)],['कस्टमर का नाम',r.partyName,'नाम',x.senderName],['मार्का',r.marka,'ADDRESS',x.senderAddr],['एड्रेस',r.address,'सेल्स में',x.salesIn||r.salesman],['फ़ोन नंबर',r.mobile,'पैकर का नाम',x.packerName],['ट्रांसपोर्ट',r.transportName,'GST No.',x.gst]].map(c).join('')+'</table>'+
    '<table><tr><th>आइटम का नाम</th><th>पीस</th><th>company</th><th>mal percent</th><th>repairing</th><th>रेट</th><th>टोटल</th></tr>'+
    r.items.map(function(i){return '<tr>'+[i.name,i.pcs,i.company,i.grade,i.repairing,n2(i.rate),n2(i.rate*i.pcs)].map(function(v){return '<td>'+esc(String(v||''))+'</td>';}).join('')+'</tr>';}).join('')+'</table>'+
    '<table>'+[['total pcs',t.totalPcs],['टोटल',n2(t.totalAmt)],['पुराना बिल',n2(t.purana)],['लोडिंग',n2(t.loading)],['हम्माली',n2(t.hamali)],['सारा टोटल',n2(t.saraTotal)],['जमा',n2(t.jama)],['discount',n2(t.discount)],['टोटल बिल',n2(t.totalBill)]].map(c).join('')+
    '<tr><td colspan="2">ट्रांसपोर्ट से माल उठाने से पहले माल की सारी क्वांटिटी चेक कर लेवें, आपका माल कम न हो, उसके बाद ही ट्रांसपोर्ट को रिसीविंग दें। धन्यवाद।<br>न्याय क्षेत्र लसूड़िया मोरी, देवास नाका, इंदौर, मध्यप्रदेश ही रहेगा।<br>यह आर्डर केवल 7 दिन तक ही मान्य रहेगा, इसके बाद माल उठाने पर माल होल्डिंग का किराया लगाया जायेगा।<br><b>No replacement, No Refund of any amount.</b></td></tr></table>';
  }
  function open(id){
    var old=document.getElementById('qv'); if(old) old.remove();
    if(!quotationsCache.length){ toast('अभी कोई कोटेशन नहीं'); return; }
    var el=document.body.appendChild(document.createElement('div')); el.id='qv';
    el.innerHTML='<div class="bar"><select>'+quotationsCache.slice().reverse().map(function(r){return '<option value="'+esc(r.id)+'">'+esc(r.id+' · '+r.partyName)+'</option>';}).join('')+'</select><button>प्रिंट</button><button>बंद करें</button></div><div></div>';
    var sel=el.querySelector('select'), b=el.querySelectorAll('button');
    function draw(){ el.lastChild.innerHTML=body(quotationsCache.find(function(r){return r.id===sel.value;})); }
    if(id) sel.value=id; sel.onchange=draw; b[0].onclick=function(){print();}; b[1].onclick=function(){el.remove();}; draw();
  }
  window.showSlip=function(rec){ open(rec.id); };
  var btn=document.body.appendChild(document.createElement('button'));
  btn.textContent='📄 कोटेशन देखें'; btn.className='no-print'; btn.style.cssText='position:fixed;right:8px;bottom:8px;z-index:9000;padding:10px 14px;border-radius:20px;border:0;background:#1f6feb;color:#fff'; btn.onclick=function(){open();};
})();
