export const VERT = `#version 300 es
layout(location=0) in vec2 a;
uniform mat4 uM, uMp;
uniform vec4 uRect;
uniform vec2 uSize;
uniform vec4 uGenie;
uniform vec4 uBend;
out vec2 p; out vec4 c0, c1; out float vD;
vec3 warp(vec2 q){
  vec3 P = vec3(q, 0.);
  if(uGenie.x > 0.){
    float k = uGenie.x, v = q.y / uSize.y;
    float pinch = smoothstep(0., .55, k), slide = smoothstep(.28, 1., k);
    float yy = mix(q.y, uGenie.z, clamp(slide * (1.05 - .05*v) + 0., 0., 1.));
    float s = clamp((yy) / max(uGenie.z, 1.), 0., 1.);
    float f = smoothstep(.0, 1., s) * pinch;
    float cx = mix(uSize.x*.5, uGenie.y, f), hw = mix(uSize.x*.5, uGenie.w*.5, f);
    P.x = cx + (q.x/uSize.x*2. - 1.) * hw; P.y = yy;
  }
  vec2 c = q/uSize*2. - 1.;
  P.z += uBend.x*c.x*c.x + uBend.y*c.y*c.y;
  if(uBend.z != 0.) P.z += uBend.z * sin(c.x*3.1 + uBend.w) * cos(c.y*2.3 - uBend.w*.7);
  return P;
}
void main(){
  vec2 q = mix(uRect.xy, uRect.zw, a); p = q;
  vec4 P = vec4(warp(q), 1.);
  c0 = uM * P; c1 = uMp * P; vD = c0.w; gl_Position = c0;
}`;

const COMMON = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 p; in vec4 c0, c1; in float vD;
out vec4 o;
uniform vec2 uRes, uSize; uniform float uR, uSq, uA;
uniform vec3 uLens;
uniform float uSpN;
uniform vec4 uClip; uniform float uClipR;
uniform float uT;
vec2 gx, gy; float sp;
void footprint(){
  vec2 dx = dFdx(p), dy = dFdy(p);
  sp = abs(uLens.x*(vD/uLens.y - 1.))/vD*uLens.z*uSpN;
  vec2 v = (c0.xy/c0.w - c1.xy/c1.w)*uRes*.5; float lv = length(v);
  if(lv > .75){ vec2 d = v/lv, n = vec2(-d.y, d.x); gx = (dx*d.x + dy*d.y)*max(lv, 1.+sp); gy = (dx*n.x + dy*n.y)*(1.+sp); }
  else { gx = dx*(1.+sp); gy = dy*(1.+sp); }
}
float sdBox(vec2 q, vec2 sz, float r, out vec2 n){
  vec2 h = sz*.5, c = q - h, s = sign(c); vec2 d = abs(c) - h + r;
  vec2 m = max(d, 0.);
  if(m.x > 0. && m.y > 0.){ vec2 u = pow(m, vec2(uSq)); float l = pow(u.x+u.y, 1./uSq); n = s*normalize(pow(m, vec2(uSq-1.))+1e-6); return l - r; }
  if(d.x > d.y){ n = vec2(s.x, 0.); return d.x - r; }
  n = vec2(0., s.y); return d.y - r;
}
float cover(float d, vec2 n){ float w = length(vec2(dot(n,gx), dot(n,gy))) + 1e-4; return clamp(.5 - d/w, 0., 1.); }
float shape(out float d, out vec2 n){
  d = sdBox(p, uSize, uR, n); float c = cover(d, n);
  if(uClip.z > uClip.x){ vec2 m; float e = sdBox(p - uClip.xy, uClip.zw - uClip.xy, uClipR, m); c *= cover(e, m); }
  return c;
}
float h12(vec2 q){ vec3 a = fract(vec3(q.xyx)*.1031); a += dot(a, a.yzx + 33.33); return fract((a.x+a.y)*a.z); }
float vn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h12(i),h12(i+vec2(1,0)),f.x), mix(h12(i+vec2(0,1)),h12(i+1.),f.x), f.y); }
float fbm(vec2 q){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a*vn(q); q = mat2(1.6,1.2,-1.2,1.6)*q + 7.3; a *= .5; } return s; }
uniform vec4 uFog; uniform vec2 uFogD;
vec4 fogged(vec4 c){ if(uFog.a <= 0.) return c; float f = uFog.a*(1. - exp(-max(vD - uFogD.x, 0.)/uFogD.y)); return vec4(mix(c.rgb, uFog.rgb*c.a, f), c.a); }
`;

export const PLATE =
  COMMON +
  `
