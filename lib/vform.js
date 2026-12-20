/* Formulario móvil del PLV-52 (siniestro vial). Edita directamente el objeto v. */
(function(){
const P=window.PLV52;
const el=(t,a,...c)=>{
  const e=document.createElement(t);
  for(const k in (a||{})){if(k==='class')e.className=a[k];else if(k.slice(0,2)==='on')e[k]=a[k];else e.setAttribute(k,a[k])}
  c.flat().forEach(x=>{if(x==null)return;e.append(x.nodeType?x:document.createTextNode(x))});
  return e;
};
const nowHM=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};

window.VForm={mount(root,v,ch){
  root.innerHTML='';
  v.s=v.s||{};v.t=v.t||{};
  const change=()=>{ch&&ch()};

  /* ----- componentes ----- */
  function inp(label,key,o){
    o=o||{};const obj=o.obj||v;
    const i=el('input',{type:o.type||'text',autocomplete:'off',autocapitalize:o.cap||'sentences'});
    if(o.mode)i.setAttribute('inputmode',o.mode);
    if(o.ph)i.placeholder=o.ph;if(o.max)i.maxLength=o.max;
    i.value=obj[key]||'';
    i.oninput=()=>{let x=i.value;if(o.up){const p=i.selectionStart;x=x.toUpperCase();if(x!==i.value){i.value=x;try{i.setSelectionRange(p,p)}catch(e){}}}obj[key]=x;o.on&&o.on();change()};
    i.onchange=i.oninput;
    let row=i;
    if(o.now){row=el('div',{class:'r'},i,el('button',{class:'sm',type:'button',onclick:()=>{i.value=nowHM();obj[key]=i.value;o.on&&o.on();change()}},'Ahora'))}
    return el('label',{class:'f'+(o.wide?' w':'')},el('span',null,label),row);
  }
  function area(label,key,rows,ph){
    const a=el('textarea',{rows:rows||3,placeholder:ph||'',spellcheck:'true',lang:'es',autocapitalize:'sentences'});
    a.value=v[key]||'';
    a.oninput=()=>{v[key]=a.value;change()};
    return el('label',{class:'f w'},el('span',null,label),a);
  }
  function sec(title,open,...kids){
    const d=el('details',{class:'vs'},el('summary',null,title),el('div',{class:'vb'},kids));
    if(open)d.open=true;return d;
  }
  function chips(g,after){
    const box=el('div',{class:'cg'});
    const lab=el('div',{class:'cl'},g.l);
    const row=el('div',{class:'cr'});
    const extra=el('div',{class:'ce'});
    function paint(){
      const sel=v.s[g.k]||[];
      [...row.children].forEach((b,i)=>b.classList.toggle('on',sel.includes(i)));
      extra.innerHTML='';
      g.opts.forEach((op,i)=>{
        if(op.tx&&sel.includes(i)){
          const lb=op.tx==='motivo'?'Motivo':op.t+' (texto)';
          extra.append(inp(lb,op.tx,{obj:v.t,wide:true,ph:'Escribe aquí'}));
        }
      });
    }
    g.opts.forEach((op,i)=>{
      row.append(el('button',{type:'button',class:'chip',onclick:()=>{
        let sel=(v.s[g.k]||[]).slice();
        if(sel.includes(i))sel=sel.filter(x=>x!==i);else sel=g.multi?[...sel,i]:[i];
        v.s[g.k]=sel;
        if(g.k==='hor')v.horAuto=false;if(g.k==='alu')v.aluAuto=false;
        paint();change();after&&after();
      }},op.t));
    });
    box.append(lab,row,extra);paint();
    box.repaint=paint;
    return box;
  }

  /* ----- sección: datos ----- */
  const autoHor=()=>{
    if(v.horAuto===false)return;
    const h=P.horarioAuto(v.fecha,v.ha);
    v.s.hor=h>=0?[h]:[];
    if(v.aluAuto!==false)v.s.alu=(h===3||h===0||h===2)?[0]:[];
    inspRender();
  };
  const comRow=el('div',{class:'cr w'},['Sala','Iniciativa propia'].map(t=>el('button',{type:'button',class:'chip',onclick:()=>{v.com=t;comIn.querySelector('input').value=t;change()}},t)));
  const comIn=inp('¿Quién comisiona?','com',{wide:true});
  root.append(
    sec('Datos del accidente',true,
      el('div',{class:'g2'},
        inp('Registro núm.','reg',{cap:'characters'}),
        inp('Fecha','fecha',{type:'date',on:autoHor}),
        inp('Hora del accidente','ha',{type:'time',now:true,on:autoHor}),
        inp('Hora de conocimiento','hc',{type:'time',now:true}),
        inp('N.I.P.','nip',{mode:'numeric',max:20,on:()=>{try{localStorage.setItem('dil_v_nip',v.nip)}catch(e){}}}),
        inp('Indicativo','ind',{cap:'characters',max:14,on:()=>{try{localStorage.setItem('dil_v_ind',v.ind)}catch(e){}}})),
      comIn,comRow,
      inp('Lugar del accidente','lugar',{wide:true,ph:'Calle, número / intersección'}))
  );

  /* ----- tipo ----- */
  const G=k=>P.GROUPS.find(g=>g.k===k);
  root.append(sec('Tipo de accidente',true,chips(G('tipo'))));

  /* ----- cifras ----- */
  const unPh=()=>String(P.autoUni(v)||'');
  const unI=inp('Nº unidades','nUni',{mode:'numeric',max:2,ph:'auto'}),dnI=inp('Nº dañadas','nDan',{mode:'numeric',max:2,ph:'auto'});
  function refreshAuto(){
    unI.querySelector('input').placeholder='auto '+(P.autoUni(v)||'');dnI.querySelector('input').placeholder='auto '+(P.autoDan(v)||'');
  }
  root.append(sec('Cifras',true,
    el('div',{class:'g2'},unI,dnI,inp('Nº lesionados','nLes',{mode:'numeric',max:2}),inp('Nº testigos','test',{mode:'numeric',max:3})),
    chips(G('mun'))));

  /* ----- unidades ----- */
  const uni=[];
  v.u.forEach((u,i)=>{
    const d=sec('Unidad '+(i+1),i===0||P.autoUni(v)>i,
      inp('Matrícula','mat',{obj:u,up:true,cap:'characters',wide:true,max:14,on:refreshAuto}),
      area0('Descripción de daños','dan',u,2,'Daños en…',refreshAuto),
      area0('Infracción cometida','inf',u,2,'Art. … '));
    uni.push(d);root.append(d);
  });
  function area0(label,key,obj,rows,ph,on){
    const a=el('textarea',{rows,placeholder:ph||'',spellcheck:'true',lang:'es',autocapitalize:'sentences'});
    a.value=obj[key]||'';a.oninput=()=>{obj[key]=a.value;on&&on();change()};
    return el('label',{class:'f w'},el('span',null,label),a);
  }
  refreshAuto();

  /* ----- otros servicios ----- */
  const svc=sec('Otros servicios desplazados',v.sv.some(x=>x.s||x.i||x.f));
  const quickS=['Bomberos','SAV','ETRA','Policía Nacional','Grúa'];
  v.sv.forEach((r,i)=>{
    const rr=el('div',{class:'sv'},el('div',{class:'cl'},'Servicio '+(i+1)),
      inp('Servicio','s',{obj:r,wide:true}),
      el('div',{class:'cr'},quickS.map(t=>el('button',{type:'button',class:'chip',onclick:()=>{r.s=t;rr.querySelector('input').value=t;change()}},t))),
      el('div',{class:'g2'},inp('Indicativo','i',{obj:r,cap:'characters'}),inp('Función','f',{obj:r})));
    svc.querySelector('.vb').append(rr);
  });
  root.append(svc);
  root.append(sec('Observaciones (hoja 1)',!!v.obs,area('Texto (caben dos líneas)','obs',3,'Observaciones…')));

  /* ----- inspección ocular ----- */
  const insp=sec('Inspección ocular',false);
  const ib=insp.querySelector('.vb');
  function inspRender(){
    ib.innerHTML='';
    const bar=el('div',{class:'qb'},
      el('div',{class:'qt'},v.quick?'⚡ Valores habituales puestos. Revísalos y cambia lo que haga falta.':'Sin valores habituales.'),
      el('div',{class:'cr'},
        el('button',{type:'button',class:'chip pri',onclick:()=>{P.quick(v);v.horAuto=true;v.aluAuto=true;inspRender();change()}},'⚡ Valores habituales'),
        el('button',{type:'button',class:'chip',onclick:()=>{P.clearInsp(v);inspRender();change()}},'Vaciar todo')));
    ib.append(bar);
    P.GROUPS.filter(g=>g.p===2).forEach(g=>ib.append(chips(g)));
    const fr=el('div',{class:'g2'});
    P.FREE2.forEach(([k,l])=>fr.append(inp(l,k,{obj:v.t,wide:k==='rest1'})));
    ib.append(fr);
    sumUpdate();
  }
  function sumUpdate(){
    const n=P.GROUPS.filter(g=>g.p===2&&(v.s[g.k]||[]).length).length;
    insp.querySelector('summary').textContent='Inspección ocular'+(n?' · '+n+' apartados marcados':'');
  }
  inspRender();root.append(insp);
  insp.addEventListener('click',()=>setTimeout(sumUpdate,0));

  /* ----- dinámica y otras observaciones ----- */
  const cnt=el('div',{class:'hint'});
  const dA=area('Dinámica del accidente','din',9,'Atendiendo a las manifestaciones de…');
  const upd=()=>{const n=(v.din||'').length;cnt.textContent=n+' caracteres · caben unos 700 en la hoja; si te pasas, el resto va en una hoja adjunta.'};
  dA.querySelector('textarea').addEventListener('input',upd);upd();
  root.append(sec('Dinámica del accidente',true,el('div',{class:'hint'},'En el PDF va tras: “Atendiendo a las (manifestaciones de conductores/as, testigos, daños…), es parecer de los actuantes que el accidente pudo producirse del siguiente modo:”'),dA,cnt));
  root.append(sec('Otras observaciones',!!v.oobs,area('Texto','oobs',4,'Otras observaciones…')));
}};
})();
