(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,88912,e=>{"use strict";var t=e.i(43476),a=e.i(22016),r=e.i(71645);let o=Math.PI/2,n=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,i=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 uSize;
uniform float uRatio;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uRadius;
uniform vec3 uParam;
uniform float uPerimeter;
uniform vec4 uCells;
uniform vec2 uSoft;
uniform float uTime;
uniform float uPower;
uniform float uReveal;
uniform vec3 uHover;
uniform float uHoverRadius;
uniform vec4 uPulses[3];
uniform vec3 uCore;
uniform vec3 uGlowColor;
uniform float uIntensity;
uniform float uGlow;
uniform float uThickness;
uniform float uStrands;
uniform float uChaos;
uniform float uSpread;
uniform float uFlicker;
uniform float uInk;
uniform vec4 uArcEnds[4];
uniform vec4 uArcShape[4];

out vec4 fragColor;

uint scramble(uint x) {
  x ^= x >> 16u;
  x *= 0x7feb352du;
  x ^= x >> 15u;
  x *= 0x846ca68bu;
  x ^= x >> 16u;
  return x;
}

vec2 slant(uint x, uint y, uint seed) {
  uint h = scramble(x * 0x8da6b343u + y * 0xd8163841u + seed * 0xcb1ab31fu);
  return vec2(uvec2(h, h >> 8u) & 255u) / 127.5 - 1.0;
}

vec2 ring(vec2 p, float period, uint seed) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float du = 30.0 * f.x * f.x * (f.x * (f.x - 2.0) + 1.0);
  uint x0 = uint(mod(i.x, period));
  uint x1 = uint(mod(i.x + 1.0, period));
  uint y0 = uint(i.y + 65536.0);
  vec2 ga = slant(x0, y0, seed);
  vec2 gb = slant(x1, y0, seed);
  vec2 gc = slant(x0, y0 + 1u, seed);
  vec2 gd = slant(x1, y0 + 1u, seed);
  float va = dot(ga, f);
  float vb = dot(gb, f - vec2(1.0, 0.0));
  float vc = dot(gc, f - vec2(0.0, 1.0));
  float vd = dot(gd, f - vec2(1.0, 1.0));
  float k = va - vb - vc + vd;
  float value = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
  float gx = ga.x + u.x * (gb.x - ga.x) + u.y * (gc.x - ga.x) + u.x * u.y * (ga.x - gb.x - gc.x + gd.x);
  return vec2(value, gx + du * (vb - va + u.y * k));
}

float wobble(float x, uint seed) {
  return ring(vec2(x, 0.5), 1048576.0, seed).x;
}

vec2 frameAt(vec2 p) {
  vec2 inner = max(uHalf - uRadius, 0.0);
  vec2 q = abs(p) - inner;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float quarter = uPerimeter * 0.25;
  vec2 v = abs(p) - uParam.xy;
  float t;
  if (v.x > 0.0 && v.y > 0.0) t = uParam.x + uParam.z * atan(v.x, v.y);
  else if (v.x > v.y) t = uParam.x + 1.5707963 * uParam.z + uParam.y - abs(p.y);
  else t = abs(p.x);
  t = clamp(t, 0.0, quarter);
  float s = p.x >= 0.0 ? (p.y < 0.0 ? t : 2.0 * quarter - t) : (p.y < 0.0 ? 4.0 * quarter - t : 2.0 * quarter + t);
  return vec2(s, d);
}

vec2 glowShape(float line, float spread, float w) {
  float x = abs(line);
  float y = abs(spread);
  return vec2(exp(-x * x / (w * w * 0.5)) + exp(-y / (w * 2.2)) * 0.6, exp(-y / (w * 4.5)) * 0.5);
}

void addArc(vec2 p, vec4 ends, vec4 info, float t, inout vec3 light, inout float energy, inout float hot) {
  if (info.y < 0.002) return;
  vec2 ab = ends.zw - ends.xy;
  float len = max(length(ab), 1.0);
  vec2 dir = ab / len;
  vec2 rel = p - ends.xy;
  float along = dot(rel, dir);
  float side = dot(rel, vec2(-dir.y, dir.x));
  float margin = abs(info.x) + (0.6 + uChaos) * (2.0 + len * 0.08) + uThickness * 12.0 + 10.0;
  if (along < -margin || along > len + margin || abs(side) > margin) return;
  float u = clamp(along / len, 0.0, 1.0);
  float taper = sin(3.14159265 * u);
  float settle = smoothstep(0.0, 0.15, u) * smoothstep(1.0, 0.85, u);
  float bendSlope = 3.14159265 / len * cos(3.14159265 * u) * settle;
  float beyond = max(-along, 0.0) + max(along - len, 0.0);
  for (int c = 0; c < 2; c++) {
    uint seed = uint(info.z * 131.0) + uint(c) * 29u + 7u;
    float jag = 0.0;
    float jagSlope = 0.0;
    float wave = max(len * 0.3, 14.0);
    float weight = (0.6 + uChaos) * (1.5 + len * 0.05) * (c == 0 ? 1.0 : 1.5);
    for (int o = 0; o < 3; o++) {
      vec2 n = ring(vec2(along / wave + info.z * 3.0, t * (1.4 + float(o) * 1.1)), 1048576.0, seed + uint(o));
      jag += n.x * weight;
      jagSlope += n.y * weight / wave;
      wave *= 0.42;
      weight *= 0.4;
    }
    float offset = (info.x + jag) * taper;
    float offsetSlope = (info.x + jag) * bendSlope + jagSlope * taper * settle;
    float across = (side - offset) / sqrt(1.0 + offsetSlope * offsetSlope);
    float gap = length(vec2(beyond, across));
    float w = uThickness * (c == 0 ? 0.9 : 0.6);
    vec2 g = glowShape(gap, gap, w);
    float k = info.y * (c == 0 ? 1.0 : 0.45);
    light += (uCore * g.x + uGlowColor * g.y * uGlow) * k;
    energy += (g.x + g.y * uGlow) * k;
    hot += exp(-gap * gap / (w * w * 0.16)) * k * (c == 0 ? 1.0 : 0.0);
  }
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / uRatio, uSize.y - gl_FragCoord.y / uRatio);
  vec2 frame = frameAt(p - uCenter);
  float s = frame.x;
  float d = frame.y;
  float t = uTime;
  vec3 light = vec3(0.0);
  float energy = 0.0;
  float hot = 0.0;

  float along = min(s, uPerimeter - s);
  float front = uReveal * (uPerimeter * 0.5 + 80.0);
  float shown = smoothstep(front, front - 70.0, along) * uPower;
  float flare = uReveal < 1.0 ? exp(-pow((along - front + 30.0) / 26.0, 2.0)) * uPower : 0.0;

  vec2 toHover = p - uHover.xy;
  float heat = uHover.z * exp(-dot(toHover, toHover) / (uHoverRadius * uHoverRadius));
  float surge = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 pulse = uPulses[i];
    if (pulse.z <= 0.0) continue;
    float gap = abs(s - pulse.x);
    gap = min(gap, uPerimeter - gap);
    float wave = (gap - pulse.y * 560.0) / 46.0;
    surge += exp(-wave * wave) * pulse.z * exp(-pulse.y * 1.2);
  }
  heat = min(heat * 0.7 + surge * 0.8 + flare * 0.6, 1.2);
  vec2 inset = min(p, uSize - p);
  float frameFade = smoothstep(0.0, 14.0, min(inset.x, inset.y));

  float edge = abs(d);
  float inward = d < 0.0 ? exp(d / 14.0) : 1.0;
  float bloom = (exp(-edge / 3.0) * 0.1 + exp(-edge / 16.0) * 0.05 * inward) * uGlow * (1.0 + heat * 0.6) * shown;
  light += uGlowColor * bloom;
  energy += bloom;

  float bendAmp = uSpread * 16.0 * (1.0 + heat * 0.35);
  float rippleAmp = uSpread * 6.0 * (1.0 + heat * 0.3);
  float crinkleAmp = uChaos * 4.5 * (1.0 + heat * 0.3);
  float squeeze = min(1.0, 34.0 / max((bendAmp + rippleAmp) * 1.6 + crinkleAmp, 1e-3));
  bendAmp *= squeeze;
  rippleAmp *= squeeze;
  crinkleAmp *= squeeze;
  float reach = (bendAmp * 1.9 + rippleAmp + crinkleAmp * 1.6) * 1.3 + uThickness * 14.0 + 8.0;
  if (edge < reach && shown > 0.0) {
    float fade = smoothstep(reach, reach * 0.55, edge);
    float count = min(uStrands + heat * 1.2, 6.0);
    float slopeScale = 1.0 / uPerimeter;
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      if (fi >= ceil(count)) break;
      float present = clamp(count - fi, 0.0, 1.0);
      uint seed = uint(i) * 7u + 3u;
      float lead = i == 0 ? 1.0 : 0.0;
      float range = mix(1.35 + fi * 0.18, 0.7, lead);
      float x = s * slopeScale;
      vec2 a = ring(vec2(x * uCells.x, t * 0.7 + fi * 3.1), uCells.x, seed);
      vec2 b = ring(vec2(x * uCells.y, t * 1.9 + fi * 1.7), uCells.y, seed + 1u);
      vec2 c = ring(vec2(x * uCells.z, t * 4.6 + fi * 0.9), uCells.z, seed + 2u);
      vec2 e = ring(vec2(x * uCells.w, t * 6.8), uCells.w, seed + 3u);
      float offset = (a.x * bendAmp + b.x * rippleAmp) * range + (c.x + e.x * 0.35) * crinkleAmp;
      float slope =
        ((a.y * uCells.x * bendAmp + b.y * uCells.y * rippleAmp) * range +
          (c.y * uCells.z + e.y * 0.35 * uCells.w) * crinkleAmp) *
        slopeScale;
      float drift = lead > 0.5 ? 0.0 : wobble(fi * 7.3, seed + 9u) * 2.5 * uSpread;
      offset += drift;
      float across = (d - offset) / sqrt(1.0 + slope * slope);
      float spread = d - a.x * bendAmp * range - drift;
      float swell = 0.5 + 0.5 * ring(vec2(x * uSoft.y, t * 2.0 + fi * 5.1), uSoft.y, seed + 8u).x;
      float w = uThickness * mix(0.55, 1.0, lead) * (0.5 + swell);
      float vis = mix(0.3 + 0.45 * smoothstep(-0.25, 0.2, ring(vec2(x * uSoft.x, t * 0.5 + fi * 3.7), uSoft.x, seed + 5u).x), 1.0, lead);
      float spark = 1.0 - uFlicker * 0.3 * (0.5 + 0.5 * wobble(t * 13.0 + fi * 2.3, seed + 6u));
      float weight = max(vis, heat * 0.6) * spark * fade * present * (0.7 + 0.6 * swell);
      vec2 g = glowShape(across, spread, w) * weight;
      g.y *= inward;
      float haze = uGlow * (1.0 + heat * 0.5) * (1.0 - uInk * 0.7);
      light += uCore * g.x + uGlowColor * g.y * haze;
      energy += g.x + g.y * haze;
      hot += exp(-across * across / (w * w * 0.16)) * lead * weight;
    }
    light *= shown;
    energy *= shown;
    hot *= shown;
  }

  for (int i = 0; i < 4; i++) addArc(p, uArcEnds[i], uArcShape[i], t, light, energy, hot);

  float breath = 1.0 + uFlicker * 0.5 * wobble(t * 4.6 + 7.0, 3u);
  float gain = uIntensity * breath * (1.0 + heat * 0.25) * 1.4;
  light *= frameFade;
  energy *= frameFade;
  hot *= frameFade;
  float alpha = 1.0 - exp(-energy * gain);
  vec3 color = mix(1.0 - exp(-light * gain), alpha * light / max(energy, 1e-4), uInk);
  color = mix(color, vec3(alpha), clamp(hot, 0.0, 1.0) * uInk * 0.85);
  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  alpha = clamp(alpha + grain, 0.0, 1.0);
  fragColor = vec4(clamp(color + grain, 0.0, alpha), alpha);
}`,l=(e,t,a)=>Math.min(a,Math.max(t,e)),s=e=>{let t=String(e||"").trim(),a=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(a){let e=3===a[1].length?a[1].replace(/./g,e=>e+e):a[1];return[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)}let r=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t);if(r)return[r[1],r[2],r[3]].map(e=>l(parseFloat(e)/255,0,1));if("u">typeof document){let e=document.createElement("canvas").getContext("2d");if(e){e.fillStyle="#000000",e.fillStyle=t;let a=String(e.fillStyle);if("#000000"!==a||/^(#0{3}|#0{6}|black)$/i.test(t))return s(a)}}return[.49,.98,1]},f=(e,t,a)=>{let r=e.createShader(t);return r?(e.shaderSource(r,a),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS))?r:(console.error(e.getShaderInfoLog(r)),e.deleteShader(r),null):null},u=(e,t,a,r,o)=>{let n=Math.abs(e)-(a-o),i=Math.abs(t)-(r-o);return Math.hypot(Math.max(n,0),Math.max(i,0))+Math.min(Math.max(n,i),0)-o},c=(e,t,a,r)=>{let n=Math.max(1,e/2+r),i=Math.max(1,t/2+r),s=l(a+r,0,Math.min(n,i)),f=Math.min(s+48,Math.min(n,i)),u=n-f,c=i-f,h=u+c+o*f;return{hx:n,hy:i,r:s,vr:f,ax:u,ay:c,quarter:h,perimeter:4*h}},h=(e,t)=>{let a,r,{hx:n,hy:i,r:l,vr:s,ax:f,ay:c,quarter:h,perimeter:d}=e,m=(t%d+d)%d,p=Math.min(3,Math.floor(m/h)),g=m-p*h,v=p%2?h-g:g;if(v<=f)a=v,r=-i;else if(v<=f+o*s){let e=s>0?(v-f)/s:0,t=Math.sin(e),o=-Math.cos(e),h=0,d=s+l+2;for(let e=0;e<18;e++){let e=(h+d)/2;0>u(f+t*e,-c+o*e,n,i,l)?h=e:d=e}a=f+t*h,r=-c+o*h}else a=n,r=-c+(v-f-o*s);let x=a*(p>=2?-1:1),w=r*(1===p||2===p?-1:1),y=u(x+.5,w,n,i,l)-u(x-.5,w,n,i,l),b=u(x,w+.5,n,i,l)-u(x,w-.5,n,i,l),M=Math.hypot(y,b)||1;return{x:x,y:w,nx:y/M,ny:b/M}},d=(e,t,a)=>{let r,{ax:n,ay:i,vr:s,quarter:f}=e,u=Math.abs(t)-n,c=Math.abs(a)-i;return(r=l(r=u>0&&c>0?n+s*Math.atan2(u,c):u>c?n+o*s+i-Math.abs(a):Math.abs(t),0,f),t>=0)?a<0?r:2*f-r:a<0?4*f-r:2*f+r},m=({children:e,color:a="#7df9ff",glowColor:o,speed:u=1,chaos:m=.5,spread:p=.6,thickness:g=1.5,strands:v=3,glow:x=.6,intensity:w=.8,arcs:y=1,flicker:b=.5,borderRadius:M=24,offset:k=0,active:S=!0,intro:A=!0,interactive:P=!0,cursorRadius:R=90,theme:C="dark",className:_="",style:E})=>{let F=(0,r.useRef)(null),I=(0,r.useRef)(null),j=(0,r.useRef)(null),[T,L]=(0,r.useState)(0),z=s(a),N={core:z.map(e=>e+(1-e)*.55),glowColor:o?s(o):z,speed:Math.max(0,u),chaos:l(m,0,2),spread:l(p,0,2),thickness:Math.max(.25,g),strands:l(Math.round(v),1,6),glow:l(x,0,3),intensity:Math.max(0,w),arcs:Math.max(0,y),flicker:l(b,0,1),borderRadius:Math.max(0,M),offset:k,active:S,intro:A,interactive:P,cursorRadius:Math.max(1,R),light:"light"===C},q=(0,r.useRef)(N);return q.current=N,(0,r.useEffect)(()=>{j.current?.()}),(0,r.useEffect)(()=>{let e=F.current,t=I.current;if(!e||!t)return;let a=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"default"}),r=a?(e=>{let t=f(e,e.VERTEX_SHADER,n),a=f(e,e.FRAGMENT_SHADER,i),r=t&&a?e.createProgram():null;if(!t||!a||!r)return t&&e.deleteShader(t),a&&e.deleteShader(a),null;if(e.attachShader(r,t),e.attachShader(r,a),e.linkProgram(r),e.deleteShader(t),e.deleteShader(a),!e.getProgramParameter(r,e.LINK_STATUS))return console.error(e.getProgramInfoLog(r)),e.deleteProgram(r),null;let o={},l=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let t=0;t<l;t++){let a=e.getActiveUniform(r,t);a&&(o[a.name.replace(/\[0\]$/,"")]=e.getUniformLocation(r,a.name))}return{program:r,uniforms:o}})(a):null;if(!a||!r)return;let o=window.matchMedia("(prefers-reduced-motion: reduce)").matches,s=a.createVertexArray(),u=new Float32Array(16),m=new Float32Array(16),p=new Float32Array(12),g={width:1,height:1,ratio:1},v={x:0,y:0,over:!1,near:!1},x={x:0,y:0,vx:0,vy:0,power:0},w=[],y=[],b=q.current,M=b.active&&!(b.intro&&!o&&0===T)?1:0,k=M,S=b.active,A=+!!b.light,P=c(1,1,0,0),R=100*Math.random(),C=0,_=0,E=!0,z="hidden"!==document.visibilityState,N=!1,O=!1,B=()=>{O=!0,D()},G=(e,t)=>{let a=Math.min(.3*P.perimeter,60+90*Math.random()),r=(t??Math.random()*P.perimeter)-a*(.2+.6*Math.random()),o=r+a,n=h(P,r),i=h(P,o),l=h(P,(r+o)/2),s=i.x-n.x,f=i.y-n.y,u=Math.hypot(s,f)||1,c=-f/u*l.nx+s/u*l.ny,d=Math.min(34,u*(.14+.16*Math.random())+5);return{ax:n.x,ay:n.y,bx:i.x,by:i.y,bow:c>=0?d:-d,seed:1+60*Math.random(),born:e,life:.35+.45*Math.random()}},H=n=>{var i;let f,h,b;if(C=0,O){let a,r,o,n,i,l,s,f;O=!1,a=q.current,r=Math.max(1,e.offsetWidth),o=Math.max(1,e.offsetHeight),n=r+128,i=o+128,l=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3e6/(n*i))),s=Math.max(1,Math.round(n*l)),f=Math.max(1,Math.round(i*l)),(t.width!==s||t.height!==f)&&(t.width=s,t.height=f),t.style.width=`${n}px`,t.style.height=`${i}px`,Object.assign(g,{width:r,height:o,ratio:s/n}),P=c(r,o,a.borderRadius,a.offset)}if(N)return;let F=q.current,I=l((n-_)/1e3||0,0,.05);_=Math.max(_,n);let j=o?.2:1;R+=I*F.speed*j,F.active&&!S&&(k=0),S=F.active,M+=(!!F.active-M)*(1-Math.exp(-I/(F.active?.28:.4))),F.active&&(k=o?1:Math.min(1,k+I/.9)),A+=(!!F.light-A)*(1-Math.exp(-I/.25));let T=F.interactive&&v.near&&F.active;T&&x.power<.01&&(x.x=v.x,x.y=v.y,x.vx=0,x.vy=0),x.vx+=((v.x-x.x)*120-19*x.vx)*I,x.vy+=((v.y-x.y)*120-19*x.vy)*I,x.x+=x.vx*I,x.y+=x.vy*I,x.power+=(!!T-x.power)*(1-Math.exp(-I/(T?.3:.55)));for(let e=w.length-1;e>=0;e--)R-w[e].born>w[e].life&&w.splice(e,1);if(!o&&F.active&&k>=1&&F.arcs>0&&w.length<4){let e=I*F.speed*F.arcs;Math.random()<5*e*x.power?w.push(G(R,d(P,x.x-g.width/2,x.y-g.height/2))):Math.random()<e*(.6+P.perimeter/2400)&&w.push(G(R,null))}let L=M*M*(3-2*M);for(let e=0;e<4;e++){let t=4*e,a=w[e];if(!a){m[t+1]=0;continue}let r=l((R-a.born)/a.life,0,1);u[t]=a.ax+g.width/2+64,u[t+1]=a.ay+g.height/2+64,u[t+2]=a.bx+g.width/2+64,u[t+3]=a.by+g.height/2+64,m[t]=a.bow,m[t+1]=Math.sin(Math.PI*r)*L,m[t+2]=a.seed}for(let e=y.length-1;e>=0;e--)n-y[e].born>2200&&y.splice(e,1);for(let e=0;e<3;e++){let t=4*e,a=y[e];if(!a){p[t+2]=0;continue}p[t]=a.s,p[t+1]=(n-a.born)/1e3,p[t+2]=1}i=x.power*!!F.interactive,f=r.uniforms,h=g.width+128,b=g.height+128,a.viewport(0,0,t.width,t.height),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),(!(M<=.001)||w.length)&&(a.useProgram(r.program),a.uniform2f(f.uSize,h,b),a.uniform1f(f.uRatio,g.ratio),a.uniform2f(f.uCenter,h/2,b/2),a.uniform2f(f.uHalf,P.hx,P.hy),a.uniform1f(f.uRadius,P.r),a.uniform3f(f.uParam,P.ax,P.ay,P.vr),a.uniform1f(f.uPerimeter,P.perimeter),a.uniform4f(f.uCells,Math.max(1,Math.round(P.perimeter/75)),Math.max(2,Math.round(P.perimeter/25)),Math.max(3,Math.round(P.perimeter/9)),Math.max(4,Math.round(P.perimeter/4))),a.uniform2f(f.uSoft,Math.max(1,Math.round(P.perimeter/150)),Math.max(1,Math.round(P.perimeter/50))),a.uniform1f(f.uTime,R),a.uniform1f(f.uPower,M*M*(3-2*M)),a.uniform1f(f.uReveal,k),a.uniform3f(f.uHover,x.x+64,x.y+64,i),a.uniform1f(f.uHoverRadius,F.cursorRadius),a.uniform4fv(f.uPulses,p),a.uniform3fv(f.uCore,F.core),a.uniform3fv(f.uGlowColor,F.glowColor),a.uniform1f(f.uIntensity,F.intensity),a.uniform1f(f.uGlow,F.glow),a.uniform1f(f.uThickness,F.thickness),a.uniform1f(f.uStrands,F.strands),a.uniform1f(f.uChaos,F.chaos),a.uniform1f(f.uSpread,F.spread),a.uniform1f(f.uFlicker,o?0:F.flicker),a.uniform1f(f.uInk,A),a.uniform4fv(f.uArcEnds,u),a.uniform4fv(f.uArcShape,m),a.bindVertexArray(s),a.drawArrays(a.TRIANGLES,0,3)),(M>.002||F.active||w.length>0)&&E&&z&&(C=requestAnimationFrame(H))},D=()=>{!C&&!N&&E&&z&&(_=performance.now(),C=requestAnimationFrame(H))};j.current=()=>{B(),D()};let U=t=>{let a=e.getBoundingClientRect();v.x=t.clientX-a.left,v.y=t.clientY-a.top,v.over=v.x>=0&&v.y>=0&&v.x<=a.width&&v.y<=a.height,v.near=v.x>=-32&&v.y>=-32&&v.x<=a.width+32&&v.y<=a.height+32},W=e=>{U(e),v.near&&D()},$=e=>{U(e);let t=q.current;if(!v.over||!t.interactive||!t.active||o)return;let a=d(P,v.x-g.width/2,v.y-g.height/2);y.push({s:a,born:performance.now()}),y.length>3&&y.shift(),w.length<4&&w.push(G(R,a)),D()},V=()=>{v.over=!1,v.near=!1};window.addEventListener("pointermove",W,{passive:!0}),window.addEventListener("pointerdown",$,{passive:!0}),document.documentElement.addEventListener("pointerleave",V);let X=e=>{e.preventDefault(),N=!0,cancelAnimationFrame(C),C=0},Y=()=>L(e=>e+1);t.addEventListener("webglcontextlost",X),t.addEventListener("webglcontextrestored",Y);let K=new ResizeObserver(()=>{B(),D()});K.observe(e);let Z=new IntersectionObserver(e=>{E=e.some(e=>e.isIntersecting),D()});Z.observe(e);let J=()=>{z="hidden"!==document.visibilityState,D()};return document.addEventListener("visibilitychange",J),B(),D(),()=>{cancelAnimationFrame(C),j.current=null,K.disconnect(),Z.disconnect(),window.removeEventListener("pointermove",W),window.removeEventListener("pointerdown",$),document.documentElement.removeEventListener("pointerleave",V),document.removeEventListener("visibilitychange",J),t.removeEventListener("webglcontextlost",X),t.removeEventListener("webglcontextrestored",Y),a.isContextLost()||(a.deleteVertexArray(s),a.deleteProgram(r.program))}},[T]),(0,t.jsxs)("div",{ref:F,className:`electric-border${_?` ${_}`:""}`,style:{borderRadius:M,...E},children:[e,(0,t.jsx)("canvas",{ref:I,className:"electric-border__canvas",style:{top:-64,left:-64},"aria-hidden":"true"})]})},p=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`,g=`#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uPhase;
uniform vec3 uColor;
uniform float uIntensity;
uniform float uSize;
uniform float uThickness;
uniform float uGlow;
uniform float uFlicker;
uniform float uBranches;
uniform float uXOffset;
uniform float uAngle;
uniform float uSpread;
uniform int uBolts;
uniform vec4 uPointer;
uniform vec4 uStrikes[4];
uniform vec4 uStrikeInfo[4];
uniform float uFlash;
uniform float uIntro;
uniform float uLight;
uniform float uFade;
uniform float uOpacity;

out vec4 outColor;

const float TAU = 6.28318530718;
const float PERIOD = 8.0;
const float WARP = 2.1;

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float gnoise(vec2 p, float period) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(mod(i, period)), f);
  float b = dot(hash22(mod(i + vec2(1.0, 0.0), period)), f - vec2(1.0, 0.0));
  float c = dot(hash22(mod(i + vec2(0.0, 1.0), period)), f - vec2(0.0, 1.0));
  float d = dot(hash22(mod(i + vec2(1.0, 1.0), period)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p, int octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  float period = PERIOD;
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    value += amplitude * gnoise(p, period);
    p = p * 2.0 + vec2(17.0, 31.0);
    period *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

float warpField(vec2 q, float base, float reach, int octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  float period = PERIOD;
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    float weight = 1.0;
    if (i >= 3) {
      float estimate = abs(base + value * WARP);
      weight = 1.0 - smoothstep(reach * 0.6, reach, estimate);
      if (weight <= 0.0) break;
      reach *= 0.62;
    }
    value += amplitude * gnoise(q, period) * weight;
    q = q * 2.0 + vec2(17.0, 31.0);
    period *= 2.0;
    amplitude *= 0.5;
  }
  return value * WARP;
}

float flicker(float seed) {
  float steady = 0.82 + 0.18 * sin(TAU * (uPhase * 13.0 + seed)) * sin(TAU * (uPhase * 7.0 + seed * 1.7));
  float burst = 0.0;
  for (int j = 0; j < 3; j++) {
    float at = hash11(seed * 17.0 + float(j) * 5.3);
    float since = fract(uPhase - at) * 10.0;
    burst += exp(-since * 7.0) * (0.75 + 0.45 * sin(since * 70.0));
  }
  return mix(1.0, steady + burst * 0.9, uFlicker);
}

float glow(float d, float width) {
  float reach = d / (width * 3.5);
  return width / (d + width * 0.08) / (1.0 + reach * reach);
}

vec2 gDrift;
float gWidth;
float gCore;
float gPixel;

vec3 bolt(
  vec2 p,
  vec2 offset,
  float seed,
  float pinned,
  float front,
  float strength,
  float branches,
  float blink,
  float branchGain,
  vec2 range,
  float heat,
  int octaves
) {
  vec2 q = p * uSize + gDrift + offset;
  float pin = pinned > 0.5 ? fbm(gDrift + offset, octaves) * WARP : 0.0;
  float warp = warpField(q, p.x - pin, 1.3 * max(1.0, uGlow), octaves) - pin;
  float crackle = heat > 0.001 ? heat * 0.012 * gnoise(q * 9.0 + vec2(41.0, 7.0), PERIOD * 9.0) : 0.0;
  float x = p.x + warp + crackle;
  float d = length(vec2(x, max(front - p.y, 0.0)));
  float energy = glow(d, gWidth * (1.0 + heat * 0.6)) * strength;
  float core = (1.0 - smoothstep(gCore - gPixel, gCore + gPixel, d)) * min(strength, 1.6);
  float line = glow(d, gWidth * 0.55) * strength;

  for (int k = 0; k < 6; k++) {
    float order = float(k) + 0.5;
    if (order > branches + heat * 2.0) break;
    float h = seed * 31.0 + float(k) * 13.7;
    float start = mix(range.x, range.y, hash11(h));
    float span = mix(0.22, 0.7, hash11(h + 3.0));
    if (pinned > 0.5) span = min(span, max(start - 0.04, 0.06));
    float along = (start - p.y) / span;
    if (along <= 0.0 || along >= 1.0) continue;
    float side = hash11(h + 1.0) > 0.5 ? 1.0 : -1.0;
    float slope = mix(0.35, 1.15, hash11(h + 2.0));
    float offset = x - side * slope * (start - p.y);
    if (abs(offset) - 0.12 * along > gWidth * 13.0) continue;
    float gain = branchGain;
    if (blink > 0.5) {
      float window = fract(uPhase * 3.0 + hash11(h + 4.0));
      float shown = smoothstep(0.0, 0.03, window) * (1.0 - smoothstep(0.3, 0.42, window));
      gain *= max(shown, heat * 0.8);
      if (gain <= 0.001) continue;
      gain *= flicker(seed + order);
    }
    if (gain <= 0.001) continue;
    vec2 jq = q * 3.0 + vec2(order * 11.0, order * 5.0);
    float jag = (gnoise(jq, PERIOD * 3.0) * 0.12 + gnoise(jq * 3.0 + vec2(5.0, 9.0), PERIOD * 9.0) * 0.035) * along;
    float bd = abs(offset - jag);
    float taper = pow(1.0 - along, 1.6) * smoothstep(0.0, 0.2, along) * smoothstep(front, front + 0.08, p.y);
    energy += glow(bd, gWidth * 0.4) * taper * gain;
    line += glow(bd, gWidth * 0.2) * taper * gain;
    core += (1.0 - smoothstep(gCore * 0.6 - gPixel, gCore * 0.6 + gPixel, bd)) * taper * min(gain, 1.0) * 0.8;
  }
  return vec3(energy, core, line);
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uResolution) / uResolution.y;
  gPixel = 2.0 / uResolution.y;
  gDrift = vec2(PERIOD) * uPhase;
  gWidth = 0.07 * uGlow;
  gCore = 0.0032 * uThickness;
  float ca = cos(uAngle);
  float sa = sin(uAngle);
  mat2 turn = mat2(ca, -sa, sa, ca);
  vec2 local = turn * uv;
  vec2 pointer = turn * uPointer.xy;
  vec2 toPointer = uv - uPointer.xy;
  float heat = uPointer.z * exp(-dot(toPointer, toPointer) / 0.09);
  int octaves = uResolution.y > 1400.0 ? 8 : 7;

  float energy = 0.0;
  float core = 0.0;
  float line = 0.0;

  for (int b = 0; b < 4; b++) {
    if (b >= uBolts) break;
    float seed = float(b) * 7.13 + 0.37;
    float lane = uXOffset + (float(b) - 0.5 * float(uBolts - 1)) * uSpread;
    vec2 p = local - vec2(lane, 0.0);
    float near = exp(-pow(pointer.x - lane, 2.0) / 0.5);
    float lean = uPointer.z * uPointer.w * near * exp(-pow(p.y - pointer.y, 2.0) / 0.14);
    p.x -= lean * clamp(pointer.x - lane, -0.45, 0.45) * 0.55;
    float reveal = uIntro >= 1.0 ? 1.0 : smoothstep(0.0, 0.08, uv.y - (1.1 - 2.4 * uIntro));
    float strength = flicker(seed) * reveal * (1.0 + heat * 1.4) * (1.0 + uFlash);
    vec3 hit = bolt(
      p,
      vec2(float(b) * 3.0, float(b) * 5.0),
      seed,
      0.0,
      -1000.0,
      strength,
      uBranches * 6.0,
      1.0,
      reveal,
      vec2(-0.75, 0.9),
      heat,
      octaves
    );
    energy += hit.x;
    core += hit.y;
    line += hit.z;
  }

  for (int j = 0; j < 4; j++) {
    vec4 strike = uStrikes[j];
    if (strike.w <= 0.001) continue;
    vec4 info = uStrikeInfo[j];
    vec2 p = local - turn * strike.xy;
    if (p.y < strike.z - 1.6) continue;
    vec3 hit = bolt(
      p,
      vec2(info.x * 0.731, info.x * 1.377),
      info.x,
      1.0,
      strike.z,
      strike.w,
      uBranches * 6.0,
      0.0,
      strike.w,
      vec2(0.12, info.y),
      heat,
      octaves
    );
    energy += hit.x + info.z * strike.w * glow(length(p), gWidth * 0.5) * 0.12;
    core += hit.y;
    line += hit.z;
  }

  float e = energy * uIntensity * 0.6;
  float hot = clamp(core + smoothstep(6.0, 20.0, e) * 0.55, 0.0, 1.0);
  vec2 edge = min(gl_FragCoord.xy, uResolution - gl_FragCoord.xy) / (uResolution.y * max(uFade, 0.0001) * 0.5);
  float fade = uFade > 0.0 ? smoothstep(0.0, 1.0, edge.x) * smoothstep(0.0, 1.0, edge.y) : 1.0;

  vec3 rgb;
  float alpha;
  if (uLight > 0.5) {
    float stroke = smoothstep(1.0, 3.6, line * uIntensity);
    float halo = 1.0 - exp(-e * 0.35);
    vec3 ink = uColor * 0.82;
    alpha = clamp(stroke + halo * 0.15, 0.0, 1.0);
    rgb = mix(ink, vec3(1.0), hot * 0.85) * alpha;
  } else {
    vec3 lit = 1.0 - exp(-uColor * e * 0.9);
    rgb = mix(lit, vec3(1.0), hot);
    alpha = clamp(max(rgb.r, max(rgb.g, rgb.b)), 0.0, 1.0);
  }
  float keep = fade * uOpacity;
  outColor = vec4(rgb * keep, alpha * keep);
}
`,v=e=>{let t=Math.min(1,Math.max(0,e));return t*t*t*(t*(6*t-15)+10)},x=(e,t,a)=>{let r=e.createShader(t);return e.shaderSource(r,a),e.compileShader(r),r},w=["uResolution","uPhase","uColor","uIntensity","uSize","uThickness","uGlow","uFlicker","uBranches","uXOffset","uAngle","uSpread","uBolts","uPointer","uStrikes","uStrikeInfo","uFlash","uIntro","uLight","uFade","uOpacity"],y=({color:e="#4d6bff",bolts:a=1,spread:o=.6,branches:n=.5,xOffset:i=0,angle:l=0,size:s=1,thickness:f=1,glow:u=1,intensity:c=1,speed:h=1,flicker:d=.6,mouseInteraction:m=!0,mouseStrength:y=1,clickStrike:b=!0,intro:M=!0,fade:k=0,opacity:S=1,lightMode:A=!1,paused:P=!1,dpr:R,className:C="",style:_})=>{let E=(0,r.useRef)(null),F=(0,r.useRef)(null),I={color:e,bolts:a,spread:o,branches:n,xOffset:i,angle:l,size:s,thickness:f,glow:u,intensity:c,speed:h,flicker:d,mouseInteraction:m,mouseStrength:y,clickStrike:b,intro:M,fade:k,opacity:S,lightMode:A,paused:P,dpr:R},j=(0,r.useRef)(I);return j.current=I,(0,r.useEffect)(()=>{let e=E.current;if(!e)return;let t=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!t)return;let a=t.createProgram();if(t.attachShader(a,x(t,t.VERTEX_SHADER,p)),t.attachShader(a,x(t,t.FRAGMENT_SHADER,g)),t.linkProgram(a),!t.getProgramParameter(a,t.LINK_STATUS))return;let r=Object.fromEntries(w.map(e=>[e,t.getUniformLocation(a,e)])),o=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,o),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);let n=t.getAttribLocation(a,"aPosition"),i=window.matchMedia("(prefers-reduced-motion: reduce)").matches,l={width:1,height:1,left:0,top:0},s={x:0,y:0,vx:0,vy:0,tx:0,ty:0,presence:0,inside:!1},f=Array.from({length:4},()=>({x:0,y:0,born:-1,seed:0,reach:2})),u=new Float32Array(16),c=new Float32Array(16),h=0,d=.21,m=j.current.intro&&!i?-1:null,y=!0,b=0,M=0,k=!1,S=()=>{let t=e.getBoundingClientRect(),a=Math.min(j.current.dpr??window.devicePixelRatio??1,2);l.width=Math.max(1,t.width),l.height=Math.max(1,t.height),l.left=t.left,l.top=t.top;let r=Math.max(1,Math.round(l.width*a)),o=Math.max(1,Math.round(l.height*a));(e.width!==r||e.height!==o)&&(e.width=r,e.height=o)},A=(e,t)=>[(2*e-l.width)/l.height,(l.height-2*t)/l.height],P=l=>{let h=j.current,p=(e=>{let t=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(e).trim());if(!t)return[.5,.6,1];let a=3===t[1].length?t[1].replace(/./g,e=>e+e):t[1];return[0,2,4].map(e=>parseInt(a.slice(e,e+2),16)/255)})(h.color),g=0;for(let e=0;e<4;e++){let t=f[e],a=t.born<0?-1:(l-t.born)/1e3,r=4*e;if(a<0||a>1.3){u.fill(0,r,r+4),c.fill(0,r,r+4);continue}let o=Math.min(1,a/.11),n=a-.11,i=.45+.35*o;n>=0&&(i=1.8*Math.exp(-(5.5*n))*(.85+.2*Math.sin(70*n)),n>.17&&(i+=Math.exp(-(9*(n-.17)))),n>.33&&(i+=.7*Math.exp(-(10*(n-.33)))),g+=.5*Math.exp(-(9*n)),n>.17&&(g+=.25*Math.exp(-(12*(n-.17))))),i*=1-v((a-.9)/.4),u[r]=t.x,u[r+1]=t.y,u[r+2]=t.reach*(1-o**1.6),u[r+3]=i,c[r]=t.seed,c[r+1]=t.reach,c[r+2]=+(n>=0),c[r+3]=0}let x=null===m?1:m<0?0:Math.min(1,(l-m)/420),[w,y]=A(s.x,s.y);t.viewport(0,0,e.width,e.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.useProgram(a),t.bindBuffer(t.ARRAY_BUFFER,o),t.enableVertexAttribArray(n),t.vertexAttribPointer(n,2,t.FLOAT,!1,0,0),t.uniform2f(r.uResolution,e.width,e.height),t.uniform1f(r.uPhase,d),t.uniform3f(r.uColor,p[0],p[1],p[2]),t.uniform1f(r.uIntensity,Math.max(0,h.intensity)),t.uniform1f(r.uSize,Math.max(.05,h.size)),t.uniform1f(r.uThickness,Math.max(0,h.thickness)),t.uniform1f(r.uGlow,Math.max(.01,h.glow)),t.uniform1f(r.uFlicker,i?0:Math.min(1,Math.max(0,h.flicker))),t.uniform1f(r.uBranches,Math.min(1,Math.max(0,h.branches))),t.uniform1f(r.uXOffset,h.xOffset),t.uniform1f(r.uAngle,h.angle*Math.PI/180),t.uniform1f(r.uSpread,h.spread),t.uniform1i(r.uBolts,Math.min(4,Math.max(1,Math.round(h.bolts)))),t.uniform4f(r.uPointer,w,y,s.presence,Math.max(0,h.mouseStrength)),t.uniform4fv(r.uStrikes,u),t.uniform4fv(r.uStrikeInfo,c),t.uniform1f(r.uFlash,Math.min(1,g)),t.uniform1f(r.uIntro,x),t.uniform1f(r.uLight,+!!h.lightMode),t.uniform1f(r.uFade,Math.min(1,Math.max(0,h.fade))),t.uniform1f(r.uOpacity,Math.min(1,Math.max(0,h.opacity))),t.drawArrays(t.TRIANGLE_STRIP,0,4)},R=e=>{if(b=0,k||!y||document.hidden)return;let t=j.current,a=Math.min(.05,(e-M)/1e3||0);M=e,null!==m&&m<0&&(m=e),t.paused||i||(d=(d+a*Math.max(0,t.speed)/10)%1);let r=Math.max(1,Math.ceil(a/(1/120))),o=a/r;for(let e=0;e<r;e++)s.vx+=(120*(s.tx-s.x)-19*s.vx)*o,s.vy+=(120*(s.ty-s.y)-19*s.vy)*o,s.x+=s.vx*o,s.y+=s.vy*o;let n=t.mouseInteraction&&s.inside&&!i?1:0;s.presence+=(n-s.presence)*(1-Math.exp(-a/(n>s.presence?.3:.55))),P(e);let l=f.some(t=>t.born>=0&&e-t.born<1350),u=null!==m&&e-m<450,c=!t.paused&&!i&&t.speed>0,h=Math.abs(n-s.presence)>.002||Math.abs(s.vx)+Math.abs(s.vy)>.5;(c||l||u||h)&&(b=requestAnimationFrame(R))},C=()=>{b||k||!y||document.hidden||(M=performance.now(),b=requestAnimationFrame(R))},_=t=>{let a=e.getBoundingClientRect(),r=t.clientX-a.left,o=t.clientY-a.top;return[r,o,r>=0&&o>=0&&r<=a.width&&o<=a.height]},I=e=>{let[t,a,r]=_(e);r&&!s.inside&&s.presence<.02&&(s.x=t,s.y=a,s.vx=s.vy=0),s.tx=t,s.ty=a,s.inside=r,j.current.mouseInteraction&&C()},T=e=>{e.relatedTarget||(s.inside=!1,C())},L=e=>{if(!j.current.clickStrike||i)return;let[t,a,r]=_(e);if(!r)return;let[o,n]=A(t,a),s=j.current.angle*Math.PI/180,u=Math.sin(s),c=Math.cos(s),d=l.width/l.height*Math.abs(u)+Math.abs(c),m=f[h];h=(h+1)%4,m.x=o,m.y=n,m.reach=d-(-u*o+c*n)+.2,m.born=performance.now(),m.seed=100*Math.random(),C()};window.addEventListener("pointermove",I,{passive:!0}),window.addEventListener("pointerdown",L,{passive:!0}),window.addEventListener("pointerout",T);let z=new ResizeObserver(()=>{S(),P(performance.now()),C()});z.observe(e);let N=new IntersectionObserver(([e])=>{(y=e.isIntersecting)&&C()});N.observe(e);let q=()=>{document.hidden||C()};return document.addEventListener("visibilitychange",q),S(),P(performance.now()),C(),F.current={refresh:()=>{S(),P(performance.now()),C()}},()=>{k=!0,cancelAnimationFrame(b),z.disconnect(),N.disconnect(),window.removeEventListener("pointermove",I),window.removeEventListener("pointerdown",L),window.removeEventListener("pointerout",T),document.removeEventListener("visibilitychange",q),t.deleteBuffer(o),t.deleteProgram(a),F.current=null}},[]),(0,r.useEffect)(()=>{F.current?.refresh()},[e,a,o,n,i,l,s,f,u,c,h,d,k,S,A,P,R]),(0,t.jsx)("canvas",{ref:E,className:`lightning-container ${C}`.trim(),style:_})};var b=e.i(55168),M=e.i(55207),k=e.i(51228);let S={className:k.default.className,style:{fontFamily:"'summitFont', 'summitFont Fallback'",fontWeight:400}};null!=k.default.variable&&(S.variable=k.default.variable);let A=[1.18,.82,.68],P=[{color:"#c9d4ff",glowColor:"#a9baff",speed:1.9,chaos:.95,spread:.82,thickness:2.6,strands:6,arcs:3,glow:1.75,intensity:1.55},{color:"#eceef5",glowColor:"#a9baff",speed:1.4,chaos:.74,spread:.7,thickness:2.3,strands:5,arcs:2,glow:1.4,intensity:1.15},{color:"#dfe4f2",glowColor:"#8f9fe0",speed:1.2,chaos:.62,spread:.55,thickness:1.9,strands:3,arcs:1,glow:.9,intensity:.8}];function R(e){let[t,a]=(0,r.useState)(!1);return(0,r.useEffect)(()=>{let t=window.matchMedia(e),r=()=>a(t.matches);return r(),t.addEventListener("change",r),()=>t.removeEventListener("change",r)},[e]),t}function C({active:e,compact:a,tier:o,children:n}){let i=(0,r.useRef)(null),[l,s]=(0,r.useState)(0),f=P[o]??P[P.length-1];return(0,r.useEffect)(()=>{let e=i.current;if(!e)return;let t=()=>s(Math.round(.47*e.offsetWidth));t();let a=new ResizeObserver(t);return a.observe(e),()=>a.disconnect()},[]),(0,t.jsx)("div",{ref:i,className:"moon-altar__frame",children:(0,t.jsx)(m,{...f,glow:a?.55*f.glow:f.glow,intensity:a?.8*f.intensity:f.intensity,thickness:a?.75*f.thickness:f.thickness,strands:a?Math.max(2,f.strands-2):f.strands,arcs:a?Math.max(1,f.arcs-1):f.arcs,flicker:.55,borderRadius:l,interactive:!1,active:e,intro:!0,children:n})})}e.s(["RankingAltar",0,function({clubs:e}){let{lang:o,t:n}=(0,M.useMoonLang)(),i=R("(prefers-reduced-motion: reduce)"),l=R("(max-width: 900px)"),[s,f]=(0,r.useState)(!1),[u,c]=(0,r.useState)(()=>e.map(()=>!1));return(0,r.useEffect)(()=>{f(!0);let t=document.querySelector(".moon-dive-cover"),a=0,r=0,o=()=>{window.clearTimeout(a),t?.remove()};t&&(t.addEventListener("animationend",o,{once:!0}),a=window.setTimeout(o,1600),r=requestAnimationFrame(()=>t.classList.add("is-opening")));let n=window.matchMedia("(prefers-reduced-motion: reduce)").matches,i=n?[]:e.map((t,a)=>window.setTimeout(()=>c(e=>e.map((e,t)=>t===a||e)),420+200*e[a].tier+553));return n&&c(e.map(()=>!0)),()=>{for(let e of i)window.clearTimeout(e);window.clearTimeout(a),cancelAnimationFrame(r),t&&t.removeEventListener("animationend",o),t?.remove()}},[e]),(0,t.jsxs)("div",{className:`moon-altar ${S.variable}`,"data-armed":s?"":void 0,style:{"--land-start":"420ms","--land-step":"200ms","--land-duration":"790ms","--land-impact":"0.7"},children:[(0,t.jsx)("div",{className:"moon-altar__lightning","aria-hidden":"true",children:(0,t.jsx)(y,{color:"#a9baff",bolts:l?2:3,spread:l?1.1:1.6,branches:.3,xOffset:0,angle:-6,size:l?1:1.18,thickness:l?.9:1.05,glow:1.8,intensity:l?.7:.9,speed:.5,flicker:.5,mouseInteraction:!l,mouseStrength:.6,clickStrike:!0,intro:!0,fade:.3,opacity:.92,dpr:l?1:void 0,paused:i})}),(0,t.jsx)("header",{className:"moon-altar__head",children:(0,t.jsx)("h1",{className:`moon-altar__title ${S.variable}`,children:"zh"===o?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("span",{className:"moon-altar__title-main","data-text":n(b.f.ranking.titleZh),children:n(b.f.ranking.titleZh)}),(0,t.jsx)("span",{className:"moon-altar__title-sub",lang:"en",children:"SUMMIT"})]}):(0,t.jsx)("span",{className:"moon-altar__title-main",lang:"en","data-text":n(b.f.ranking.titleEn),children:n(b.f.ranking.titleEn)})})}),(0,t.jsx)("ul",{className:"moon-altar__frames",style:{gridTemplateColumns:e.map(e=>`minmax(0, ${A[e.tier]??.68}fr)`).join(" ")},children:e.map((e,r)=>(0,t.jsx)("li",{className:"moon-altar__site",style:{"--i":e.tier},"data-tier":e.tier,"data-lit":u[r]?"":void 0,children:(0,t.jsxs)(a.default,{href:`/moon/clubs/${e.id}`,className:"moon-altar__item",children:[(0,t.jsx)("span",{className:"moon-altar__beam","aria-hidden":"true"}),(0,t.jsxs)("div",{className:"moon-altar__body",children:[(0,t.jsx)("span",{className:"moon-altar__halo","aria-hidden":"true"}),(0,t.jsx)(C,{active:u[r],compact:l,tier:e.tier,children:(0,t.jsx)("div",{className:"moon-altar__disc",children:(0,t.jsx)("img",{src:"en"===o?e.logoEn:e.logo,alt:""})})})]}),(0,t.jsxs)("span",{className:"moon-altar__plinth","aria-hidden":"true",children:[(0,t.jsx)("span",{className:"moon-altar__shock"}),0===e.tier?(0,t.jsx)("span",{className:"moon-altar__shock moon-altar__shock--outer"}):null]}),(0,t.jsx)("span",{className:"moon-altar__name",children:"en"===o?e.nameEn:e.name})]})},e.id))})]})}],88912)},50479,e=>{"use strict";var t=e.i(43476);let a=(0,e.i(75254).f)("arrow-left",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);var r=e.i(22016),o=e.i(55168),n=e.i(55207);e.s(["RankingBack",0,function(){let{t:e}=(0,n.useMoonLang)();return(0,t.jsx)(r.default,{href:"/moon#ranking",className:"moon-ranking__back","aria-label":e(o.f.ranking.backAria),children:(0,t.jsx)(a,{size:18,strokeWidth:1.5,"aria-hidden":"true"})})}],50479)},51228,e=>{e.v({className:"_2cVNsG_className",variable:"_2cVNsG_variable"})}]);