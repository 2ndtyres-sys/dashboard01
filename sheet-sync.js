(function(){
  if(!window.SHEET_URL || window.claude) return;
  var S='sheetSync', st={docs:{},revs:{},box:{},seq:0,ver:-1}, subs=[], busy=false, askedKey=false;
  try{ st=JSON.parse(localStorage.getItem(S))||st; }catch(e){}
  function save(){ localStorage.setItem(S,JSON.stringify(st)); }
  function view(col){ var m=Object.assign({},st.docs[col]); Object.values(st.box).forEach(function(o){ if(o.col!==col) return; if(o.data) m[o.id]=o.data; else delete m[o.id]; }); return m; }
  function emit(sub,force){ var m=view(sub.col), sig=JSON.stringify(m); if(!force&&sig===sub.sig) return; sub.sig=sig;
    var docs=Object.keys(m).map(function(id){ return {id:id,data:function(){ return JSON.parse(JSON.stringify(m[id])); }}; });
    sub.cb({docs:docs,empty:!docs.length,metadata:{fromCache:false},forEach:function(f){docs.forEach(f);}}); }
  function put(col,id,data){ var k=col+'/'+id, old=st.box[k];
    st.box[k]={col:col,id:id,data:data&&JSON.parse(JSON.stringify(data)),base:old?old.base:(st.revs[k]||0),seq:++st.seq};
    save(); subs.forEach(function(s){emit(s);}); setTimeout(sync,200); return Promise.resolve(); }
  function ref(col,id){ return {set:function(d){return put(col,id,d);}, delete:function(){return put(col,id,null);}}; }
  function status(t){ var el=document.getElementById('sheetStatus'); if(!el){ if(!document.body) return; el=document.body.appendChild(document.createElement('div')); el.id='sheetStatus'; el.className='no-print'; el.style.cssText='position:fixed;left:8px;bottom:8px;z-index:9999;background:#222;color:#fff;padding:4px 10px;border-radius:12px;font:12px sans-serif'; }
    var n=Object.keys(st.box).length; el.textContent=t+(n?' · '+n+' pending':''); }
  async function sync(){
    if(busy) return; var key=localStorage.getItem('teamKey');
    if(!key){ if(askedKey) return; askedKey=true; key=(prompt('Team key dalein')||'').trim(); if(!key) return; localStorage.setItem('teamKey',key); }
    busy=true;
    try{
      var sent=Object.values(st.box);
      var r=await (await fetch(window.SHEET_URL,{method:'POST',body:JSON.stringify({key:key,ver:st.ver,ops:sent})})).json();
      if(r.error){ if(r.error==='KEY'){ localStorage.removeItem('teamKey'); askedKey=false; } status('🔴 '+r.error); return; }
      if(!r.same){
        sent.forEach(function(o){ var k=o.col+'/'+o.id, now=st.box[k]; if(!now) return; if(now.seq===o.seq) delete st.box[k]; else now.base=r.done[k]; });
        st.docs={}; st.revs={}; st.ver=r.ver;
        r.docs.forEach(function(d){ (st.docs[d.col]=st.docs[d.col]||{})[d.id]=d.data; st.revs[d.col+'/'+d.id]=d.rev; });
        save(); subs.forEach(function(s){emit(s);});
        if(r.copies.length) alert('Kisi aur ne bhi ye badla tha. Aapka data alag copy mein save hua: '+r.copies.join(', '));
      }
      status('🟢 Sheet se sync');
    }catch(e){ status('🟡 Offline, phone mein save'); }
    finally{ busy=false; }
  }
  // is browser ka purana data ek baar upload
  if(!localStorage.getItem('sheetImported')){
    [['quotations','quotations_v1'],['loads','tt.loads']].forEach(function(p){ try{ var v=JSON.parse(localStorage.getItem(p[1])||'null'); if(!v) return;
      var list=Array.isArray(v)?v.map(function(x){return Array.isArray(x)?x:[x.id,x];}):Object.entries(v);
      list.forEach(function(x){ if(x[0]&&x[1]) st.box[p[0]+'/'+x[0]]={col:p[0],id:String(x[0]),data:x[1],base:0,seq:++st.seq}; }); }catch(e){ console.error(e); } });
    save(); localStorage.setItem('sheetImported','1');
  }
  var db={collection:function(col){ return {doc:function(id){return ref(col,id);}, onSnapshot:function(cb){ var s={col:col,cb:cb}; subs.push(s); setTimeout(function(){emit(s,true);},0); }}; },
          doc:function(path){ var a=path.split('/'); return ref(a[0],a[1]); }};
  window.claude={sheet:true, use:async function(n){ return n==='db'?db:null; }};
  addEventListener('online',sync); addEventListener('load',sync); setInterval(function(){ if(!document.hidden) sync(); },15000);
  window.sheetSyncNow=sync;
})();
