// Wrap a canvas JPEG in a self-contained, valid one-page PDF. All Uzbek glyphs
// (including a player's nickname) are already painted into the JPEG.
export function jpegPDF(bytes,w,h){
 const enc=new TextEncoder(),chunks=[],offset=[0];let size=0;
 const put=v=>{const b=typeof v==='string'?enc.encode(v):v;chunks.push(b);size+=b.length};
 put('%PDF-1.4\n%NOELIX\n');
 const object=(n,...parts)=>{offset[n]=size;put(n+' 0 obj\n');parts.forEach(put);put('\nendobj\n')};
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 object(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
 object(4,'<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n',bytes,'\nendstream');
 const content='q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n';
 object(5,'<< /Length '+enc.encode(content).length+' >>\nstream\n'+content+'endstream');
 const xref=size;put('xref\n0 6\n0000000000 65535 f \n'+offset.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
export function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)}
export function downloadAward(a){const b=Uint8Array.from(atob(a.jpeg.split(',')[1]),x=>x.charCodeAt(0));download(jpegPDF(b,900,1274),'Noelix-'+['oddiy','kumush','oltin'][a.level]+'.pdf')}
