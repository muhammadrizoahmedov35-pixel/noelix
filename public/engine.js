// WebGL 3D material renderer: world-space texture, normals, lighting and fog.
const C=v=>typeof v==='string'?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255):v;
const sub=(a,b)=>a.map((v,i)=>v-b[i]);const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const colorMaterial=rgb=>{const [r,g,b]=rgb;if(g>r*1.25&&g>b*1.05)return 2;if(r>g*1.12&&g>b*1.12&&r<.8)return 1;if(r>.68&&g>.72&&b>.72)return 3;return 0};
export const VERTEX_SHADER=`
precision mediump float;
attribute vec3 a;attribute vec3 c;attribute vec3 n;attribute float mat;
uniform vec3 eye,right,up,forward;uniform float aspect,zoom;
varying vec3 color,normal,world;varying float depth,material;
void main(){vec3 v=a-eye;float z=dot(v,forward);gl_Position=vec4(dot(v,right)*zoom/aspect,dot(v,up)*zoom,1.001*z-.16,z);color=c;normal=n;world=a;depth=z;material=mat;}
`;
export const FRAGMENT_SHADER=`
precision mediump float;
varying vec3 color,normal,world;varying float depth,material;
uniform vec3 fog,eye,light,shadowCenter,shadowRight,shadowUp;uniform float ambient,density,quality,room,space,shadowEnabled;uniform sampler2D shadowMap;
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 if(material>8.5&&material<9.5){vec3 dir=normalize(world-eye);float y=clamp(dir.y,0.,1.);vec3 horizon=fog*1.35,zenith=ambient>.9?vec3(.18,.39,.61):vec3(.018,.035,.080);vec3 sky=mix(horizon,zenith,pow(y,.55));float clouds=noise(vec3(dir.x*7.,dir.z*7.,dir.y*16.));sky+=vec3(.19,.21,.23)*smoothstep(.59,.82,clouds)*y*(ambient>.9?1.:.22);float star=step(.998,hash(floor(dir*450.)))*smoothstep(.1,.45,y);if(ambient<.9)sky+=star*.65;gl_FragColor=vec4(sky,1.);return;}
 vec3 N=normalize(normal); if(!gl_FrontFacing)N=-N;
 vec3 V=normalize(eye-world),L=normalize(light);
 float diff=max(dot(N,L),0.); float rim=pow(1.-max(dot(N,V),0.),3.);
 float detail=noise(world*3.);float fine=quality>.5?noise(world*18.):detail;float bright=.82+.2*detail+.13*fine;
 vec3 base=color;float spec=.08;float shine=20.;
 if(material>.5&&material<1.5){float grain=sin((world.x+world.z)*42.+noise(vec3(world.x*3.,world.y*.9,world.z*3.))*13.);bright=.76+.13*grain+.22*detail+.12*fine;spec=.13;}
 else if(material>1.5&&material<2.5){float needles=sin(world.x*115.+world.z*83.+world.y*39.+fine*10.);bright=.82+.20*detail+.11*fine+.07*needles;spec=.12;}
 else if(material>2.5&&material<3.5){bright=.96+.11*detail+.07*fine;spec=.3;shine=45.;}
 else if(material>3.5&&material<4.5){float joints=step(.055,fract(world.y*3.5))*step(.041,fract((world.x+world.z)*2.+floor(world.y*3.5)*.51));base=mix(vec3(.25,.29,.29),color,joints);bright=.7+.31*detail+.18*fine;}
 else if(material>4.5&&material<5.5){spec=.75;shine=46.;bright=.96+.05*fine;}
 else if(material>5.5&&material<6.5){base=color*1.2;spec=.5;shine=55.;bright=1.;}
 else if(material>6.5&&material<7.5){float boards=step(.023,fract(world.x*1.9));base=mix(color*.4,color,boards);bright=.75+.2*detail+.10*sin(world.x*75.+fine*9.);}
 else if(material>7.5&&material<8.5){float ripples=sin(world.x*7.+world.z*5.+detail*5.);bright=.6+.2*detail+.1*ripples;spec=.6;shine=50.;}
 float warmth=room>.5?.14:.03;
 vec3 H=normalize(L+V);float reflection=pow(max(dot(N,H),0.),shine)*spec;
 float shade=.35+ambient*.22+diff*.57;
 if(shadowEnabled>.5){vec3 rel=world-shadowCenter;vec2 uv=vec2(dot(rel,shadowRight),dot(rel,shadowUp))/36.+.5;float dep=.5-dot(rel,L)/60.;if(uv.x>.01&&uv.x<.99&&uv.y>.01&&uv.y<.99&&dep>0.&&dep<1.){float sd=texture2D(shadowMap,uv).r;float blocked=step(sd+.009,dep);shade-=blocked*diff*.31;reflection*=1.-blocked*.8;}}
 vec3 lit=base*bright*shade*vec3(1.+warmth,1.0,1.-warmth*.5)+vec3(1.,.89,.71)*reflection+base*rim*.12;
 if(material>5.5&&material<6.5)lit=base*(1.1+rim*.3);
 if(space>.5)lit=mix(lit,base,0.28);
 float f=clamp(exp(-max(0.,depth)*density),0.,1.);gl_FragColor=vec4(mix(fog,lit,f),1.);
}`;
export const SHADOW_VERTEX_SHADER=`precision mediump float;attribute vec3 a;uniform vec3 center,right,up,light;void main(){vec3 v=a-center;gl_Position=vec4(dot(v,right)/18.,dot(v,up)/18.,-dot(v,light)/30.,1.);}`;
export const SHADOW_FRAGMENT_SHADER=`precision mediump float;void main(){gl_FragColor=vec4(vec3(gl_FragCoord.z),1.);}`;
export class Mesh{
 constructor(){this.data=[];this.occluders=[]}
 tri(a,b,c,col,mat,ns){const n=norm(cross(sub(b,a),sub(c,a))),v=C(col);mat=mat??colorMaterial(v);
 for(let i=0;i<3;i++){let p=[a,b,c][i];this.data.push(...p,...v,...(ns?.[i]||n),mat)}}
 quad(a,b,c,d,col,mat){this.tri(a,b,c,col,mat);this.tri(a,c,d,col,mat)}
 box(x,y,z,w,h,d,col,mat,occlude=false){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],f=[a[0],y+h,a[2]],g=[b[0],y+h,b[2]],i=[c[0],y+h,c[2]],j=[e[0],y+h,e[2]];
 this.quad(b,a,f,g,col,mat);this.quad(c,b,g,i,col,mat);this.quad(e,c,i,j,col,mat);this.quad(a,e,j,f,col,mat);this.quad(g,f,j,i,col,mat);this.quad(a,b,c,e,col,mat);if(occlude)this.occluders.push({min:a,max:i})}
 cone(x,y,z,r,h,col,n=16,r2=0,phase=0,mat){for(let i=0;i<n;i++){const a=i/n*Math.PI*2+phase,b=(i+1)/n*Math.PI*2+phase;this.quad([x+Math.cos(b)*r,y,z+Math.sin(b)*r],[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(a)*r2,y+h,z+Math.sin(a)*r2],[x+Math.cos(b)*r2,y+h,z+Math.sin(b)*r2],col,mat)}}
 ellipsoid(x,y,z,rx,ry,rz,col,n=16,mat){const center=[x,y,z];const pt=(k,l)=>{let a=k/n*2*Math.PI,b=l/(n/2)*Math.PI;const d=[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)];return{p:[x+d[0]*rx,y+d[1]*ry,z+d[2]*rz],n:norm([d[0]/rx,d[1]/ry,d[2]/rz])}};
 for(let j=0;j<n/2;j++)for(let i=0;i<n;i++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);this.tri(a.p,b.p,c.p,col,mat,[a.n,b.n,c.n]);this.tri(a.p,c.p,d.p,col,mat,[a.n,c.n,d.n])}}
 sphere(x,y,z,r,col,n=14,mat){this.ellipsoid(x,y,z,r,r,r,col,n,mat)}
 branch(a,b,r1,r2,col,mat=1,n=7){let d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);const pt=(o,r,t)=>o.map((q,i)=>q+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));for(let i=0;i<n;i++){const t=i*2*Math.PI/n,s=(i+1)*2*Math.PI/n;this.quad(pt(a,r1,t),pt(a,r1,s),pt(b,r2,s),pt(b,r2,t),col,mat)}}
 star(x,y,z,r,col,mat=5){let p=(i,d=0)=>{let a=i*Math.PI/5+Math.PI/2,rr=i%2?r*.46:r;return[x+Math.cos(a)*rr,y+Math.sin(a)*rr,z+d]};for(let i=0;i<10;i++){this.tri([x,y,z-.24*r],p(i),p(i+1),col,mat);this.tri([x,y,z+.24*r],p(i+1),p(i),col,mat)}}
 shadow(x,z,rx,rz,y=.012,strength=.65){for(let i=0;i<24;i++){let a=i*Math.PI/12,b=(i+1)*Math.PI/12;this.tri([x,y,z],[x+Math.cos(a)*rx,y,z+Math.sin(a)*rz],[x+Math.cos(b)*rx,y,z+Math.sin(b)*rz],[strength*.48,strength*.57,strength*.62],0)}}
}
export class Renderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL mavjud emas. Chrome grafik tezlashtirishni tekshiring.');
 const sh=(type,source)=>{let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};const p=this.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VERTEX_SHADER));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FRAGMENT_SHADER));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);this.buf=gl.createBuffer();this.attrs=[['a',0,3],['c',12,3],['n',24,3],['mat',36,1]].map(([k,o,s])=>[gl.getAttribLocation(p,k),o,s]);this.bind(this.buf);this.u={};for(const k of ['eye','right','up','forward','aspect','zoom','fog','ambient','density','light','quality','room','space'])this.u[k]=gl.getUniformLocation(p,k);for(const k of ['shadowCenter','shadowRight','shadowUp','shadowEnabled','shadowMap'])this.u[k]=gl.getUniformLocation(p,k);
 gl.enable(gl.DEPTH_TEST);this.quality=1;
 this.shadowP=gl.createProgram();gl.attachShader(this.shadowP,sh(gl.VERTEX_SHADER,SHADOW_VERTEX_SHADER));gl.attachShader(this.shadowP,sh(gl.FRAGMENT_SHADER,SHADOW_FRAGMENT_SHADER));gl.linkProgram(this.shadowP);
 if(gl.getProgramParameter(this.shadowP,gl.LINK_STATUS)){this.shadowTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shadowTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);this.fbo=gl.createFramebuffer();this.db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.db);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,512,512);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.shadowTex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.db);this.shadowOk=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);this.su={};for(const k of ['center','right','up','light'])this.su[k]=gl.getUniformLocation(this.shadowP,k)}
 gl.useProgram(p);
 }
 bind(buffer){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [a,off,n] of this.attrs){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,off)}}
 set(mesh){this.shadowDirty=true;this.count=mesh.data.length/10;this.bind(this.buf);this.gl.bufferData(this.gl.ARRAY_BUFFER,new Float32Array(mesh.data),this.gl.STATIC_DRAW)}
 drawShadow(center,light){const gl=this.gl,sp=this.shadowP;this.sCenter=center;this.sLight=norm(light);this.sRight=norm(cross(this.sLight,[0,1,0]));this.sUp=norm(cross(this.sRight,this.sLight));
 gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.viewport(0,0,512,512);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(sp);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
 // Only a position attribute is active in the shadow pass.
 const a=gl.getAttribLocation(sp,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,40,0);
 for(const [k,v]of Object.entries({center:this.sCenter,right:this.sRight,up:this.sUp,light:this.sLight}))gl.uniform3fv(this.su[k],v);
 gl.drawArrays(gl.TRIANGLES,0,this.count||0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.useProgram(this.p);this.bind(this.buf);this.shadowDirty=false
 }
 draw(cam,day=true,space=false,room=false){const gl=this.gl,w=this.canvas.clientWidth,h=this.canvas.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,[.85,1.2,1.7][this.quality]);if(this.canvas.width!==Math.round(w*dpr)||this.canvas.height!==Math.round(h*dpr)){this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);gl.viewport(0,0,this.canvas.width,this.canvas.height)}const y=cam.yaw,p=cam.pitch||0;this.right=[Math.cos(y),0,-Math.sin(y)];this.forward=[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)];this.up=[-Math.sin(y)*Math.sin(p),Math.cos(p),-Math.cos(y)*Math.sin(p)];this.eye=[cam.x,cam.y,cam.z];this.aspect=w/h;this.zoom=cam.zoom||1.3;this.w=w;this.h=h;const light=room?[-.4,1,-.7]:day?[-.55,.9,-.35]:[.4,.65,-.45],shadowOn=this.shadowOk&&this.quality>0&&!space&&!room;const center=[Math.round((cam.x+this.forward[0]*5)/3)*3,1,Math.round((cam.z+this.forward[2]*5)/3)*3];if(shadowOn&&(this.shadowDirty||!this.sCenter||Math.hypot(...sub(center,this.sCenter))>3||this.shadowDay!==day)){this.drawShadow(center,light);this.shadowDay=day}gl.uniform1f(this.u.shadowEnabled,shadowOn?1:0);if(shadowOn){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shadowTex);gl.uniform1i(this.u.shadowMap,0);gl.uniform3fv(this.u.shadowCenter,this.sCenter);gl.uniform3fv(this.u.shadowRight,this.sRight);gl.uniform3fv(this.u.shadowUp,this.sUp)}const fog=space?[.015,.021,.047]:room?[.21,.17,.13]:day?[.64,.77,.83]:[.065,.125,.20];gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);for(const k of ['eye','right','up','forward'])gl.uniform3fv(this.u[k],this[k]);gl.uniform3fv(this.u.fog,fog);gl.uniform3fv(this.u.light,light);for(const[k,v]of Object.entries({aspect:this.aspect,zoom:this.zoom,ambient:room?1.1:space?1:day?1:.75,density:space?.0012:room?.003:.016,quality:this.quality,room:+room,space:+space}))gl.uniform1f(this.u[k],v);gl.drawArrays(gl.TRIANGLES,0,this.count||0)}
 drawExtra(mesh){const gl=this.gl;this.extra??=gl.createBuffer();this.bind(this.extra);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.data),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,mesh.data.length/10);this.bind(this.buf)}
 project(p){if(!this.eye)return null;const v=sub(p,this.eye),dot=a=>a.reduce((s,n,i)=>s+n*v[i],0),z=dot(this.forward);if(z<.13)return null;return{x:(.5+dot(this.right)*this.zoom/z/this.aspect*.5)*this.w,y:(.5-dot(this.up)*this.zoom/z*.5)*this.h,z}}
}
// Irregular needle boughs, with articulated branches instead of stacked regular cones.
export function fir(m,x,y,z,h=5,r=1.6,snow=true,detail=false,tint=0){
 m.cone(x,y,z,r*.12,h*.88,'#674630',10,r*.018,0,1);
 const tiers=detail?13:8,n=detail?26:14;
 for(let j=0;j<tiers;j++){let t=j/tiers,cy=y+h*(.08+t*.84),rad=r*Math.pow(1-t,.80),th=h*(.12+(1-t)*.07),phase=j*2.39;
 const ring=(k,k2)=>{let a=k*2*Math.PI/n+phase,rr=rad*(.83+.12*Math.sin(k*2.7+j)+.08*Math.sin(k*5.2+j*3)),scale=[.25,1,.70,.08][k2],lift=[-.12,0,.49,1][k2];return[x+Math.cos(a)*rr*scale,cy+th*lift+Math.sin(k*3.1+j)*th*.11,z+Math.sin(a)*rr*scale]};
 for(let k=0;k<n;k++){for(let q=0;q<3;q++){let col=[['#234d34','#356447','#477950'],['#687b89','#b9c9d4','#e5edf0'],['#8e631c','#c89a38','#f5d477']][tint][(k+j+q)%3];m.quad(ring(k,q),ring(k+1,q),ring(k+1,q+1),ring(k,q+1),col,2)}
 if(detail){let a=k*2*Math.PI/n+phase,end=ring(k,1);m.branch([x,cy+th*.65,z],end,rad*.045,rad*.006,'#58482e',1,5);for(let l=0;l<3;l++){let f=.56+l*.15,base=[x+Math.cos(a)*rad*f,cy+th*.16,z+Math.sin(a)*rad*f];let spread=a+(l%2?.38:-.38),end2=[base[0]+Math.cos(spread)*rad*.26,base[1]+th*.18,base[2]+Math.sin(spread)*rad*.26];m.branch(base,end2,rad*.032,0,['#456f45','#b9c9d4','#d4ad52'][tint],2,5);const v=sub(end2,base);for(let n=0;n<11;n++){let frac=(n+.5)/11,tip=base.map((v0,k)=>v0+v[k]*frac),side=n%2?1:-1,ang=spread+side*(.66+.16*Math.sin(n*2)),len=rad*(.105-.035*frac);let p=[tip[0]+Math.cos(ang)*len,tip[1]+rad*.025*(1+(n%3)),tip[2]+Math.sin(ang)*len],q=[tip[0]+Math.cos(spread+1.57)*rad*.009,tip[1]+rad*.005,tip[2]+Math.sin(spread+1.57)*rad*.009];m.tri(tip,q,p,[['#315b3b','#46734b','#568352'],['#6d8795','#c1d3df','#eef5f8'],['#a77b2b','#dfb74a','#f7db89']][tint][n%3],2)}}}
 if(snow&&(k+j)%3!==0){let a=ring(k,2),b=ring(k+1,2),c=ring(k+1,3),d=ring(k,3);for(let p of [a,b,c,d])p[1]+=.035;m.quad(a,b,c,d,'#d7e5e9',3)}}
 }
}
export function landscape(m,space=false){if(space)return;m.sphere(0,0,0,103,'#607e9c',28,9);for(let i=0;i<38;i++){const a=i*Math.PI*2/38,r=66+5*Math.sin(i*1.8),x=Math.cos(a)*r,z=Math.sin(a)*r,h=9+9*(.5+.5*Math.sin(i*2.7));const n=13,levels=[0,.30,.62,1],rs=[14,11,6,0],pt=(k,j)=>{let b=k/n*Math.PI*2+i*.8,r=rs[j]*(.82+.24*Math.sin(k*2.7+i+j));return[x+Math.cos(b)*r,levels[j]*h-.3+(j===0||j===3?0:Math.sin(k*1.9+i)*h*.07),z+Math.sin(b)*r]};for(let k=0;k<n;k++)for(let j=0;j<3;j++)m.quad(pt(k,j),pt(k+1,j),pt(k+1,j+1),pt(k,j+1),j===2?'#c5d5db':j===1?'#8da0a7':'#627780',j===2?3:0)}}
export function house(m,x,z,w=4,h=3){
 m.box(x,0,z,w,h,w*.85,'#926747',1,true);m.box(x,0,z,w+.18,.26,w*.9,'#66757c',4);
 for(let y=.22;y<h;y+=.35){for(let side of [-1,1]){m.branch([x-w*.5,y,z+side*w*.43],[x+w*.5,y,z+side*w*.43],.105,.105,'#a67752',1,8);m.branch([x+side*w*.5,y,z-w*.43],[x+side*w*.5,y,z+w*.43],.105,.105,'#946345',1,8)}}
 m.box(x,.25,z-w*.45,.95,1.86,.13,'#392b22',1);m.sphere(x+.3,1.18,z-w*.48,.055,'#c7a361',10,5);
 for(let off of [-w*.31,w*.31]){m.box(x+off,1.19,z-w*.46,.91,.9,.13,'#48382e',1);m.box(x+off,1.27,z-w*.48,.74,.72,.035,'#edbb6a',6);m.box(x+off,1.57,z-w*.49,.78,.055,.05,'#513722',1);m.box(x+off,1.24,z-w*.49,.055,.78,.05,'#513722',1)}
 const roof=(top,col,mat)=>{let a=[x-w*.63,h+top,z-w*.53],b=[x+w*.63,h+top,z-w*.53],c=[x+w*.63,h+top,z+w*.53],d=[x-w*.63,h+top,z+w*.53],e=[x,h+h*.65+top,z-w*.53],f=[x,h+h*.65+top,z+w*.53];m.quad(a,d,f,e,col,mat);m.quad(b,e,f,c,col,mat);m.tri(a,e,b,'#71503a',1);m.tri(d,c,f,'#71503a',1)};
 roof(0,'#46525a',4);roof(.12,'#e2eef0',3);m.box(x+w*.23,h+.9,z+.3,.56,1.35,.56,'#9b735d',4);m.box(x+w*.23,h+2.25,z+.3,.66,.15,.66,'#e2eaf0',3);
 for(let k=0;k<4;k++)m.box(x,.03+k*.08,z-w*.55-k*.13,1.4,.12,.43,'#87969b',4)
}
export function ornament(m,x,y,z,type=0,scale=1,lit=false,tint=0){
 const colors=['#d43d45','#dabb69','#539cbd','#8d477f','#dcb35b','#d8eaf3','#218ca4','#ec9455','#579e64','#9b4146','#b78dcb','#a9dce6','#ad78bc','#edce85','#6da6a3','#478cb3','#d7dbe3','#a9b8ed'],c=tint===2?['#b97d25','#e1b54e','#f7db87'][Math.floor(type/6)%3]:tint===1?['#9aaab9','#dce9ef','#b3c9ce'][Math.floor(type/6)%3]:colors[type%18],s=scale,mat=lit?6:5;
 if(type%6===1)m.star(x,y,z,.27*s,c,mat);
 else if(type%6===3){m.box(x,y-.18*s,z,.38*s,.36*s,.38*s,c,0);m.box(x,y-.18*s,z,.07*s,.365*s,.42*s,'#edc16e',5);m.box(x,y+.18*s,z,.42*s,.025*s,.075*s,'#edc16e',5);m.ellipsoid(x-.09*s,y+.22*s,z,.12*s,.06*s,.035*s,'#efc263',12,5);m.ellipsoid(x+.09*s,y+.22*s,z,.12*s,.06*s,.035*s,'#efc263',12,5)}
 else if(type%6===4){m.cone(x,y-.19*s,z,.22*s,.1*s,c,22,.17*s,0,mat);m.cone(x,y-.09*s,z,.17*s,.29*s,c,22,.06*s,0,mat);m.sphere(x,y-.21*s,z,.065*s,'#4e3822',10,5)}
 else if(type%6===5){for(let i=0;i<6;i++){let a=i*Math.PI/3,b=[x+Math.cos(a)*.23*s,y+Math.sin(a)*.23*s,z];m.branch([x,y,z],b,.025*s,.022*s,c,mat,5);for(const d of [-.6,.6])m.branch([x+Math.cos(a)*.12*s,y+Math.sin(a)*.12*s,z],[x+Math.cos(a+d)*.21*s,y+Math.sin(a+d)*.21*s,z],.02*s,.012*s,c,mat,5)}}
 else if(type%6===2){for(let k=0;k<15;k++){let a=k*Math.PI*2/15;m.sphere(x+Math.cos(a)*.17*s,y+Math.sin(a)*.17*s,z,.069*s,tint?c:['#356d42','#597d37','#42786f'][Math.floor(type/6)%3],8,2)}for(let k=0;k<4;k++){let a=k*Math.PI*.5;m.sphere(x+Math.cos(a)*.17*s,y+Math.sin(a)*.17*s,z-.055*s,.045*s,tint?c:['#bc3d41','#e6c45c','#d7e6ea'][Math.floor(type/6)%3],10,mat)}}
 else{m.sphere(x,y,z,.21*s,c,22,mat);m.cone(x,y+.19*s,z,.065*s,.065*s,'#d9b866',12,.06*s,0,5)}
}
