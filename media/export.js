'use strict';

function drawExport(scope) {
  const graph = document.querySelector('.canvas');
  const pick = document.querySelector('#pick');
  const direction = document.querySelector('#direction').value;
  const single = scope === 'node';
  if (single && !pick.value) throw Error('請先選擇要分析的檔案。');
  const included = new Set([pick.value]);
  const edges = [...graph.querySelectorAll('line')].filter(edge => {
    if (scope === 'plain') return false;
    if (!single) return true;
    const {from, to} = edge.dataset;
    if ((from === pick.value && direction !== 'in') || (to === pick.value && direction !== 'out')) {
      included.add(from);
      included.add(to);
      return true;
    }
    return false;
  });
  const nodes = [...graph.querySelectorAll('.vertex')].filter(n => !single || included.has(n.dataset.node));
  const zones = [...graph.querySelectorAll('.zone')].filter(z => !single || nodes.some(n =>
    n.offsetLeft >= z.offsetLeft && n.offsetLeft < z.offsetLeft + z.offsetWidth &&
    n.offsetTop >= z.offsetTop && n.offsetTop < z.offsetTop + z.offsetHeight));
  const left = Math.min(...zones.map(z => z.offsetLeft), single ? Infinity : 0);
  const top = Math.min(...zones.map(z => z.offsetTop), single ? Infinity : 0);
  const width = Math.max(300, ...zones.map(z => z.offsetLeft + z.offsetWidth - left + 24));
  const height = Math.max(100, ...zones.map(z => z.offsetTop + z.offsetHeight - top + 64));
  const scale = Math.min(2, 16000 / Math.max(width,height), Math.sqrt(32000000 / (width * height)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale,scale);
  ctx.fillStyle = '#15191e';
  ctx.fillRect(0,0,width,height);
  ctx.font = 'bold 18px system-ui';
  ctx.fillStyle = '#edf4ff';
  ctx.fillText(document.title + (single ? ' · ' + pick.selectedOptions[0].textContent : ''),12,26,width-24);
  ctx.translate(12-left,44-top);
  function box(el,fill,stroke) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.beginPath();
    ctx.roundRect(el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight,7);
    ctx.fill();
    ctx.stroke();
  }
  for (const z of zones) {
    const accent = z.style.getPropertyValue('--accent');
    box(z,'#202830',accent);
    ctx.fillStyle = accent;
    ctx.fillText(z.textContent,z.offsetLeft+14,z.offsetTop+28,z.offsetWidth-28);
  }
  for (const e of edges) {
    const [x,y,tx,ty] = ['x1','y1','x2','y2'].map(k => Number(e.getAttribute(k)));
    const angle = Math.atan2(ty-y,tx-x);
    ctx.strokeStyle = ctx.fillStyle = single ? '#75a7ff' : '#94a9c4';
    ctx.setLineDash(e.hasAttribute('stroke-dasharray') ? [6,4] : []);
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(tx,ty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx,ty);
    for (const delta of [-0.45,0.45]) ctx.lineTo(tx-9*Math.cos(angle+delta),ty-9*Math.sin(angle+delta));
    ctx.closePath(); ctx.fill();
  }
  for (const n of nodes) {
    const missing = n.classList.contains('missing');
    ctx.setLineDash(missing ? [4,3] : []);
    box(n,missing ? '#272b31' : '#263544',single && n.dataset.node === pick.value ? '#689cff' : '#8195b3');
    const status = n.querySelector('small');
    ctx.textAlign = 'center';
    ctx.fillStyle = missing ? '#adb4c0' : '#edf4ff';
    ctx.font = '14px system-ui';
    const x = n.offsetLeft+n.offsetWidth/2;
    ctx.fillText(n.firstChild.textContent,x,n.offsetTop+(status ? 17 : 25),n.offsetWidth-10);
    if (status) {
      ctx.font = '11px system-ui';
      ctx.fillText(status.textContent,x,n.offsetTop+33,n.offsetWidth-10);
    }
  }
  return canvas;
}

// A single PDF page containing the rendered graph. Offsets are byte counts.
function makePdf(jpeg,width,height) {
  const chunks = [], offsets = [0];
  let size = 0;
  function append(value) {
    const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : value;
    chunks.push(bytes);
    size += bytes.length;
  }
  function object(id,body) {
    offsets[id] = size;
    append(id+' 0 obj\n');
    for (const part of body) append(part);
    append('\nendobj\n');
  }
  const scale = Math.min(1, 14400 / Math.max(width,height));
  const w = (width*scale).toFixed(2), h = (height*scale).toFixed(2);
  append('%PDF-1.4\n');
  object(1,['<< /Type /Catalog /Pages 2 0 R >>']);
  object(2,['<< /Type /Pages /Kids [3 0 R] /Count 1 >>']);
  object(3,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Im 4 0 R >> >> /Contents 5 0 R >>']);
  object(4,['<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n',jpeg,'\nendstream']);
  const paint = 'q '+w+' 0 0 '+h+' 0 0 cm /Im Do Q';
  object(5,['<< /Length '+paint.length+' >>\nstream\n'+paint+'\nendstream']);
  const start = size;
  append('xref\n0 6\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) append(String(offset).padStart(10,'0')+' 00000 n \n');
  append('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
}

document.querySelector('#export').onclick = async () => {
  const notice = document.querySelector('#export-notice');
  try {
    const scope = document.querySelector('#scope').value;
    const format = document.querySelector('#format').value;
    const canvas = drawExport(scope);
    let blob = await new Promise(resolve => canvas.toBlob(resolve,format === 'png' ? 'image/png' : 'image/jpeg',0.95));
    if (!blob) throw Error('無法產生圖片。');
    if (format === 'pdf') blob = makePdf(new Uint8Array(await blob.arrayBuffer()),canvas.width,canvas.height);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = document.title.replace(/[^\p{L}\p{N}._-]/gu,'_')+'-'+scope+'.'+format;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),60000);
    notice.textContent = '已產生 '+format.toUpperCase()+' 檔案。';
  } catch (error) { notice.textContent = error.message; }
};
