import { GLASS, PETAL } from './lake.js';

const DRAW = `
vec4 draw(vec2 q){
  vec3 o = uEye, d = normalize((uWm*vec4(q, 0., 1.)).xyz - o), c = vec3(0.); float px = uX[15].x, al = 0., T[6]; vec4 C[6];
  for(int i = 0; i < 6; i++){ vec4 K = uX[23 + i]; T[i] = -1.; if(K.x <= 0.) continue; vec3 m = uX[2*i].xyz; float f; C[i] = pane(i, m + (o - m)/K.x, d, px, f); if(f > 0.){ T[i] = f*K.x; C[i].rgb = mix(C[i].rgb*K.y, vec3(C[i].a), K.z); } }
  for(int k = 0; k < 6; k++){ int j = -1; float m = 0.; for(int i = 0; i < 6; i++) if(T[i] > m){ m = T[i]; j = i; } if(j < 0) break; c = c*(1. - C[j].a) + C[j].rgb; al += (1. - al)*C[j].a; T[j] = -1.; }
  return vec4(c, al);
}`;

export async function petals(S, { order = 40 } = {}) {
  const worlds = await S.image('assets/calm/worlds.jpg'),
    p = S.add({
      frag: GLASS + DRAW,
      many: 41,
      x: -1000,
      y: -1000,
      w: 3280,
      h: 2720,
      z: 0,
      order,
      vis: false,
      texs: [worlds, worlds],
    }),
    M = (p.more = new Float32Array(41 * 4));
  let any = false;
  return {
    p,
    set(L, { clock = 0, bent = 1, night = 0.45, light = 1.45 } = {}) {
      M.fill(0);
      any = false;
      L.forEach((o, i) => {
        if (!o || o.k <= 0) return;
        any = true;
        M.set([...o.at, 0.65, ...o.q], 8 * i);
        M.set([1, 0, 0, 2000], 4 * (35 + i));
        M.set([o.k, o.light ?? 1, o.white || 0, 0], 4 * (23 + i));
      });
      M.set([1, bent, light, clock, 1e6, 0, -1, night, 0, 0, 0, 0, 0, 1, 22, PETAL.thick], 48);
    },
    show(c) {
      p.vis = any;
      if (!any) return;
      M[60] = Math.tan((c.fov * Math.PI) / 360) / 360;
    },
  };
}
