(() => {
  const $ = s => document.querySelector(s);
  const canvas = $('#receiptCanvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const ipInput = $('#printerIp');
  const status = $('#printerStatus');
  const storageKey = 'ditherPrinter.starIp';
  const state = {
    logo: null, logoUrl: null, fontFace: null, align: 'center',
    items: [{name:'Espresso',qty:2,price:2.20},{name:'Café crème',qty:1,price:3.50},{name:'Cookie maison',qty:1,price:2.80}]
  };
  const money = n => new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(Number(n)||0);
  const esc = value => String(value ?? '').replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
  const font = () => $('#fontFamily').value === 'custom-font' && state.fontFace ? 'custom-font' : $('#fontFamily').value;
  const baseSize = () => Number($('#fontSize').value);
  const paperWidth = () => Number($('#paperWidth').value);
  const margin = () => paperWidth() === 576 ? 34 : 24;
  const total = () => state.items.reduce((sum,item)=>sum+(Number(item.qty)||0)*(Number(item.price)||0),0);

  function addText(text, y, size, align, bold=false, lineHeight=1.35) {
    if (!text) return y;
    ctx.font = (bold && $('#boldText').checked ? '700 ' : '400 ') + size + 'px ' + font();
    ctx.textAlign = align || state.align;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#000';
    const maxWidth = paperWidth() - margin()*2;
    const words = String(text).split(/\s+/);
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, align==='center'?paperWidth()/2:align==='right'?paperWidth()-margin():margin(), y);
        y += size*lineHeight; line = word;
      } else line = test;
    }
    if (line) { ctx.fillText(line, align==='center'?paperWidth()/2:align==='right'?paperWidth()-margin():margin(), y); y += size*lineHeight; }
    return y;
  }
  function separator(y, style='solid') {
    ctx.save(); ctx.strokeStyle='#000'; ctx.lineWidth=1;
    ctx.setLineDash(style==='dashed'?[5,4]:[]);
    ctx.beginPath(); ctx.moveTo(margin(),y+5); ctx.lineTo(paperWidth()-margin(),y+5); ctx.stroke(); ctx.restore();
    return y+17;
  }
  function draw() {
    const w=paperWidth(), size=baseSize(), m=margin();
    const scale=1;
    let y=18;
    ctx.canvas.width=w; ctx.canvas.height=1800;
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,w,ctx.canvas.height);
    if(state.logo){
      const maxW=w*.42,maxH=120,ratio=Math.min(maxW/state.logo.width,maxH/state.logo.height,1);
      const lw=state.logo.width*ratio,lh=state.logo.height*ratio;
      ctx.drawImage(state.logo,(w-lw)/2,y,lw,lh); y+=lh+14;
    }
    y=addText($('#businessName').value,y,size+5,state.align,true);
    for(const line of $('#businessInfo').value.split('\n').filter(Boolean)) y=addText(line,y,size*.72,state.align);
    if($('#headerText').value.trim()){y+=5;for(const line of $('#headerText').value.split('\n'))y=addText(line,y,size*.76,state.align);}
    y=separator(y+7);
    y=addText('TICKET DE CAISSE',y,size*.7,'left',true);
    y=addText(new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short'}).format(new Date()),y,size*.66,'left');
    y=separator(y+5,'dashed');
    const left=m,right=w-m;
    ctx.font='700 '+size*.66+'px '+font();ctx.textBaseline='top';ctx.textAlign='left';ctx.fillText('ARTICLE',left,y);ctx.textAlign='right';ctx.fillText('TOTAL',right,y);y+=size*1.1;
    for(const item of state.items){
      const qty=Math.max(0,Number(item.qty)||0),price=Math.max(0,Number(item.price)||0);
      ctx.font='400 '+size*.72+'px '+font();ctx.textAlign='left';ctx.fillText((qty>1?qty+' × ':'')+String(item.name||'').slice(0,32),left,y);
      ctx.textAlign='right';ctx.fillText(money(qty*price),right,y);y+=size*1.2;
    }
    y=separator(y+4);
    ctx.font=(($('#boldText').checked?'700 ':'400 '))+size*.85+'px '+font();
    ctx.textAlign='left';ctx.fillText('TOTAL TTC',left,y);
    ctx.textAlign='right';ctx.fillText(money(total()),right,y);y+=size*1.45;
    y=addText('Paiement : '+$('#payment').value,y,size*.68,'left');
    y=separator(y+7);
    for(const line of $('#footerText').value.split('\n')) y=addText(line,y,size*.72,'center');
    y+=18;
    ctx.canvas.height=Math.max(100,Math.ceil(y));
    // Resizing canvas clears it: redraw using the same layout after final height is known.
    if(ctx.canvas.height!==1800){const finalHeight=ctx.canvas.height;ctx.canvas.height=1800;drawContent();ctx.canvas.height=finalHeight;}
    $('#dimensions').textContent=w+' × '+ctx.canvas.height+' px';
  }
  function drawContent(){
    const w=paperWidth(),size=baseSize(),m=margin();let y=18;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,ctx.canvas.height);
    if(state.logo){const ratio=Math.min(w*.42/state.logo.width,120/state.logo.height,1),lw=state.logo.width*ratio,lh=state.logo.height*ratio;ctx.drawImage(state.logo,(w-lw)/2,y,lw,lh);y+=lh+14;}
    y=addText($('#businessName').value,y,size+5,'center',true);
    for(const line of $('#businessInfo').value.split('\n').filter(Boolean))y=addText(line,y,size*.72,'center');
    if($('#headerText').value.trim()){y+=5;for(const line of $('#headerText').value.split('\n'))y=addText(line,y,size*.76,'center');}
    y=separator(y+7);y=addText('TICKET DE CAISSE',y,size*.7,'left',true);
    y=addText(new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short'}).format(new Date()),y,size*.66,'left');
    y=separator(y+5,'dashed');
    ctx.font='700 '+size*.66+'px '+font();ctx.textBaseline='top';ctx.textAlign='left';ctx.fillText('ARTICLE',m,y);ctx.textAlign='right';ctx.fillText('TOTAL',w-m,y);y+=size*1.1;
    for(const item of state.items){const qty=Math.max(0,Number(item.qty)||0),price=Math.max(0,Number(item.price)||0);ctx.font='400 '+size*.72+'px '+font();ctx.textAlign='left';ctx.fillText((qty>1?qty+' × ':'')+String(item.name||'').slice(0,32),m,y);ctx.textAlign='right';ctx.fillText(money(qty*price),w-m,y);y+=size*1.2;}
    y=separator(y+4);ctx.font=(($('#boldText').checked?'700 ':'400 '))+size*.85+'px '+font();ctx.textAlign='left';ctx.fillText('TOTAL TTC',m,y);ctx.textAlign='right';ctx.fillText(money(total()),w-m,y);y+=size*1.45;
    y=addText('Paiement : '+$('#payment').value,y,size*.68,'left');y=separator(y+7);
    for(const line of $('#footerText').value.split('\n'))y=addText(line,y,size*.72,state.align);return y+18;
  }
  function render(){const w=paperWidth();ctx.canvas.width=w;ctx.canvas.height=1800;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,1800);const h=drawContent();const image=ctx.getImageData(0,0,w,Math.ceil(h));for(let i=0;i<image.data.length;i+=4){const v=(image.data[i]*.299+image.data[i+1]*.587+image.data[i+2]*.114)<170?0:255;image.data[i]=image.data[i+1]=image.data[i+2]=v;image.data[i+3]=255;}ctx.canvas.height=image.height;ctx.putImageData(image,0,0);$('#dimensions').textContent=w+' × '+image.height+' px';}
  function renderItems(){
    const root=$('#itemsEditor');root.innerHTML='';
    state.items.forEach((item,index)=>{
      const row=document.createElement('div');row.className='item-row';
      const name=document.createElement('input');name.type='text';name.placeholder='Article';name.value=item.name;name.setAttribute('aria-label','Nom article '+(index+1));
      const qty=document.createElement('input');qty.type='number';qty.min='0';qty.step='1';qty.value=item.qty;qty.setAttribute('aria-label','Quantité');
      const price=document.createElement('input');price.type='number';price.min='0';price.step='0.01';price.value=item.price;price.setAttribute('aria-label','Prix unitaire');
      const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Supprimer la ligne');
      name.addEventListener('input',()=>{item.name=name.value;render();});qty.addEventListener('input',()=>{item.qty=qty.value;render();});price.addEventListener('input',()=>{item.price=price.value;render();});remove.addEventListener('click',()=>{state.items.splice(index,1);renderItems();render();});
      row.append(name,qty,price,remove);root.append(row);
    });
  }
  function normalizeIp(){return ipInput.value.trim().replace(/,/g,'.');}
  function saveIp(){ipInput.value=normalizeIp();localStorage.setItem(storageKey,ipInput.value);}
  ipInput.value=localStorage.getItem(storageKey)||'';
  ipInput.addEventListener('input',saveIp);ipInput.addEventListener('change',saveIp);ipInput.addEventListener('blur',saveIp);
  function rasterBase64(source){
    const data=source.getContext('2d',{willReadFrequently:true}).getImageData(0,0,source.width,source.height).data,bytesPerRow=Math.ceil(source.width/8),bytes=new Uint8Array(bytesPerRow*source.height);
    for(let y=0;y<source.height;y++)for(let x=0;x<source.width;x++){const p=(y*source.width+x)*4;if(data[p]<128)bytes[y*bytesPerRow+(x>>3)]|=0x80>>(x&7);}
    let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary);
  }
  function traderBody(elements){const request='<root>'+elements+'</root>';const safe=request.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));return '<StarWebPrint xmlns="http://www.star-m.jp" xmlns:i="http://www.w3.org/2001/XMLSchema-instance"><Request>'+safe+'</Request></StarWebPrint>';}
  async function send(elements){
    const ip=normalizeIp();if(!ip)throw new Error('Renseigne l’adresse IP de l’imprimante.');
    const host=ip.replace(/^https?:\/\//i,'').replace(/\/$/,'');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000);
    try{
      const response=await fetch('https://'+host+'/StarWebPRNT/SendMessage',{method:'POST',mode:'cors',cache:'no-store',credentials:'omit',headers:{'Content-Type':'text/xml; charset=UTF-8'},body:traderBody(elements),signal:controller.signal});
      const raw=await response.text(),xml=new DOMParser().parseFromString(raw,'application/xml');
      const responseNode=xml.getElementsByTagNameNS('*','Response')[0],inner=responseNode?.textContent?.trim()||'',parsed=inner?new DOMParser().parseFromString(inner,'application/xml'):xml;
      const success=parsed.getElementsByTagNameNS('*','success')[0]?.textContent?.trim().toLowerCase()==='true';
      const code=parsed.getElementsByTagNameNS('*','code')[0]?.textContent?.trim()||'';
      if(!response.ok||!success||(code&&code!=='0'))throw new Error('Réponse imprimante : HTTP '+response.status+(code?' / code '+code:''));
    }finally{clearTimeout(timer);}
  }
  function setStatus(message,stateName=''){status.textContent=message;status.dataset.state=stateName;}
  async function job(elements,label){saveIp();setStatus(label);$('#testPrinter').disabled=$('#printReceipt').disabled=true;try{await send(elements);setStatus('Impression envoyée ✓','success');}catch(error){setStatus(error.name==='AbortError'?'Délai dépassé':error.message,'error');}finally{$('#testPrinter').disabled=$('#printReceipt').disabled=false;}}
  function testElements(){return '<initialization/><alignment position="center"/><text emphasis="true">RECEIPT STUDIO TEST\\x0a</text><text>WEBPRNT OK\\x0a\\x0a</text><cutpaper feed="true" type="partial"/>';}
  $('#testPrinter').addEventListener('click',()=>job(testElements(),'Test en cours…'));
  $('#printReceipt').addEventListener('click',()=>{render();const raster=rasterBase64(canvas);job('<initialization/><alignment position="center"/><bitimage width="'+canvas.width+'" height="'+canvas.height+'">'+raster+'</bitimage><cutpaper feed="true" type="partial"/>','Envoi du ticket…');});
  $('#addItem').addEventListener('click',()=>{state.items.push({name:'Nouvel article',qty:1,price:0});renderItems();render();});
  $('#logoInput').addEventListener('change',e=>{const file=e.target.files?.[0];if(!file)return;const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{state.logo=img;state.logoUrl=url;$('#removeLogo').hidden=false;render();};img.src=url;});
  $('#removeLogo').addEventListener('click',()=>{state.logo=null;if(state.logoUrl)URL.revokeObjectURL(state.logoUrl);$('#logoInput').value='';$('#removeLogo').hidden=true;render();});
  $('#fontInput').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{const face=new FontFace('custom-font','url('+URL.createObjectURL(file)+')');await face.load();document.fonts.add(face);state.fontFace=face;$('#fontFamily').value='custom-font';render();}catch{setStatus('Police non reconnue.','error');}});
  document.querySelectorAll('[data-align]').forEach(button=>button.addEventListener('click',()=>{state.align=button.dataset.align;document.querySelectorAll('[data-align]').forEach(b=>b.classList.toggle('active',b===button));render();}));
  document.querySelectorAll('input,textarea,select').forEach(el=>{if(el===ipInput||el.id==='logoInput'||el.id==='fontInput')return;el.addEventListener('input',()=>{if(el.id==='fontSize')$('#fontSizeValue').textContent=el.value+' px';render();});el.addEventListener('change',render);});
  $('#downloadPng').addEventListener('click',()=>{render();canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='receipt-studio.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);},'image/png');});
  $('#resetReceipt').addEventListener('click',()=>{if(!confirm('Réinitialiser le ticket ?'))return;location.reload();});
  renderItems();render();if(!ipInput.value)setStatus('Adresse non configurée');
})();