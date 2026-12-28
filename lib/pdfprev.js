/* Generador del PDF "Diligencia de prevención": reproduce la plantilla A4 con texto real (vectorial).
   Medidas tomadas de la plantilla (en puntos, origen arriba a la izquierda). */
(function(){
const P={
  W:595.32,H:841.92,
  L:54,R:541.4,           // columna de texto
  IND:35.4,               // sangría de primera línea
  LH:20.04,FS:11,         // interlineado y cuerpo
  TITLE_Y:82.9,INTRO_Y:113.6,
  LINE_X1:48.35,LINE_X2:547.05,LINE_Y1:72,LINE_Y2:761.3,
  LOGO:{x:48,y:35.4,w:113.1,h:29.9},
  CLOSE_Y:614.97,         // primera línea del cierre en la plantilla
  SIG_GAP:86.3,           // del último renglón del cierre a la firma
  SIG_X:[228.8,401.9],SIG_ONE:315,
  LIMIT:742,              // último renglón de texto en una página
  TOP2:96,                // primer renglón en páginas siguientes
  PARA_GAP:10
};
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function fechaLarga(iso){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');if(!m)return 'XX de XX de XXXX';return (+m[3])+' de '+MESES[+m[2]-1]+' de '+m[1]}
function sumaDia(iso){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

/* HTML del cuerpo -> párrafos de "runs" [{t,b,i,u}] */
function parseBody(html){
  const root=new DOMParser().parseFromString('<body>'+html+'</body>','text/html').body;
  const paras=[];let cur=null;
  const open=(bullet)=>{cur={runs:[],bullet:!!bullet};paras.push(cur)};
  const BLOCK=/^(P|DIV|LI|H[1-6]|BLOCKQUOTE)$/;
  (function walk(n,st,bullet){
    if(n.nodeType===3){
      const t=n.nodeValue.replace(/[\s\u00a0]+/g,' ');
      if(!t.trim()&&!cur)return;
      if(!cur)open(bullet);
      cur.runs.push({t,b:st.b,i:st.i,u:st.u});return;
    }
    if(n.nodeType!==1)return;
    const tag=n.nodeName;
    if(tag==='BR'){open(false);cur.br=true;return}
    const s={b:st.b||tag==='B'||tag==='STRONG',i:st.i||tag==='I'||tag==='EM',u:st.u||tag==='U'};
    const isB=BLOCK.test(tag);
    if(isB){open(tag==='LI')}
    n.childNodes.forEach(c=>walk(c,s,tag==='LI'));
    if(isB)cur=null;
  })(root,{b:false,i:false,u:false},false);
  return paras.map(p=>{
    // recorta espacios de los extremos y descarta los párrafos vacíos
    const r=p.runs.filter(x=>x.t!=='');
    if(r.length){r[0]={...r[0],t:r[0].t.replace(/^ +/,'')};const l=r.length-1;r[l]={...r[l],t:r[l].t.replace(/ +$/,'')}}
    return {runs:r.filter(x=>x.t!==''),bullet:p.bullet,br:p.br};
  }).filter(p=>p.runs.length);
}

window.buildPrevPDF=function(d,logo){
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({unit:'pt',format:'a4',orientation:'portrait',compress:true});
  const F={r:'normal',b:'bold',i:'italic',bi:'bolditalic'};
  const files={r:'DejaVuSans.ttf',b:'DejaVuSans-Bold.ttf',i:'DejaVuSans-Oblique.ttf',bi:'DejaVuSans-BoldOblique.ttf'};
  for(const k in files){doc.addFileToVFS(files[k],window.DJV[k]);doc.addFont(files[k],'DJ',F[k])}
  const sty=(b,i)=>b&&i?'bolditalic':b?'bold':i?'italic':'normal';
  const setF=(b,i)=>{doc.setFont('DJ',sty(b,i));doc.setFontSize(P.FS)};
  const wOf=(s,b,i)=>{setF(b,i);return doc.getTextWidth(s)};
  doc.setTextColor(0);doc.setDrawColor(0);

  let page=0,y=0;
  function decor(){
    page++;
    if(page>1)doc.addPage();
    doc.setFillColor(0);
    doc.rect(P.LINE_X1,P.LINE_Y1,0.5,P.LINE_Y2-P.LINE_Y1,'F');
    doc.rect(P.LINE_X2,P.LINE_Y1,0.5,P.LINE_Y2-P.LINE_Y1,'F');
    if(logo){try{doc.addImage(logo,P.LOGO.x,P.LOGO.y,P.LOGO.w,P.LOGO.h,undefined,'FAST')}catch(e){}}
    doc.setFont('times','normal');doc.setFontSize(12);
    doc.text(String(page),P.R,791.1,{align:'right'});
  }
  function newPage(){decor();y=P.TOP2}

  /* palabras: cada palabra = lista de segmentos con su estilo */
  function toWords(runs){
    const words=[];let w=null;
    for(const r of runs){
      const parts=r.t.split(/( )/);
      for(const p of parts){
        if(p===' '){if(w){words.push(w);w=null}continue}
        if(p==='')continue;
        if(!w)w=[];w.push({s:p,b:r.b,i:r.i,u:r.u});
      }
    }
    if(w)words.push(w);
    words.forEach(x=>{x.w=x.reduce((a,g)=>a+wOf(g.s,g.b,g.i),0)});
    return words;
  }
  function breakLines(words,firstInd,leftPad){
    const sp=wOf(' ',false,false),lines=[];let cur=[],cw=0;
    const avail=i=>(P.R-P.L-leftPad)-(i===0?firstInd:0);
    for(const w of words){
      const add=(cur.length?sp:0)+w.w;
      if(cur.length&&cw+add>avail(lines.length)+0.01){lines.push(cur);cur=[w];cw=w.w}
      else{cur.push(w);cw+=add}
    }
    if(cur.length)lines.push(cur);
    return lines;
  }
  function drawLine(line,x0,yy,justify,width){
    const sp=wOf(' ',false,false);
    const tw=line.reduce((a,w)=>a+w.w,0);
    let gap=sp;
    if(justify&&line.length>1)gap=(width-tw)/(line.length-1);
    let x=x0;
    line.forEach((w,wi)=>{
      w.forEach(g=>{
        setF(g.b,g.i);doc.text(g.s,x,yy);
        const gw=doc.getTextWidth(g.s);
        if(g.u){doc.setLineWidth(0.5);doc.line(x,yy+1.6,x+gw,yy+1.6)}
        x+=gw;
      });
      x+=gap;
    });
  }
  /* escribe un párrafo; devuelve nada, actualiza y. Si noBreakPage, no cambia de página */
  function para(runs,o){
    o=o||{};
    const fi=o.firstInd==null?P.IND:o.firstInd,lp=o.leftPad||0;
    const words=toWords(runs);
    if(!words.length)return;
    const lines=breakLines(words,fi,lp);
    lines.forEach((ln,k)=>{
      if(y>P.LIMIT)newPage();
      const ind=(k===0?fi:0)+lp,x0=P.L+ind,width=P.R-P.L-ind;
      drawLine(ln,x0,y,k<lines.length-1,width);
      if(k<lines.length-1)y+=P.LH;
    });
  }

  /* ---- página 1 ---- */
  decor();
  if((d.sire||'').trim()){setF(true,false);doc.text('SIRE: '+d.sire.trim(),P.R,P.LOGO.y+19,{align:'right'})}
  // título
  setF(true,false);doc.text('DILIGENCIA DE PREVENCIÓN',89.4,P.TITLE_Y);
  // introducción
  const hi=d.hi||'XX:XX',fecha=fechaLarga(d.fecha);
  const n1=(d.n1||'').trim(),n2=(d.n2||'').trim();
  let nips;
  if(n1&&n2)nips='los funcionarios con números de identificación profesionales '+n1+' y '+n2;
  else nips='el funcionario con número de identificación profesional '+(n1||n2||'XXXXX');
  const introRuns=[{t:'En Valencia, siendo las '+hi+' horas del día '+fecha+', en las dependencias de la Quinta Unidad de Distrito de este Cuerpo de Policía Local, sitas en la calle Castellonet de la Conquesta nº 6, '+nips+', mediante la presente ',b:false},{t:'HACEN CONSTAR:',b:true}];
  y=P.INTRO_Y;
  para(introRuns);
  const introLast=y;
  // cuerpo
  y=introLast+P.LH+P.PARA_GAP;
  const paras=parseBody(d.html||'');
  let first=true;
  for(const p of paras){
    if(!first&&!p.br)y+=P.PARA_GAP;
    first=false;
    if(p.bullet){para([{t:'• ',b:false}].concat(p.runs),{firstInd:0,leftPad:14})}
    else para(p.runs);
    y+=P.LH;
  }
  // cierre: en su sitio fijo si el cuerpo cabe; si no, a continuación
  let closeY=Math.min(P.CLOSE_Y,introLast+22*P.LH);
  const bodyEnd=y; // siguiente renglón libre tras el cuerpo
  closeY=bodyEnd+10; // el cierre y las firmas siguen al texto, sin hueco
  const need=closeY+2*P.LH+P.SIG_GAP; // línea de firma
  let cy=closeY;
  if(need>748){newPage();cy=P.TOP2}
  y=cy;
  const hf=d.hf||'XX:XX';
  let ff=d.fecha;if(d.hf&&d.hi&&d.fecha&&d.hf<d.hi)ff=sumaDia(d.fecha);
  para([{t:'Que no teniendo nada más que reseñar, finalizan las presentes a las '+hf+' horas del día '+fechaLarga(ff)+', siendo firmada por los que suscriben. ',b:false},{t:'CONSTE Y CERTIFICO.',b:true}]);
  const sigY=y+P.SIG_GAP;
  setF(false,false);
  if(n1&&n2){
    [n1,n2].forEach((n,k)=>{doc.text('Agente '+n,P.SIG_X[k],sigY,{align:'center'})});
  }else doc.text('Agente '+(n1||n2||'XXXXX'),P.SIG_ONE,sigY,{align:'center'});
  return doc;
};
})();