uniform sampler2D uTex; uniform float uHas; uniform vec4 uFill;
uniform vec4 uRim;
uniform vec3 uGrade;
uniform vec4 uTint;
uniform float uLcd, uSharp;
uniform vec4 uGl;
uniform vec4 uSheen;
vec4 tex(vec2 q){ return textureGrad(uTex, q/uSize, gx/uSize*uSharp, gy/uSize*uSharp); }
vec4 lcd(vec2 q){
  vec2 g = q*2., c = floor(g), f = g - c;
  vec4 t = textureGrad(uTex, (c+.5)*.5/uSize, vec2(.5,0.)/uSize*.6, vec2(0.,.5)/uSize*.6);
  float fw = max(length(gx), length(gy))*2.;
  vec3 st; float w = .118 + fw*.33;
  for(int i=0;i<3;i++){ float cx = (float(i)+.5)/3.; st[i] = smoothstep(w+.06+fw*.4, w-.05-fw*.1, abs(f.x-cx)); }
  float row = smoothstep(.5, .40-fw*.2, abs(f.y-.5));
  vec3 m = st*row*3.35;
  float k = uLcd*(1. - smoothstep(.22, .62, fw));
  return vec4(t.rgb*mix(vec3(1.), m, k), mix(tex(q).a, 1., k*.0) );
}
void main(){
  footprint(); float d; vec2 n; float c = shape(d, n);
  if(c*uA <= 0.) { o = vec4(0.); return; }
  vec2 q = p; vec4 t = vec4(0.);
  if(uHas > .5){
    if(uGl.x > 0.){
      float row = floor(q.y/uGl.z), h = h12(vec2(row, uGl.y)), h2 = h12(vec2(row*1.7+3., uGl.y+9.));
      float s = h < uGl.x ? (h2-.5)*uSize.x*.24 : 0.;
      q.x += s; float ch = uGl.w*(h < uGl.x ? 2.2 : .6);
      vec4 A = tex(q + vec2(ch,0.)), B = tex(q), C = tex(q - vec2(ch,0.)); t = vec4(A.r, B.g, C.b, max(A.a, max(B.a, C.a)));
    } else t = uLcd > 0. ? lcd(q) : tex(q);
  }
  vec4 f = vec4(uFill.rgb*uFill.a, uFill.a); t = t + f*(1. - t.a);
  if(uRim.a > 0.){ float e = cover(abs(d + uRim.a*.5) - uRim.a*.5, n); t.rgb = mix(t.rgb, vec3(1.)*max(t.a,.0), 0.); t.rgb += uRim.rgb*e*(1. - .0); t.a = max(t.a, e*max(uRim.r, max(uRim.g, uRim.b))); }
  if(uSheen.z > 0.){ float x = p.x + p.y*uSheen.w - uSheen.x; float s = exp(-x*x/(uSheen.y*uSheen.y)); t.rgb += s*uSheen.z*t.a; }
  float l = dot(t.rgb, vec3(.2126,.7152,.0722));
  t.rgb = max(mix(vec3(l), t.rgb, uGrade.x), 0.)*uGrade.y + uGrade.z*t.a;
  t.rgb = mix(t.rgb, t.rgb*uTint.rgb, uTint.a);
  o = fogged(t*c*uA);
}`;

export const GLASS =
  COMMON +
  `
