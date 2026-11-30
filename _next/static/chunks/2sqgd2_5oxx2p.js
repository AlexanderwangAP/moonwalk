(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,37402,e=>{"use strict";var t=e.i(43476),a=e.i(22016),o=e.i(18566),i=e.i(71645),n=e.i(55168),r=e.i(55207),l=e.i(27956);let s={home:{href:"/moon#catalog",label:n.f.detail.backHome},ranking:{href:"/moon/ranking",label:n.f.detail.backRanking},direct:{href:"/moon#catalog",label:n.f.detail.backCatalog}};e.s(["DetailBack",0,function({className:e}){let{t:n}=(0,r.useMoonLang)(),u=(0,o.useRouter)(),c=(0,o.usePathname)(),[h,f]=(0,i.useState)("direct"),[d,m]=(0,i.useState)(!1);(0,i.useEffect)(()=>{let e=(0,l.readMoonTrail)();if(!e||e.to!==c)return;let t=e.from.replace(/\/+$/,"")||"/",a="/moon"===t?"home":"/moon/ranking"===t?"ranking":null;a&&(f(a),m(e.doc===(0,l.getMoonDocId)()&&window.history.length>1))},[c]);let g=s[h];return(0,t.jsxs)(a.default,{href:g.href,className:e,onClick:e=>{!d||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(e.preventDefault(),u.back())},children:[(0,t.jsx)("span",{"aria-hidden":"true",children:"←"})," ",n(g.label)]})}])},36413,e=>{"use strict";var t=e.i(43476),a=e.i(87414),o=e.i(73140),i=e.i(55207);e.s(["DetailHero",0,function({name:e,nameEn:n,tagline:r,taglineEn:l,logo:s,logoEn:u}){let{lang:c}=(0,i.useMoonLang)();return(0,t.jsxs)("header",{className:"moon-detail__hero",children:[(0,t.jsxs)("div",{className:"moon-detail__beacon","aria-hidden":"true",children:[(0,t.jsx)("span",{className:"moon-detail__ring moon-detail__ring--outer"}),(0,t.jsx)("span",{className:"moon-detail__ring moon-detail__ring--inner"})]}),(0,t.jsx)("div",{className:"moon-detail__logo",children:(0,t.jsx)("img",{src:"en"===c?u:s,alt:"en"===c?`${n} logo`:`${e} 标志`})}),(0,t.jsxs)("div",{className:"moon-detail__title",children:[(0,t.jsx)("h1",{children:(0,t.jsx)(a.f,{text:"en"===c?n:e,echoes:10,lag:.26,offset:22,fade:.55,blur:2.4,tint:"#a9baff",mode:"both",trail:"pointer",clickBurst:!1,cursorRadius:320,fontSize:"clamp(40px, 7vw, 104px)",fontWeight:300})}),(0,t.jsx)(o.f,{as:"p",text:"en"===c?l:r,loop:!1,startOnVisible:!0,typingSpeed:22,initialDelay:420,typeEffect:"fade",showCursor:!1,fontSize:"inherit",fontWeight:300,className:"moon-detail__tagline"})]}),(0,t.jsx)("div",{className:"moon-detail__horizon","aria-hidden":"true"})]})}])},38851,e=>{"use strict";var t=e.i(43476),a=e.i(55207);e.s(["DetailPhoto",0,function({src:e,alt:o,altEn:i,loading:n,span3:r,span2:l}){let{lang:s}=(0,a.useMoonLang)();return(0,t.jsx)("figure",{"data-span3":r,"data-span2":l,children:(0,t.jsx)("img",{src:e,alt:"en"===s?i:o,loading:n})})}])},72508,e=>{"use strict";var t=e.i(43476),a=e.i(71645);let o={"top-left":{anchor:[0,-.2],dir:[0,1]},"top-center":{anchor:[.5,-.2],dir:[0,1]},"top-right":{anchor:[1,-.2],dir:[0,1]},left:{anchor:[-.2,.5],dir:[1,0]},right:{anchor:[1.2,.5],dir:[-1,0]},"bottom-left":{anchor:[0,1.2],dir:[0,-1]},"bottom-center":{anchor:[.5,1.2],dir:[0,-1]},"bottom-right":{anchor:[1,1.2],dir:[0,-1]}},i=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,n=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uScale;
uniform float uTime;
uniform vec2 uSource;
uniform vec2 uAim;
uniform float uReach;
uniform vec3 uColor;
uniform float uSpread;
uniform float uLength;
uniform float uFade;
uniform float uSaturation;
uniform float uPulsating;
uniform float uNoise;
uniform float uDistortion;
uniform float uDensity;
uniform float uSharpness;
uniform float uGlow;
uniform float uHaze;
uniform float uAtmosphere;
uniform float uIntensity;
uniform vec4 uShadow;
uniform vec4 uPulses[4];
uniform vec2 uIntro;
uniform float uLight;
uniform float uOpacity;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);
}

