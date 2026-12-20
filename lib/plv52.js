/* PLV-52 · Diligencias a prevención por siniestro vial.
   Reproduce la plantilla en PDF vectorial (geometría en plv52data.js) y rellena los datos.
   Coordenadas en puntos, origen arriba a la izquierda (A4 595.32 x 841.92). */
(function(){
/* ---------- campos de texto (página, x inicial, x final, línea base) ---------- */
// top = parte alta de la palabra en la plantilla; la línea base es top+9 (Calibri 12)
const T={
  horOtro:{p:2,x:454.3,x2:555.9,top:119.3},
  cliOtro:{p:2,x:440.8,x2:554.3,top:142.5},
  visOtro:{p:2,x:473.3,x2:556.9,top:188.9},
  motivo:{p:2,after:{s:'MOTIVO',x:346.6},x2:556.8,top:235.2},
  traOtro:{p:2,after:{s:'OTROS',x:181.0},x2:556,top:312.8},
  incOtro:{p:2,x:233.3,x2:555.9,top:350.7},
  carriles:{p:2,x:127.9,x2:151.9,top:399.0,c:1},
  hUni:{p:2,x:199.0,x2:222.8,top:445.5,c:1},
  hLon:{p:2,x:284.9,x2:356.7,top:445.5,c:1},
  hTra:{p:2,x:414.1,x2:557.5,top:445.5},
  rest1:{p:2,x:149.2,x2:364.3,top:467.6},
  rest2:{p:2,x:366.9,x2:420.8,top:467.6,c:1},
  restU:{p:2,x:499.5,x2:559.3,top:467.6,c:1},
  fotos:{p:2,x:198.8,x2:240.8,top:490.7,c:1},
  tipoOtro:{p:1,x:86.5,x2:200,top:235.3}
};
/* ---------- casillas ---------- */
const o=(t,x,y,tx)=>({t,x,y,tx});
const GROUPS=[
  {k:'tipo',p:1,l:'Tipo de accidente',multi:false,opts:[
    o('Alcance',37.1,200.7),o('Colisión frontal',214.1,200.7),o('Colisión múltiple',320.3,200.7),o('Salida de vía',437.4,200.7),
    o('Pérdida de control y choque',37.1,217.3),o('Embestida',214.1,217.3),o('Atropello',320.3,217.3),o('Raspado',437.4,217.3),o('Otros',37.1,234.0,'tipoOtro')]},
  {k:'mun',p:1,l:'Daños a bienes de propiedad municipal',multi:false,opts:[o('Sí',282.4,269.9),o('No',318.4,269.9)]},
  {k:'hor',p:2,l:'Horario',multi:false,opts:[o('Amanecer',93.5,118),o('Pleno día',176.8,118),o('Atardecer',256.2,118),o('Plena noche',341.5,118),o('Otros',437.9,118,'horOtro')]},
  {k:'cli',p:2,l:'Clima',multi:true,opts:[o('Despejado',79.3,141.1),o('Nublado',163.1,141.1),o('Lluvia',247.2,141.1),o('Nieve',308.2,141.1),o('Viento',363.7,141.1),o('Otros',424.5,141.1,'cliOtro')]},
  {k:'des',p:2,l:'Deslumbramiento',multi:true,opts:[o('No consta',150.3,164.3),o('Sol de cara',235.7,164.3),o('Luces otros vehículos',326.6,164.3)]},
  {k:'vis',p:2,l:'Visibilidad',multi:true,opts:[o('Buena',107.8,187.6),o('Reducida por edificios',168.9,187.6),o('Reducida por lluvia',322.1,187.6),o('Otros',456.9,187.6,'visOtro')]},
  {k:'alu',p:2,l:'Alumbrado público',multi:false,opts:[o('Encendido',155.9,210.7),o('Apagado',241.7,210.7)]},
  {k:'est',p:2,l:'Estado de conservación',multi:false,opts:[o('Bueno',185.7,233.9),o('Deficiente',247.6,233.9),o('Motivo',330.3,233.9,'motivo')]},
  {k:'pav',p:2,l:'Pavimento',multi:true,opts:[o('Aglomerado asfáltico',113.4,259.1),o('Cemento',278.3,259.1),o('Adoquines',362.5,259.1),o('Losetas',457.9,259.1),o('Empedrado',113.4,273.6),o('Otro',212.9,273.6)]},
  {k:'tra',p:2,l:'Tramo',multi:true,opts:[o('Recto',79.3,296.9),o('Intersección',145.9,296.9),o('Curva a derechas',252.8,296.9),o('Curva a izquierdas',387.3,296.9),o('Rotonda',79.3,311.4),o('Otros',164.7,311.4,'traOtro')]},
  {k:'inc',p:2,l:'Inclinación',multi:true,opts:[o('Llano',107.8,334.7),o('Cambio de rasante',164.1,334.7),o('Pendiente positiva',294.4,334.7),o('Pendiente negativa',423.3,334.7),o('Rampa',107.8,349.4),o('Otros',179.5,349.4,'incOtro')]},
  {k:'sen',p:2,l:'Sentido de circulación',multi:false,opts:[o('Uno',177.1,374.6),o('Doble',234.7,374.6)]},
  {k:'mar',p:2,l:'Marcas viales',multi:false,opts:[o('Sí',263.7,397.7),o('No',299.8,397.7)]},
  {k:'med',p:2,l:'Separados por mediana',multi:false,opts:[o('Sí',484.7,397.7),o('No',520.8,397.7)]},
  {k:'cir',p:2,l:'Circulación',multi:false,opts:[o('Escasa',114.9,420.9),o('Fluida',186.6,420.9),o('Intensa',256.7,420.9),o('Congestionada',334.1,420.9)]}
];
/* textos de la inspección ocular sin casilla (etiquetas para el formulario) */
const FREE2=[['carriles','Nº de carriles'],['hUni','Huellas de frenada · unidad'],['hLon','Longitud'],['hTra','Trazado'],['rest1','Restos o vestigios'],['rest2','Detalle'],['restU','De la unidad'],['fotos','Fotografías · número']];

/* ---------- celdas de la página 1 ---------- */
const CEL={
  fecha:[71.2,128.4,121.1,138.1],ha:[227.2,273.1,121.1,138.1],nip:[312.3,418.9,121.1,138.1],ind:[489.3,562,121.1,138.1],
  hc:[241.2,305.6,138.6,155.7],com:[425.7,562,138.6,155.7],lugar:[127.8,562,156.1,170.3],
  nUni:[111.7,172.3,250.1,267.2],nDan:[342.1,406.3,250.1,267.2],nLes:[505.1,562,250.1,267.2],test:[157.7,562,285.2,302.2]
};
const UNI=[{h:[341.3,356],d:[356.6,390],i:[390.3,416]},{h:[422.6,437.2],d:[437.7,470.9],i:[471.4,491.3]},{h:[498.1,512.7],d:[513.2,546.5],i:[547,566.8]},{h:[573.7,588.3],d:[588.8,622.1],i:[622.7,642.5]}];
const SVR=[[685.1,699.7],[700.2,714.8],[715.3,730.1]];
const DIN=[572.5,587.1,601.8,616.4,631.1,645.7,660.3];
const OOB=[707.1,721.8,736.4,751.1];

/* ---------- valores por defecto ---------- */
const pad=n=>String(n).padStart(2,'0');
function horarioAuto(iso,hm){
  const m=/^(\d{2}):(\d{2})$/.exec(hm||'');if(!m)return -1;
  const t=+m[1]+(+m[2])/60;
  const d=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');const dt=d?new Date(+d[1],+d[2]-1,+d[3]):new Date();
  const doy=Math.floor((dt-new Date(dt.getFullYear(),0,0))/864e5);
  const c=Math.cos(2*Math.PI*(doy-355)/365);
  const sr=7.8+0.55*c,ss=19.8-2.0*c;       // salida y puesta de sol aproximadas (hora local, Valencia)
  if(t<sr-0.75||t>ss+0.75)return 3;         // plena noche
  if(t<=sr+0.5)return 0;                    // amanecer
  if(t>=ss-0.5)return 2;                    // atardecer
  return 1;                                 // pleno día
}
function quick(v){
  const h=horarioAuto(v.fecha,v.ha);
  const s=v.s||(v.s={});
  s.hor=h>=0?[h]:[];
  s.alu=(h===3||h===0||h===2)?[0]:[];
  s.cli=[0];s.des=[0];s.vis=[0];s.est=[0];s.pav=[0];s.tra=[0];s.inc=[0];
  v.quick=true;
}
function clearInsp(v){
  const s=v.s||(v.s={});
  GROUPS.filter(g=>g.p===2).forEach(g=>{s[g.k]=[]});
  Object.keys(T).filter(k=>T[k].p===2).forEach(k=>{if(v.t)v.t[k]=''});
  v.quick=false;
}
function newV(o){
  o=o||{};
  const v={fecha:o.fecha||'',ha:o.ha||'',hc:'',nip:o.nip||'',ind:o.ind||'',com:'',reg:'',lugar:'',
    nUni:'',nDan:'',nLes:'',test:'',obs:'',din:'',oobs:'',s:{},t:{},
    u:[{mat:'',dan:'',inf:''},{mat:'',dan:'',inf:''},{mat:'',dan:'',inf:''},{mat:'',dan:'',inf:''}],
    sv:[{s:'',i:'',f:''},{s:'',i:'',f:''},{s:'',i:'',f:''}]};
  v.quick=false;return v;
}
const hasU=u=>!!(u.mat||u.dan||u.inf);
function autoUni(v){return v.u.filter(hasU).length}
function autoDan(v){return v.u.filter(u=>u.dan&&u.dan.trim()).length}
function isEmpty(v){
  if(!v)return true;
  if(v.lugar||v.reg||v.com||v.hc||v.test||v.obs||v.din||v.oobs||v.nLes)return false;
  if(v.u.some(hasU)||v.sv.some(x=>x.s||x.i||x.f))return false;
  if((v.s.tipo||[]).length||(v.s.mun||[]).length)return false;
  return true;
}
function isoToEs(iso){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');return m?m[3]+'/'+m[2]+'/'+m[1]:(iso||'')}

/* ---------- PDF ---------- */
function build(v,logo){
  const {jsPDF}=window.jspdf,L=window.PLV52_LAYOUT;
  const doc=new jsPDF({unit:'pt',format:'a4',orientation:'portrait',compress:true});
  doc.addFileToVFS('Carlito-Regular.ttf',window.CAR.r);doc.addFont('Carlito-Regular.ttf','CA','normal');
  doc.addFileToVFS('Carlito-Bold.ttf',window.CAR.b);doc.addFont('Carlito-Bold.ttf','CA','bold');
  const FONT={R:['CA','normal'],B:['CA','bold'],T:['times','normal']};
  const gray=g=>Math.round(g*255);
  const setFont=(f,sz)=>{doc.setFont(FONT[f][0],FONT[f][1]);doc.setFontSize(sz)};
  const logoDraw=()=>{if(logo){try{doc.addImage(logo,28.9,21.3,136,38,undefined,'FAST')}catch(e){}}};
  const wid=(s,sz,f)=>{setFont(f||'R',sz);return doc.getTextWidth(s)};
  doc.setTextColor(0);

  function replay(pg){
    for(const r of pg.rects){
      const [x,y,w,h,m,fc,sc,lw]=r;
      if(m==='F'||m==='B'){const g=gray(fc);doc.setFillColor(g,g,g)}
      if(m==='S'||m==='B'){const g=gray(sc);doc.setDrawColor(g,g,g);doc.setLineWidth(lw||0.5)}
      doc.rect(x,y,w,h,m==='F'?'F':m==='S'?'S':'FD');
    }
    for(const w of pg.words){setFont(w[3],w[4]);doc.setTextColor(0);doc.text(w[0],w[1],w[2])}
  }
  /* texto ajustado al ancho */
  function fit(txt,x,x2,base,size,o){
    txt=String(txt==null?'':txt).replace(/\s+/g,' ').trim();if(!txt)return;
    let sz=size;while(sz>6.5&&wid(txt,sz)>x2-x)sz-=0.5;
    if(wid(txt,sz)>x2-x){while(txt.length>1&&wid(txt+'…',sz)>x2-x)txt=txt.slice(0,-1);txt+='…'}
    setFont('R',sz);doc.setTextColor(0);
    if(o&&o.c)doc.text(txt,(x+x2)/2,base,{align:'center'});else doc.text(txt,x+(o&&o.pad||0),base);
  }
  const cell=(k,txt,size)=>{const c=CEL[k];fit(txt,c[0]+3,c[1]-2,(c[2]+c[3])/2+3.7,size||11)};
  function X(x,y){
    doc.setDrawColor(0);doc.setLineWidth(1.5);
    doc.line(x+2.2,y+2.2,x+10.2,y+10.2);doc.line(x+10.2,y+2.2,x+2.2,y+10.2);
  }
  function textField(k,txt){
    const f=T[k];if(!txt)return;
    let x=f.x;if(f.after){x=f.after.x+wid(f.after.s,12,'B')+2}
    fit(txt,x+1,f.x2,f.top+7.6,11,{c:f.c});
  }
  const pages=[1,2];
  pages.forEach((n,i)=>{
    if(i>0)doc.addPage();
    replay(L.pages[i]);logoDraw();
    fit(v.reg,490,566,70.68-1.6,11,{c:1});
  });
  /* --- página 1 --- */
  doc.setPage(1);
  cell('fecha',isoToEs(v.fecha));cell('ha',v.ha);cell('nip',v.nip);cell('ind',v.ind);
  cell('hc',v.hc);cell('com',v.com);cell('lugar',v.lugar);
  cell('nUni',v.nUni||String(autoUni(v)||''));
  cell('nDan',v.nDan||String(autoDan(v)||''));
  cell('nLes',v.nLes);
  cell('test',v.test);
  v.u.forEach((u,i)=>{
    const g=UNI[i];
    fit(u.mat,193,560,(g.h[0]+g.h[1])/2+3.7,11);
    const lines=wrapTxt(u.dan,10,385).slice(0,2);
    lines.forEach((ln,j)=>{setFont('R',10);doc.setTextColor(0);doc.text(ln,174,g.d[0]+12.5+j*13)});
    fit(u.inf,174,560,(g.i[0]+g.i[1])/2+3.7,10);
  });
  v.sv.forEach((r,i)=>{const y=SVR[i],b=(y[0]+y[1])/2+3.5;fit(r.s,34,148,b,10);fit(r.i,153,219,b,10);fit(r.f,226,559,b,10)});
  {
    const t=(v.obs||'').replace(/\s+/g,' ').trim();
    if(t){
      const b1=741.9;setFont('R',10);
      const l1=wrapTxt(t,10,430);
      let first=l1[0]||'',rest=t.slice(first.length).trim();
      setFont('R',10);doc.text(first,128,b1);
      if(rest){const l2=wrapTxt(rest,10,522);let s2=l2[0];if(l2.length>1){while(s2.length>1&&wid(s2+'…',10)>522)s2=s2.slice(0,-1);s2+='…'}doc.text(s2,36,b1+14.5)}
    }
  }
  /* --- página 2 --- */
  doc.setPage(2);
  Object.keys(T).forEach(k=>{if(T[k].p===2&&k!=='tipoOtro')textField(k,(v.t||{})[k])});
  /* marcas */
  function marks(){
    GROUPS.forEach(g=>{
      (v.s[g.k]||[]).forEach(ix=>{const op=g.opts[ix];if(!op)return;doc.setPage(g.p);X(op.x,op.y)});
    });
    doc.setPage(1);textField('tipoOtro',(v.t||{}).tipoOtro);
  }
  marks();
  /* dinámica y otras observaciones: líneas de la plantilla, con hoja adjunta si no cabe */
  const cont=[];
  function ruled(txt,tops,x,x2,title){
    const lines=wrapTxt(txt,11,x2-x-2);
    if(!lines.length)return;
    doc.setPage(2);setFont('R',11);doc.setTextColor(0);
    if(lines.length<=tops.length){lines.forEach((ln,i)=>doc.text(ln,x+1,tops[i]+7.4))}
    else{
      lines.slice(0,tops.length-1).forEach((ln,i)=>doc.text(ln,x+1,tops[i]+7.4));
      setFont('B',10);doc.text('(continúa en la hoja adjunta)',x+1,tops[tops.length-1]+7.4);
      cont.push({title,lines});
    }
  }
  ruled(v.din,DIN,36,566,'DINÁMICA DEL ACCIDENTE');
  ruled(v.oobs,OOB,36,561,'OTRAS OBSERVACIONES');
  if(cont.length){
    doc.addPage();logoDraw();
    setFont('B',12);doc.text('Registro núm.',416.9,70.7);fit(v.reg,490,566,69,11,{c:1});
    doc.setDrawColor(0);doc.setLineWidth(0.5);doc.line(489.4,73,567,73);
    let y=100;
    cont.forEach(c=>{
      if(y>760){doc.addPage();logoDraw();y=80}
      doc.setFillColor(191,191,191);doc.rect(36,y-12,524,18,'F');
      setFont('B',14);doc.setTextColor(0);doc.text(c.title+' (continuación)',298,y+1,{align:'center'});y+=26;
      c.lines.forEach(ln=>{
        if(y>780){doc.addPage();logoDraw();y=80}
        setFont('R',11);doc.text(ln,38,y);y+=16;
      });
      y+=14;
    });
    doc.setPage(doc.getNumberOfPages());
    setFont('B',12);doc.text('Firmado: Patrulla actuante',298,805,{align:'center'});
  }
  /* medir texto con la fuente ya cargada */
  function wrapTxt(txt,size,w){
    txt=String(txt||'');if(!txt.trim())return[];
    setFont('R',size);
    const out=[];
    txt.split(/\n/).forEach(par=>{
      const words=par.trim().split(/\s+/).filter(Boolean);
      if(!words.length){out.push('');return}
      let cur='';
      words.forEach(wd=>{
        const t=cur?cur+' '+wd:wd;
        if(doc.getTextWidth(t)<=w)cur=t;
        else{if(cur)out.push(cur);
          if(doc.getTextWidth(wd)>w){let p='';for(const ch of wd){if(doc.getTextWidth(p+ch)>w){out.push(p);p=ch}else p+=ch}cur=p}else cur=wd}
      });
      out.push(cur);
    });
    while(out.length&&out[out.length-1]==='')out.pop();
    return out;
  }
  doc.setPage(1);
  return doc;
}
/* wrapTxt se usa antes de definirse dentro de build (función hoisted) */
window.PLV52={T,GROUPS,FREE2,quick,clearInsp,newV,isEmpty,autoUni,autoDan,build,horarioAuto};
})();