uniform sampler2D uTex, uBack; uniform float uHas;
uniform mat4 uMv;
uniform vec4 uG;
uniform vec4 uGt;
uniform vec3 uGb;
uniform float uDisp;
uniform float uSharp;
vec4 B(vec2 uv, float l){
  uv = clamp(uv, vec2(.0005), vec2(.9995));
  if(l < .6) return textureLod(uBack, uv, l);
  vec2 s = vec2(textureSize(uBack, int(l))); vec2 x = uv*s - .5, f = fract(x); x -= f;
  vec2 w0 = (1.-f)*(1.-f)*(1.-f)/6., w1 = (4. - 6.*f*f + 3.*f*f*f)/6., w3 = f*f*f/6., w2 = 1. - w0 - w1 - w3;
  vec2 g0 = w0+w1, g1 = w2+w3, h0 = (x + .5 - 1. + w1/g0)/s, h1 = (x + .5 + 1. + w3/g1)/s;
  return (textureLod(uBack, h0, l)*g0.x + textureLod(uBack, vec2(h1.x,h0.y), l)*g1.x)*g0.y + (textureLod(uBack, vec2(h0.x,h1.y), l)*g0.x + textureLod(uBack, h1, l)*g1.x)*g1.y;
}
vec2 proj(vec2 q){ vec4 c = uMv*vec4(q, 0., 1.); return c.xy/c.w*.5 + .5; }
void main(){
  footprint(); float d; vec2 n; float c = shape(d, n);
  if(c*uA <= 0.){ o = vec4(0.); return; }
  float e = max(-d, 0.), u = 1. - clamp(e/max(uG.x, .01), 0., 1.), px = max(max(length(gx), length(gy)), .3), l0 = max(log2(max(uG.z*uRes.y/1080., 1.)), log2(1. + sp*1.5));
  l0 = max(l0 - 1.6*u*u, log2(1. + sp*1.5)); float bend = uG.y*u*u*u; vec3 bg;
  if(uDisp > 0.) for(int i=0;i<3;i++) bg[i] = B(proj(p - n*bend*(1. + (float(i) - 1.)*uDisp)), l0)[i]; else bg = B(proj(p - n*bend), l0).rgb;
  float lum = dot(bg, vec3(.2126,.7152,.0722));
  bg = mix(max(mix(vec3(lum), bg, uGb.x), 0.)*uGb.y, uGt.rgb, uGt.a);
  float w = max(px, .55), hair = smoothstep(w*1.6, w*.4, abs(e - w*1.15)), dark = smoothstep(w*.95, w*.2, e);
  bg += hair*uG.w*(.30 + .70*n.y*n.y)*(.55 + .45*lum); bg *= 1. - uGb.z*dark;
  vec4 t = uHas > .5 ? textureGrad(uTex, p/uSize, gx/uSize*uSharp, gy/uSize*uSharp) : vec4(0.);
  o = fogged(vec4(t.rgb + bg*(1. - t.a), 1.)*c*uA);
}`;

export const SHADOW =
  COMMON +
  `
uniform vec4 uS;
uniform vec3 uSc;
vec2 erf2(vec2 x){ vec2 s = sign(x), a = abs(x); x = 1. + (.278393 + (.230389 + .078108*(a*a))*a)*a; x *= x; return s - s/(x*x); }
void main(){
  float s = max(uS.x + sp*max(length(dFdx(p)), length(dFdy(p))), .3), r = max(uR*1.1, .01); vec2 h = uSize*.5 + uS.z, c = p - uSize*.5;
  float lo = c.y - h.y, hi = c.y + h.y, st = clamp(-3.*s, lo, hi), en = clamp(3.*s, lo, hi), stp = (en-st)/6., y = st + stp*.5, v = 0.;
  for(int i=0;i<6;i++){
    float yy = c.y - y, dl = min(h.y - r - abs(yy), 0.), cv = h.x - r + sqrt(max(0., r*r - dl*dl));
    vec2 ig = .5 + .5*erf2((c.x + vec2(-cv, cv))*(.7071068/s)); v += (ig.y-ig.x)*exp(-(y*y)/(2.*s*s))/(2.5066283*s)*stp; y += stp;
  }
  o = vec4(uSc*v*uS.y*uA, v*uS.y*uA);
}`;

export const custom = (body, many = 17) =>
  COMMON +
  `
