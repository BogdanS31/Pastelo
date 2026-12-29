/* Globul desenat de placa video. Întoarce null dacă telefonul nu poate; atunci joc.js îl desenează singur. */
window.GLOB3D=function(cv,L,inauntru){
"use strict";
var gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl||!window.earcut)return null;
var G=Math.PI/180,pierdut=false;cv.addEventListener('webglcontextlost',function(e){e.preventDefault();pierdut=true});
function prog(v,f){var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(s){var o=gl.createShader(s[0]);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s[1]);gl.compileShader(o);gl.attachShader(p,o)});gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p:p,u:u}}
// b: rândurile sunt spre privitor, dreapta, sus; ce are z negativ e în spatele globului și se taie singur
var CAP='uniform mat3 b;uniform vec2 c,e;uniform float R;vec4 loc(vec3 q){vec3 t=q*b;return vec4((c+t.yz*R)/e*2.-1.,1.-2.*t.x,1.);}';
var PM,PU,PL;
try{
PM=prog('in vec2 a;void main(){gl_Position=vec4(a,0,1);}','uniform mat3 b;uniform vec2 c;uniform float R,d;uniform vec3 m1,m2,rim,li;out vec4 o;void main(){vec2 p=(gl_FragCoord.xy-c)/R;float r=length(p),a=clamp((1.-r)*R+.5,0.,1.);if(a<=0.){o=vec4(0);return;}'+
 'float z=sqrt(max(0.,1.-r*r));vec3 q=b*vec3(z,p);vec3 k=mix(m1,m2,smoothstep(.45,1.3,length(p-vec2(-.28,.36))));vec2 g=vec2(atan(q.y,q.x),asin(clamp(q.z,-1.,1.)))*(180./3.14159265)/30.;'+
 'vec2 w=max(fwidth(g),1e-5);w.x=min(w.x,.2);vec2 l=1.-clamp(abs(fract(g-.5)-.5)/(w*d),0.,1.);l.x*=step(abs(g.y),2.67);k=mix(k,li,max(l.x,l.y)*.16*smoothstep(0.,.25,z));k=mix(k,rim,clamp(1.5*d-(1.-r)*R,0.,1.));o=vec4(k*a,a);}');
PU=prog(CAP+'in vec3 q;in float t;uniform vec3 pal[5];uniform float alt;uniform vec3 altc;flat out vec3 k;void main(){gl_Position=loc(q);k=alt>.5?altc:pal[int(t)];}','flat in vec3 k;out vec4 o;void main(){o=vec4(k,1);}');
PL=prog(CAP+'in vec2 a;in vec3 q,s;uniform float w;void main(){vec4 A=loc(q),B=loc(s);vec2 d=(B.xy-A.xy)*e;float l=length(d);d=l>1e-6?d/l:vec2(1,0);vec4 P=a.x<.5?A:B;P.xy+=(vec2(-d.y,d.x)*a.y+d*(a.x*2.-1.)*.5)*w/e;gl_Position=P;}','uniform vec3 k;uniform float al;out vec4 o;void main(){o=vec4(k*al,al);}');
}catch(_){return null}
function buf(d,t){var b=gl.createBuffer();gl.bindBuffer(t||gl.ARRAY_BUFFER,b);gl.bufferData(t||gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b}
function at(p,n,m,st,of,div){var l=gl.getAttribLocation(p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,m,gl.FLOAT,false,st,of);if(div)gl.vertexAttribDivisor(l,div)}
var vm=gl.createVertexArray();gl.bindVertexArray(vm);buf(new Float32Array([-1,-1,3,-1,-1,3]));at(PM,'a',2,0,0);
// uscatul: triunghiuri împărțite cât să urmeze rotunjimea
function plasa(fin){var vs=[],ix=[],sg=[],zone={},nr=0;
  L.forEach(function(l){var i0=ix.length,s0=sg.length/3,rs=(fin?l.hi:l.lo).map(function(k){return{k:k,ll:Array.from(k.ll),g:[]}});
    rs.forEach(function(r,i){rs.forEach(function(o,j){if(i!==j&&!r.in&&!o.in&&o.k.g[0]<=r.k.g[0]&&o.k.g[2]>=r.k.g[2]&&o.k.g[1]<=r.k.g[1]&&o.k.g[3]>=r.k.g[3]&&inauntru(o.k,r.ll[0],r.ll[1])){r.in=o;o.g.push(r)}});
      if(l.c!=='AQ')for(var a=0,p=r.k.p,q;a<r.k.n-1;a++){q=3*a;sg.push(p[q],p[q+1],p[q+2],p[q+3],p[q+4],p[q+5])}});
    rs.forEach(function(r){if(r.in)return;var c=r.ll,h=[],n=c.length;if(Math.abs(c[n-2]-c[0])>300)c.push(c[n-2],-90,c[0],-90);c=c.slice();r.g.forEach(function(x){h.push(c.length/2);c=c.concat(x.ll)});
      var tr=earcut(c,h),baza=nr,mij={},add=function(x,y){var f=y*G,o=x*G;vs.push(Math.cos(f)*Math.cos(o),Math.cos(f)*Math.sin(o),Math.sin(f),l.c==='AQ'?4:l.t);return nr++},i;
      for(i=0;i<c.length;i+=2)add(c[i],c[i+1]);
      var lung=function(a,b){return Math.hypot(c[2*a]-c[2*b],c[2*a+1]-c[2*b+1])},m=function(a,b){var k=a<b?a+'_'+b:b+'_'+a;if(mij[k]==null){var x=(c[2*a]+c[2*b])/2,y=(c[2*a+1]+c[2*b+1])/2;c.push(x,y);mij[k]=add(x,y)-baza}return mij[k]};
      var st=[];for(i=0;i<tr.length;i+=3)st.push([tr[i],tr[i+1],tr[i+2]]);
      while(st.length){var t=st.pop(),A=t[0],B=t[1],C=t[2],ab=lung(A,B),bc=lung(B,C),ca=lung(C,A),mx=Math.max(ab,bc,ca);if(mx<6){ix.push(A+baza,B+baza,C+baza);continue}
        if(mx===bc){t=A;A=B;B=C;C=t}else if(mx===ca){t=A;A=C;C=B;B=t}var M=m(A,B);st.push([A,M,C],[M,B,C])}});
    zone[l.c]=[i0,ix.length-i0,s0/2,sg.length/6-s0/2]});
  var o={z:zone,n:ix.length,s:sg.length/6},f;o.vu=gl.createVertexArray();gl.bindVertexArray(o.vu);buf(new Float32Array(vs));at(PU,'q',3,16,0);at(PU,'t',1,16,12);buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);
  f=buf(new Float32Array(sg));var col=buf(new Float32Array([0,-1,0,1,1,-1,1,1]));
  o.leg=function(de){gl.bindBuffer(gl.ARRAY_BUFFER,f);at(PL,'q',3,24,de*24,1);at(PL,'s',3,24,de*24+12,1)};o.vl=gl.createVertexArray();gl.bindVertexArray(o.vl);gl.bindBuffer(gl.ARRAY_BUFFER,col);at(PL,'a',2,0,0);o.leg(0);return o}