float shape(float strength, float width) {
  float edge = max(mix(0.5, 0.08, uSharpness), width);
  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), uSharpness);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uScale;
  vec2 delta = coord - uSource;
  float distance = length(delta);
  vec2 dir = delta / max(distance, 1e-4);
  float cosAngle = dot(dir, uAim);
  float angle = cosAngle + uDistortion * sin(uTime * 2.0 + distance * 0.02) * 0.2;
  float slope = fwidth(angle);
  float depth = distance / uReach;

  float source = exp(-depth * depth * 9.0) * 0.9 + exp(-depth * 3.2) * 0.25;
  float glowLight = uGlow * source * smoothstep(-0.2, 0.6, cosAngle);
  float spread = pow(max(angle, 0.0), 1.0 / uSpread);
  float lengthFalloff = clamp(1.0 - distance / (uReach * uLength), 0.0, 1.0);
  float fadeFalloff = clamp(1.0 - distance / (uReach * uFade), 0.5, 1.0);
  float envelope = spread * lengthFalloff * fadeFalloff;
  float reveal = uIntensity * uIntro.y * (1.0 - smoothstep(uIntro.x - 0.35, uIntro.x, depth));
  if ((envelope * 1.6 + glowLight) * reveal < 0.0015) {
    fragColor = vec4(0.0);
    return;
  }

  float phaseA = angle * 36.2214 * uDensity + uTime * 1.5;
  float phaseB = -angle * 21.11349 * uDensity + uTime * 1.5;
  float phaseC = angle * 22.3991 * uDensity + uTime * 1.1;
  float phaseD = -angle * 18.0234 * uDensity + uTime * 1.1;
  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);
  float strengthB = clamp(0.75 + 0.15 * sin(phaseC) + 0.2 * cos(phaseD), 0.0, 1.0);
  float widthA = abs(0.15 * 36.2214 * cos(phaseA) + 0.2 * 21.11349 * sin(phaseB)) * uDensity * slope;
  float widthB = abs(0.15 * 22.3991 * cos(phaseC) + 0.2 * 18.0234 * sin(phaseD)) * uDensity * slope;
  float pulseA = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 4.5) : 1.0;
  float pulseB = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 3.3) : 1.0;
  float rayLight = envelope * (0.5 * shape(strengthA, widthA) * pulseA + 0.4 * shape(strengthB, widthB) * pulseB);

  if (uHaze > 0.0) {
    float around = atan(uAim.x * dir.y - uAim.y * dir.x, cosAngle);
    vec2 drift = vec2(around * 2.2 + uTime * 0.035, depth * 2.6 - uTime * 0.11);
    float fog = 0.65 * valueNoise(drift * vec2(3.0, 1.0)) + 0.35 * valueNoise(drift * vec2(7.0, 2.3) + 4.1);
    rayLight *= mix(1.0, 0.25 + 1.2 * fog, uHaze);
  }

  if (uShadow.z > 0.0) {
    vec2 toCursor = uShadow.xy - uSource;
    float cursorDistance = length(toCursor);
    float along = dot(delta, toCursor) / max(cursorDistance * cursorDistance, 1e-4);
    float side = abs(delta.x * toCursor.y - delta.y * toCursor.x) / max(cursorDistance, 1e-4);
    float trail = max(along - 1.0, 0.0);
    float width = uShadow.w * along + 0.22 * trail * cursorDistance;
    float behind = smoothstep(0.97, 1.25, along) * exp(-trail * 1.1);
    float shade = (1.0 - smoothstep(width * 0.3, width * 1.6, side)) * behind;
    rayLight *= 1.0 - uShadow.z * 0.62 * shade;
  }

  float boost = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 wave = uPulses[i];
    if (wave.z <= 0.0) continue;
    float x = (depth - wave.x) / wave.y;
    boost += wave.z * exp(-x * x);
  }
  float light = (rayLight * (1.0 + boost) + glowLight) * reveal;

  if (uNoise > 0.0) {
    float n = fract(sin(dot(coord * 0.02 + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453123);
    light *= 1.0 - uNoise + uNoise * n;
  }

  float near = clamp(1.2 - distance / (uResolution.y / uScale), 0.0, 1.0);
  vec3 tint = mix(vec3(0.9), vec3(0.1, 0.3, 0.5) + near * vec3(0.8, 0.6, 0.5), uAtmosphere);
  float gray = dot(tint, vec3(0.299, 0.587, 0.114));
  vec3 hue = max(mix(vec3(gray), tint, uSaturation), 0.0) * uColor;

  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  if (uLight > 0.5) {
    vec3 color = hue * light;
    float energy = max(color.r, max(color.g, color.b));
    vec3 tone = clamp(1.0 - (1.0 - hue / max(max(hue.r, max(hue.g, hue.b)), 1e-4)) * 1.8, 0.0, 1.0);
    float warm = clamp((min(tone.r, tone.g) - tone.b) * 2.0, 0.0, 1.0);
    vec3 ink = tone * (mix(0.66, 0.94, warm) - 0.1 * smoothstep(0.4, 1.2, energy));
    float density = clamp(0.82 * (1.0 - exp(-1.5 * energy * energy)) * uOpacity + grain, 0.0, 1.0);
    fragColor = vec4(ink * density, density);
    return;
  }
  float level = light < 0.75 ? light : 0.75 + 0.25 * (1.0 - exp(-(light - 0.75) / 0.25));
  float top = max(hue.r, max(hue.g, hue.b));
  hue = mix(hue, vec3(top), smoothstep(0.8, 1.0, level) * 0.45);
  vec3 shown = clamp(hue * level, 0.0, 1.0) * level;
  fragColor = vec4(clamp(shown + grain, 0.0, level) * uOpacity, level * uOpacity);
}`,r=(e,t,a)=>Math.min(a,Math.max(t,e)),l=(e,t,a)=>{let o=e.createShader(t);return o?(e.shaderSource(o,a),e.compileShader(o),e.getShaderParameter(o,e.COMPILE_STATUS))?o:(console.error(e.getShaderInfoLog(o)),e.deleteShader(o),null):null},s=e=>{let t=r(e,0,1);return t*t*t*(t*(6*t-15)+10)},u=({raysOrigin:e="top-center",raysColor:u="#ffffff",raysSpeed:c=1,lightSpread:h=.5,rayLength:f=3,rayDensity:d=1,tilt:m=0,raySharpness:g=.35,glow:p=.6,haze:v=.25,atmosphere:x=1,intensity:w=1,pulsating:y=!1,fadeDistance:S=1,saturation:b=1,followMouse:M=!0,mouseInfluence:L=.1,cursorShadow:A=!0,clickPulse:_=!0,noiseAmount:E=0,distortion:D=0,intro:R=!0,lightMode:C=!1,opacity:P=1,maxDevicePixelRatio:T=2,className:N="",style:I})=>{let j=(0,a.useRef)(null),k=(0,a.useRef)(null),F=(0,a.useRef)(null),[B,z]=(0,a.useState)(0),O={origin:o[e]||o["top-center"],color:(e=>{let t=String(e||"").trim(),a=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(a){let e=3===a[1].length?a[1].replace(/./g,e=>e+e):a[1];return[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)}let o=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t);return o?[o[1],o[2],o[3]].map(e=>r(parseFloat(e)/255,0,1)):null})(u)||[1,1,1],speed:Math.max(0,c),spread:Math.max(.001,h),length:Math.max(.01,f),density:r(d,.1,6),tilt:r(m,-90,90)*Math.PI/180,sharpness:r(g,0,1),glow:Math.max(0,p),haze:r(v,0,1),atmosphere:r(x,0,1),intensity:Math.max(0,w),pulsating:y,fade:Math.max(.01,S),saturation:Math.max(0,b),follow:M,influence:r(L,0,1),cursorShadow:A,clickPulse:_,noise:r(E,0,1),distortion:D,intro:R,light:C,opacity:r(P,0,1),maxRatio:r(T,.5,3)},H=(0,a.useRef)(O);return H.current=O,(0,a.useEffect)(()=>{F.current?.()}),(0,a.useEffect)(()=>{let e=j.current,t=k.current;if(!e||!t)return;let a=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),o=a?(e=>{let t=l(e,e.VERTEX_SHADER,i),a=l(e,e.FRAGMENT_SHADER,n),o=t&&a?e.createProgram():null;if(!t||!a||!o)return t&&e.deleteShader(t),a&&e.deleteShader(a),null;if(e.attachShader(o,t),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(t),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS))return console.error(e.getProgramInfoLog(o)),e.deleteProgram(o),null;let r={},s=e.getProgramParameter(o,e.ACTIVE_UNIFORMS);for(let t=0;t<s;t++){let a=e.getActiveUniform(o,t);a&&(r[a.name.replace(/\[0\]$/,"")]=e.getUniformLocation(o,a.name))}return{program:o,uniforms:r}})(a):null;if(!a||!o)return;let u=window.matchMedia("(prefers-reduced-motion: reduce)").matches,c=a.createVertexArray(),h={width:1,height:1,ratio:1},f={x:.5,y:.5,inside:!1,seen:!1},d={x:.5,y:.5},m={x:.5,y:.5,presence:0},g=[],p=new Float32Array(16),v=0,x=H.current.intro&&!u&&0===B?0:1,w=0,y=0,S=!0,b="hidden"!==document.visibilityState,M=!1,L=!1,A=()=>{L=!0,E()},_=i=>{if(w=0,L){let a,o,i,n,l,s,u,c;L=!1,a=H.current,i=Math.max(1,(o=e.getBoundingClientRect()).width),n=Math.max(1,o.height),l=Math.max(r(.35+.3*(a.density*(.35+.65*a.sharpness)),.5,2),+(a.noise>0)),s=Math.min(window.devicePixelRatio||1,a.maxRatio,l,Math.sqrt(24e5/(i*n))),u=Math.max(1,Math.round(i*s)),c=Math.max(1,Math.round(n*s)),(t.width!==u||t.height!==c)&&(t.width=u,t.height=c),h.width=i,h.height=n,h.ratio=u/i}if(M)return;let n=H.current,l=r((i-y)/1e3||0,0,.05);y=Math.max(y,i),v+=l*n.speed*(u?.35:1),x<1&&(x=Math.min(1,x+l/1.8));let A=1-Math.exp(-l/.2),E=n.follow&&f.seen?f.x:.5,D=n.follow&&f.seen?f.y:.5;d.x+=(E-d.x)*A,d.y+=(D-d.y)*A;let R=1-Math.exp(-l/.08);m.x+=(f.x-m.x)*R,m.y+=(f.y-m.y)*R;let C=f.inside&&n.cursorShadow&&!u;m.presence+=(!!C-m.presence)*(1-Math.exp(-l/(C?.25:.5)));for(let e=g.length-1;e>=0;e--)g[e].age+=l,g[e].age>=2&&g.splice(e,1);p.fill(0),g.forEach((e,t)=>{let a=e.age;p[4*t]=.05+1.05*a,p[4*t+1]=.14+.14*a,p[4*t+2]=.9*s(a/.15)*(1-s(a/2))});let P=h.width,T=h.height,N=n.origin.anchor[0]*P,I=n.origin.anchor[1]*T,j=Math.cos(n.tilt),k=Math.sin(n.tilt),F=n.origin.dir[0]*j-n.origin.dir[1]*k,B=n.origin.dir[0]*k+n.origin.dir[1]*j;if(n.follow&&n.influence>0){let e=d.x*P-N,t=d.y*T-I,a=Math.hypot(e,t)||1,o=F+(e/a-F)*n.influence,i=B+(t/a-B)*n.influence,r=Math.hypot(o,i)||1;F=o/r,B=i/r}let z=1-Math.pow(1-x,3);a.viewport(0,0,t.width,t.height),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),a.useProgram(o.program),a.bindVertexArray(c);let O=o.uniforms;a.uniform2f(O.uResolution,t.width,t.height),a.uniform1f(O.uScale,h.ratio),a.uniform1f(O.uTime,v),a.uniform2f(O.uSource,N,I),a.uniform2f(O.uAim,F,B),a.uniform1f(O.uReach,Math.max(P,T)),a.uniform3f(O.uColor,n.color[0],n.color[1],n.color[2]),a.uniform1f(O.uSpread,n.spread),a.uniform1f(O.uLength,n.length),a.uniform1f(O.uFade,n.fade),a.uniform1f(O.uSaturation,n.saturation),a.uniform1f(O.uPulsating,+!!n.pulsating),a.uniform1f(O.uNoise,n.noise),a.uniform1f(O.uDistortion,n.distortion),a.uniform1f(O.uDensity,n.density),a.uniform1f(O.uSharpness,n.sharpness),a.uniform1f(O.uGlow,n.glow),a.uniform1f(O.uHaze,n.haze),a.uniform1f(O.uAtmosphere,n.atmosphere),a.uniform1f(O.uIntensity,n.intensity),a.uniform4f(O.uShadow,m.x*P,m.y*T,m.presence,16),a.uniform4fv(O.uPulses,p),a.uniform2f(O.uIntro,2.6*z,s(x/.5)),a.uniform1f(O.uLight,+!!n.light),a.uniform1f(O.uOpacity,n.opacity),a.drawArrays(a.TRIANGLES,0,3);let U=Math.abs(d.x-E)>1e-4||Math.abs(d.y-D)>1e-4||m.presence>.001&&Math.abs(m.x-f.x)+Math.abs(m.y-f.y)>1e-4||Math.abs(!!C-m.presence)>.001||g.length>0;(n.speed>0||x<1||U)&&S&&b&&(w=requestAnimationFrame(_))},E=()=>{!w&&!M&&S&&b&&(y=performance.now(),w=requestAnimationFrame(_))};F.current=()=>{A(),E()};let D=t=>{let a=e.getBoundingClientRect();return{x:(t.clientX-a.left)/Math.max(1,a.width),y:(t.clientY-a.top)/Math.max(1,a.height),inside:t.clientX>=a.left&&t.clientX<=a.right&&t.clientY>=a.top&&t.clientY<=a.bottom}},R=e=>{let t=D(e);!f.inside&&t.inside&&(m.x=t.x,m.y=t.y),f.x=t.x,f.y=t.y,f.inside=t.inside,f.seen=!0,E()},C=e=>{let t=H.current;D(e).inside&&t.clickPulse&&!u&&(g.push({age:0}),g.length>4&&g.shift(),E())},P=()=>{f.inside=!1,E()},T=e=>{"mouse"!==e.pointerType&&P()};window.addEventListener("pointermove",R,{passive:!0}),window.addEventListener("pointerdown",C,{passive:!0}),window.addEventListener("pointerup",T,{passive:!0}),window.addEventListener("pointercancel",T,{passive:!0}),document.documentElement.addEventListener("pointerleave",P);let N=e=>{e.preventDefault(),M=!0,cancelAnimationFrame(w),w=0},I=()=>z(e=>e+1);t.addEventListener("webglcontextlost",N),t.addEventListener("webglcontextrestored",I);let O=new ResizeObserver(()=>{A(),E()});O.observe(e);let U=new IntersectionObserver(e=>{S=e.some(e=>e.isIntersecting),E()});U.observe(e);let K=()=>{b="hidden"!==document.visibilityState,E()};return document.addEventListener("visibilitychange",K),A(),E(),()=>{cancelAnimationFrame(w),F.current=null,O.disconnect(),U.disconnect(),window.removeEventListener("pointermove",R),window.removeEventListener("pointerdown",C),window.removeEventListener("pointerup",T),window.removeEventListener("pointercancel",T),document.documentElement.removeEventListener("pointerleave",P),document.removeEventListener("visibilitychange",K),t.removeEventListener("webglcontextlost",N),t.removeEventListener("webglcontextrestored",I),a.isContextLost()||(a.deleteVertexArray(c),a.deleteProgram(o.program))}},[B]),(0,t.jsx)("div",{ref:j,className:`light-rays${N?` ${N}`:""}`,style:I,children:(0,t.jsx)("canvas",{ref:k,className:"light-rays__canvas","aria-hidden":"true"})})};e.s(["DetailRays",0,function(){let[e,o]=(0,a.useState)(!1),[i,n]=(0,a.useState)(!1),[r,l]=(0,a.useState)(!1);(0,a.useEffect)(()=>{let e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=window.matchMedia("(hover: hover) and (pointer: fine)"),a=window.matchMedia("(max-width: 900px)"),i=()=>{o(e.matches),n(t.matches),l(a.matches)};for(let o of(i(),[e,t,a]))o.addEventListener("change",i);return()=>{for(let o of[e,t,a])o.removeEventListener("change",i)}},[]);let s=i&&!e;return(0,t.jsx)(u,{raysOrigin:"top-center",raysColor:"#c4d2ff",raysSpeed:.55*!e,lightSpread:r?.7:.78,rayLength:3.4,rayDensity:1.25,raySharpness:.42,glow:r?.72:1,haze:r?.32:.42,atmosphere:1,intensity:r?1.1:1.45,fadeDistance:1.6,saturation:.85,pulsating:!e,followMouse:s,mouseInfluence:.12*!!s,cursorShadow:!1,clickPulse:!1,noiseAmount:.03,distortion:.14,opacity:r?.86:1})}],72508)},37442,e=>{"use strict";var t=e.i(43476),a=e.i(55168),o=e.i(37402),i=e.i(55207);e.s(["DetailTopNav",0,function(){let{t:e}=(0,i.useMoonLang)();return(0,t.jsx)("nav",{id:"detail-top",className:"moon-detail__top","aria-label":e(a.f.detail.backNavAria),children:(0,t.jsx)(o.DetailBack,{className:"moon-detail__back"})})}])}]);