export const BACKWARD = `
vec3 draw(vec2 p){
  float a = uV0.x; vec3 o = img(p); if(a <= .001) return o; float to = length((p - uV1.xy)*vec2(1.7778, 1.)), top = max(o.r, max(o.g, o.b)), low = min(o.r, min(o.g, o.b));
  bool heart = to < .055 && o.r > .22 && o.g < o.r*.35 && o.b < o.r*.35, ours = to < uV2.x && top > .09 && low < top*.5 && o.g > .8*min(o.r, o.b) && o.g < 1.25*max(o.r, o.b); if(heart || ours) return o;
  float k = floor(uV0.y*30.), row = floor(p.y*240.), y = p.y*uV0.w + uV0.z, b = abs(fract(y) - .5)*2., wide = .20 + .16*h12(vec2(floor(y), 5.)), bar = smoothstep(wide, wide*.40, b), by = smoothstep(wide*3., wide*.4, b), calm = smoothstep(uV1.z*.55, uV1.z, to);
  float w = vn(vec2(row*.19, k*2.3)) - .5, j = h12(vec2(row, k)) - .5; vec2 q = vec2(p.x + a*calm*(by*by*(.22*w + .04*j) + .004*j), p.y + a*.0012*(mod(k, 2.)*2. - 1.));
  float l = dot(img(q), vec3(.42, .44, .14)), m = dot(img(q + vec2(.0030*a, 0.)), vec3(.42, .44, .14)); vec3 c = vec3(mix(l, m, .7), l, l); c = uV2.y*(1. - exp(-1.25*c/uV2.y))*vec3(.90, 1.03, 1.10); c *= 1. - .22*mod(row, 2.)*(1. - bar);
  float s = h12(vec2(floor(p.x*58. + h12(vec2(row, k))*50.), row + k*7.)), n = calm*max(bar*.55, uV1.w*.10); c = mix(c, vec3(.35, .41, .44)*(.35 + .9*h12(vec2(row, k + 9.))), step(1. - n, s)); c *= 1. - .75*step(1. - n*.45, h12(vec2(s*91., row + k)))*calm;
  return mix(o, c, a);
}`;