uniform sampler2D uTex, uBack, uPa, uPb; uniform float uHas; uniform vec4 uV0, uV1, uV2, uV3, uV4, uV5, uX[${many}]; uniform mat4 uWm; uniform vec3 uEye;
${body}

void main(){ footprint(); float d; vec2 n; float c = shape(d, n)*uA, off = c > 0. ? 0. : 1.; if(off > .5 && fwidth(off) == 0.){ o = vec4(0.); return; } vec4 t = draw(p); o = c > 0. ? fogged(t*c) : vec4(0.); }`;

export const pass = (body) => `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 uv; out vec4 o; uniform sampler2D uTex, uFb, uPa, uPb; uniform sampler2DArray uHist; uniform float uHead, uDeep, uT; uniform vec2 uRes; uniform vec4 uV0, uV1, uV2, uV3, uX[17];
const vec2 ASP = vec2(16./9., 1.); const vec3 LUM = vec3(.2126, .7152, .0722);
vec3 img(vec2 q){ return texture(uTex, vec2(q.x, 1. - q.y)).rgb; }
vec4 img4(vec2 q){ return texture(uTex, vec2(q.x, 1. - q.y)); }
vec3 old(vec2 q){ return texture(uFb, vec2(q.x, 1. - q.y)).rgb; }
vec3 past(vec2 q, float k){ k = clamp(k, 0., uDeep - 2.); float a = floor(k); vec3 A = texture(uHist, vec3(q.x, 1. - q.y, mod(uHead - a + uDeep, uDeep))).rgb, B = texture(uHist, vec3(q.x, 1. - q.y, mod(uHead - a - 1. + uDeep, uDeep))).rgb; return pow(mix(A, B, k - a), vec3(2.2)); }
vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); }
vec3 kept(vec2 q, vec2 dx, vec2 dy){ return textureGrad(uPa, vec2(q.x, 1. - q.y), dx, dy).rgb; }
vec3 hue(vec3 c, float a){ const vec3 k = vec3(.57735); float s = sin(a), d = cos(a); return max(c*d + cross(k, c)*s + k*dot(k, c)*(1. - d), 0.); }
vec3 spec(float x){ return .5 + .5*cos(6.28318*(x + vec3(0., .33, .67))); }
float h12(vec2 q){ vec3 a = fract(vec3(q.xyx)*.1031); a += dot(a, a.yzx + 33.33); return fract((a.x+a.y)*a.z); }
float vn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h12(i),h12(i+vec2(1,0)),f.x), mix(h12(i+vec2(0,1)),h12(i+1.),f.x), f.y); }
float fbm(vec2 q){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a*vn(q); q = mat2(1.6,1.2,-1.2,1.6)*q + 7.3; a *= .5; } return s; }
${body}
void main(){ o = vec4(max(draw(vec2(uv.x, 1. - uv.y)), 0.), 1.); }`;

export const MIRROR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex; void main(){ o = vec4(pow(clamp(texture(uTex, vec2(uv.x, 1. - uv.y)).rgb, 0., 1.), vec3(1./2.2)), 1.); }`;

export const STORE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex; void main(){ o = vec4(pow(clamp(texture(uTex, uv).rgb, 0., 1.), vec3(1./2.2)), 1.); }`;

export const FSQ = `#version 300 es
layout(location=0) in vec2 a; out vec2 uv; void main(){ uv = a; gl_Position = vec4(a*2.-1., 0., 1.); }`;

export const ADD = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec3 uW;
void main(){ vec4 c = max(texture(uTex, uv), 0.); o = vec4(pow(c.rgb, vec3(2.2))*uW, c.a*uW.g); }`;