var N=[plasa(false),null];(window.requestIdleCallback||function(f){setTimeout(f,300)})(function(){N[1]=plasa(true);if(cere3)cere3()});var cere3=null;
function rgb(h){h=h.replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return[0,2,4].map(function(i){return parseInt(h.substr(i,2),16)/255})}
gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
return{merge:function(){return!pierdut},gata:function(f){cere3=f},
 deseneaza:function(W,H,D,ox,oy,R,b,C,sel,fin){var w=cv.width,h=cv.height,m=N[fin&&N[1]?1:0],B=new Float32Array(b);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  var comun=function(p){gl.useProgram(p.p);gl.uniformMatrix3fv(p.u.b,false,B);gl.uniform2f(p.u.c,ox*D,h-oy*D);gl.uniform1f(p.u.R,R*D);if(p.u.e)gl.uniform2f(p.u.e,w,h)};
  comun(PM);gl.uniform1f(PM.u.d,D);gl.uniform3fv(PM.u.m1,rgb(C.mare));gl.uniform3fv(PM.u.m2,rgb(C.mare2));gl.uniform3fv(PM.u.rim,rgb(C.rim));gl.uniform3fv(PM.u.li,rgb(C.lin));gl.bindVertexArray(vm);gl.drawArrays(gl.TRIANGLES,0,3);
  comun(PU);gl.uniform1f(PU.u.alt,0);gl.uniform3fv(PU.u.pal,[C.t0,C.t1,C.t2,C.t3,C.gheata].reduce(function(a,c){return a.concat(rgb(c))},[]));gl.bindVertexArray(m.vu);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);
  comun(PL);gl.uniform1f(PL.u.w,.9*D);gl.uniform1f(PL.u.al,.85);gl.uniform3fv(PL.u.k,rgb(C.lin));gl.bindVertexArray(m.vl);m.leg(0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m.s);
  sel.forEach(function(s){var z=m.z[s[0]];if(!z||!z[1])return;comun(PU);gl.uniform1f(PU.u.alt,1);gl.uniform3fv(PU.u.altc,rgb(s[1]));gl.bindVertexArray(m.vu);gl.drawElements(gl.TRIANGLES,z[1],gl.UNSIGNED_INT,z[0]*4);
   comun(PL);gl.uniform1f(PL.u.w,(s[3]||2.4)*D);gl.uniform1f(PL.u.al,1);gl.uniform3fv(PL.u.k,rgb(s[2]||C.scris));gl.bindVertexArray(m.vl);m.leg(z[2]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,z[3])});gl.bindVertexArray(null)}}
};
