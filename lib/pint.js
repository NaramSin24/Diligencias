/* Parte de Intervención: datos, formulario y PDF A4 apaisado (medidas de la plantilla, en puntos). */
(function(){
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hhmm=()=>new Date().toTimeString().slice(0,5);
const CAMPOS=['sire','ind','npol','motivo','lugar','num','obs','nips'];
const PCAMPOS=[['doc','DNI / Pasaporte'],['nom','Nombre y apellidos'],['nac','Lugar y fecha de nacimiento'],['padres','Nombre de los padres'],['dom','Domicilio actual'],['tel','Teléfonos'],['imp','Implicación']];
const persona=()=>({doc:'',nom:'',nac:'',padres:'',dom:'',tel:'',imp:''});
const nueva=()=>({comisaria:'Tránsitos',sire:'',ind:'',npol:'',fecha:hoy(),hora:hhmm(),motivo:'',lugar:'',num:'',obs:'',nips:'',pers:[]});
const vacio=p=>!p||(CAMPOS.every(k=>!String(p[k]||'').trim())&&!p.pers.some(x=>Object.values(x).some(v=>v.trim())));
const fES=iso=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');return m?m[3]+'/'+m[2]+'/'+m[1]:''};
/* datos que manda Parte-de-servicio */
function desdeParte(t){
  const p=nueva(),n=(t.nips||[]).filter(Boolean);
  Object.assign(p,{sire:t.sire||'',ind:t.indicativo||'',npol:n.length?String(n.length):'',nips:n.join(', '),fecha:t.fecha||p.fecha,hora:t.hora||p.hora,lugar:t.calle||'',num:t.portal||'',obs:t.obs||''});
  p.pers=(t.filiados||[]).map(f=>({doc:f.doc||'',nom:f.nombre||'',nac:[f.lnac,fES(f.fnac)].filter(Boolean).join(', '),padres:[f.padre,f.madre].filter(Boolean).join(' y '),dom:f.dir||'',tel:f.tel||'',imp:f.rol||''}));
  return p;
}
function montar(cont,p,cambio){
  cont.innerHTML='';
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
  const campo=(obj,k,rot,opt)=>{opt=opt||{};const l=el('label','f'+(opt.w?' w':''),rot),i=el(opt.area?'textarea':'input');
    if(opt.area)i.rows=opt.area;else i.type=opt.type||'text';
    if(opt.num)i.inputMode='numeric';i.value=obj[k]||'';i.dataset.k=k;i.autocomplete='off';
    i.addEventListener('input',()=>{obj[k]=i.value;cambio()});l.appendChild(i);return l};
  const bloque=(titulo,hijos)=>{const d=el('details','vs');d.open=true;d.appendChild(el('summary','',titulo));const b=el('div','vb'),g=el('div','g2');hijos.forEach(h=>g.appendChild(h));b.appendChild(g);d.appendChild(b);cont.appendChild(d);return b};
  bloque('Por completar',[campo(p,'motivo','Motivo',{w:1}),campo(p,'comisaria','Comisaría de',{w:1})]);
  bloque('Actuación',[campo(p,'sire','Número SIRE',{num:1}),campo(p,'ind','Indicativo'),campo(p,'npol','Nº policías',{num:1}),campo(p,'nips','NIP (firma)'),campo(p,'fecha','Día',{type:'date'}),campo(p,'hora','Hora',{type:'time'}),campo(p,'lugar','Lugar (C/, Pl., Av.)',{w:1}),campo(p,'num','Núm.')]);
  p.pers.forEach((x,n)=>{const b=bloque('Persona '+(n+1),PCAMPOS.map(([k,r])=>campo(x,k,r,{w:k==='nom'||k==='dom'||k==='nac'||k==='padres'})));
    const q=el('button','sm dng','Quitar persona');q.type='button';q.onclick=()=>{p.pers.splice(n,1);cambio();montar(cont,p,cambio)};b.appendChild(q)});
  const a=el('button','chip','＋ Añadir persona');a.type='button';a.onclick=()=>{p.pers.push(persona());montar(cont,p,cambio)};cont.appendChild(a);
  bloque('Observaciones',[campo(p,'obs','Texto',{w:1,area:8})]);
}
function pdf(p,escudo){
  const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'pt',format:'a4',orientation:'landscape',compress:true});
  const font=(t,s)=>{doc.setFont('helvetica',s||'normal');doc.setFontSize(t)};
  const txt=(s,x,y,o)=>doc.text(String(s),x,y,o);
  const caja=(x,y,w,h)=>doc.rect(x,y,w,h);
  const ajusta=(s,w,t)=>{font(t);return String(s||'').trim()?doc.splitTextToSize(String(s).trim(),w):[]};
  const rotulo=(va,es,x,y,t)=>{font(t);txt(va+' / ',x,y);const w=doc.getTextWidth(va+' / ');font(t,'italic');txt(es,x+w,y)};
  doc.setLineWidth(0.8);
  if(escudo){try{const i=doc.getImageProperties(escudo),k=Math.min(48/i.width,49/i.height);doc.addImage(escudo,39,16,i.width*k,i.height*k,undefined,'FAST')}catch(e){}}
  font(12,'bold');txt('POLICIA LOCAL VALENCIA',93,39);font(10);txt('5ª Unidad de Distrito',115,51);
  /* arriba a la derecha: comisaría y SIRE */
  const R=808;
  font(10);const com=' '+(p.comisaria||'');let w=doc.getTextWidth(com);txt(com,R-w,30);
  font(9,'italic');const b='COMISARÍA DE:';w+=doc.getTextWidth(b);txt(b,R-w,30);font(9);const a='COMISSÀRIA DE / ';w+=doc.getTextWidth(a);txt(a,R-w,30);
  if((p.sire||'').trim()){font(11,'bold');txt('SIRE: '+p.sire.trim(),R,47,{align:'right'})}
  font(16);txt("PART D'INTERVENCIÓ / PARTE DE INTERVENCIÓN",456,82,{align:'center'});
  /* cabecera */
  const celda=(x,y,w,h,val)=>{caja(x,y,w,h);let t=11,l=ajusta(val,w-10,t);while(l.length>1&&t>6){t-=.5;l=ajusta(val,w-10,t)}font(t);l.slice(0,2).forEach((s,i)=>txt(s,x+5,y+22+i*(t+1)))};
  celda(52,93,190,32,p.ind);celda(242,93,312,32,p.npol);celda(554,93,166,32,fES(p.fecha));celda(720,93,88,32,p.hora);
  celda(52,125,234,31,p.motivo);celda(286,125,434,31,p.lugar);celda(720,125,88,31,p.num);
  rotulo('INDICATIU','INDICATIVO',56,101,7);rotulo('NÚM POLICIES','Nº POLICÍAS',246,101,7);rotulo('DIA','DÍA',558,101,7);font(7);txt('HORA',724,101);
  rotulo('MOTIU','MOTIVO',56,133,7);rotulo("LLOC DE L'ACTUACIÓ (C/, Pl., Av.)",'LUGAR DE LA ACTUACIÓN (C/, Pl., Av.)',290,133,7);font(7);txt('NÚM.',724,133);
  /* tabla de personas */
  const X=[50,131,285,417,505,653,727,808];
  const CAB=[['DNI /PASSAPORT','DNI/PASAPORTE'],['NOM I COGNOMS','NOMBRE Y APELLIDOS'],['LLOC I DATA NAIXEMENT','LUGAR Y FECHA NACIMIENTO'],['NOM PARES','NOMBRE PADRES'],['DOMICILI ACTUAL','DOMICILIO ACTUAL'],['TELEFONS','TELEFONOS'],['IMPLICACIONS','IMPLICACIONES']];
  let y;
  const cabecera=top=>{CAB.forEach((c,i)=>{caja(X[i],top,X[i+1]-X[i],21);const m=(X[i]+X[i+1])/2;font(8);txt(c[0],m,top+9,{align:'center'});font(8,'italic');txt(c[1],m,top+18,{align:'center'})});y=top+21};
  cabecera(180);
  const pers=p.pers.filter(x=>Object.values(x).some(v=>v.trim()));
  const fila=x=>{const ls=PCAMPOS.map(([k],i)=>x?ajusta(x[k],X[i+1]-X[i]-6,8):[]),h=Math.max(23.4,Math.max(0,...ls.map(l=>l.length))*9.5+6);
    if(y+h>470){doc.addPage();doc.setLineWidth(0.8);cabecera(40)}
    ls.forEach((l,i)=>{caja(X[i],y,X[i+1]-X[i],h);font(8);l.forEach((s,n)=>txt(s,X[i]+3,y+10+n*9.5))});y+=h};
  pers.forEach(fila);for(let n=pers.length;n<5;n++)fila(null);
  /* observaciones */
  y+=25;font(12);doc.setFont('times','normal');txt('OBSERVACIONS / ',54,y);const ow=doc.getTextWidth('OBSERVACIONS / ');const sp=3;doc.setFont('times','italic');txt('OBSERVACIONES',54+ow+sp,y);const ow2=doc.getTextWidth('OBSERVACIONES');doc.setFont('times','normal');txt(':',54+ow+sp+ow2,y);
  y+=17;
  const lineas=String(p.obs||'').split('\n').flatMap(s=>s.trim()?ajusta(s,752,10):['']);
  for(const s of lineas){if(y>515){doc.addPage();y=50}font(10);txt(s,54,y);y+=13}
  /* firma, en la última hoja */
  font(10);const s1=doc.getTextWidth('Signatura / ');font(10,'italic');const s2=doc.getTextWidth('Firma');txt('Firma',592+(s1-s2)/2,533);font(10);txt('Signatura / ',592-(s1+s2)/2,533);
  txt('POLICIES ACTUANTS / POLICÍAS ACTUANTES,',592,545,{align:'center'});
  /* un hueco de firma por agente, con su NIP debajo */
  const ag=String(p.nips||'').split(/[,;\n]+|\s+y\s+/).map(x=>x.trim()).filter(Boolean),ancho=Math.min(130,420/(ag.length||1));
  ag.forEach((n,i)=>txt('NIP '+n,592+(i-(ag.length-1)/2)*ancho,580,{align:'center'}));
  return doc;
}
window.PINT={nueva,desdeParte,vacio,montar,pdf};
})();