export const DOWN = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform float uFirst, uKnee;
vec3 s(vec2 d){ return max(texture(uTex, uv + d/vec2(textureSize(uTex,0))).rgb, 0.); }
void main(){
  vec3 c = s(vec2(0.))*4. + s(vec2(-1.))+s(vec2(1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.)); c /= 8.;
  if(uFirst > .5){ float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uKnee, uKnee+.6, l)*.9 + .1; }
  o = vec4(c, 1.);
}`;
export const UP = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex, uLow; uniform float uMix;
void main(){ vec2 h = 1./vec2(textureSize(uLow,0)); vec3 c = vec3(0.);
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) c += texture(uLow, uv + vec2(x,y)*h).rgb*((x==0?2.:1.)*(y==0?2.:1.)/16.);
  o = vec4(mix(texture(uTex, uv).rgb, c, uMix), 1.); }`;

export const POST = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D uTex, uBloom; uniform vec2 uRes;
uniform vec4 uA1;
uniform vec4 uA2;
uniform vec4 uA3;
uniform vec3 uLift, uGain;
uniform vec4 uA4;
uniform vec4 uA5;
float h(vec2 q){ vec3 a = fract(vec3(q.xyx)*.1031); a += dot(a, a.yzx + 33.33); return fract((a.x+a.y)*a.z); }
vec3 tone(vec3 c){ vec3 x = max(c, 0.); vec3 hi = .82 + .18*(1. - exp(-(x - .82)/.18*.75)); return mix(x, hi, step(.82, x)); }
void main(){
  vec2 q = vec2(uv.x, 1. - uv.y), c = q - uA4.xy; float asp = uRes.x/uRes.y; vec2 k = c*vec2(asp, 1.); float r2 = dot(k, k);
  q = uA4.xy + c*(1. + uA3.x*(r2 - .25 - .25*asp*asp));
  if(uA5.w != 0.){ q = .5 + (q - .5)*(1. - 2.4*abs(uA5.w)); vec2 d = vec2(cos(uA5.z), -sin(uA5.z)), e = (q - vec2(uA5.x, 1. - uA5.y))*vec2(asp, 1.); q += (e.x*d.y - e.y*d.x > 0. ? 1. : -1.)*uA5.w*d*vec2(1., asp); }
  vec2 s = c*r2*uA1.z; vec3 x;
  if(uA1.z > 0.) { x = vec3(0.); vec3 w = vec3(0.); for(int i=0;i<5;i++){ float f = float(i)/4.; vec3 m = vec3(max(1.-f*2.,0.), 1.-abs(f-.5)*2., max(f*2.-1.,0.)); x += texture(uTex, q + s*(f-.5)*2.).rgb*m; w += m; } x /= w; }
  else x = texture(uTex, q).rgb;
  x += texture(uBloom, q).rgb*uA1.y; x *= uA1.x;
  x *= 1. - uA1.w*smoothstep(.12, 1.25, r2);
  x = tone(x);
  x = pow(max(x, 0.), vec3(1./2.2));
  x = uLift + x*(uGain - uLift);
  x = (x - .5)*uA2.w + .5;
  float l = dot(x, vec3(.2126,.7152,.0722)); x = mix(vec3(l), x, uA2.z*(1. - uA4.z));
  vec2 g = gl_FragCoord.xy; float n = h(g + uA2.y*vec2(37.1, 17.7)) + h(g*1.01 + 91. + uA2.y*vec2(11.3, 53.9)) - 1.;
  x += n*uA2.x*(.35 + .65*(1. - abs(l*2. - 1.)));
  x = mix(x, 1. - x, uA3.w); x = mix(x, vec3(1.), uA3.y); x *= 1. - uA3.z;
  o = vec4(x + (h(g + 7.) - .5)/255., 1.);
}`;
