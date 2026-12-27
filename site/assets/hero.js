// Living-water hero: real ripples on the pool in a photograph, then a dive under the surface on scroll.
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

// Ripple simulation. R = height, G = previous height. The grid is taller than the photo, so rings look laid down in perspective.
const SIM = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uH; uniform vec2 uT; uniform vec4 uDrop; uniform float uAmt;
void main(){
  vec4 c = texture(uH, v);
  float s = texture(uH, v+vec2(uT.x,0.)).r + texture(uH, v-vec2(uT.x,0.)).r
          + texture(uH, v+vec2(0.,uT.y)).r + texture(uH, v-vec2(0.,uT.y)).r;
  float n = (s*.5 - c.g) * .982;
  vec2 d = (v-uDrop.xy)/uT; 
  n += uAmt * exp(-dot(d,d)/(uDrop.z*uDrop.z));
  o = vec4(n, c.r, 0., 1.);
}`;

const DRAW = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uImg, uMask, uH; uniform vec2 uRes, uT, uFocus; uniform float uTime, uDive, uAspect, uIn;
float caustic(vec2 p, float t){
  p = mod(p, 6.28318)-250.; vec2 i = p; float c = 1.; const float k = .005;
  for(int n=0;n<4;n++){ float q = t*(1.-(3.5/float(n+1)));
    i = p + vec2(cos(q-i.x)+sin(q+i.y), sin(q-i.y)+cos(q+i.x));
    c += 1./length(vec2(p.x/(sin(i.x+q)/k), p.y/(cos(i.y+q)/k))); }
  c = 1.17 - pow(c/4., 1.4); return min(pow(abs(c), 8.), 1.);
}
vec2 cover(vec2 s, float zoom){
  float ra = uRes.x/uRes.y; vec2 k = ra > uAspect ? vec2(1., uAspect/ra) : vec2(ra/uAspect, 1.);
  k /= zoom; vec2 f = clamp(uFocus, k*.5, 1.-k*.5); return f + (s-.5)*k;
}
void main(){
  vec2 s = vec2(v.x, 1.-v.y);                       // 0,0 = top left, like the photo
  float zoom = 1.04 + uDive*.55 + (1.-uIn)*.10;
  vec2 uv = cover(s, zoom);
  float m = texture(uMask, uv).r;
  float hx = texture(uH, uv+vec2(uT.x,0.)).r - texture(uH, uv-vec2(uT.x,0.)).r;
  float hy = texture(uH, uv+vec2(0.,uT.y)).r - texture(uH, uv-vec2(0.,uT.y)).r;
  float far = smoothstep(.5,.8,uv.y);
  vec2 amb = vec2(sin(uv.y*190.+uTime*1.5+sin(uv.x*22.+uTime*.6)*2.), cos(uv.x*46.-uTime*1.1+uv.y*120.)) * vec2(.0011,.0008)*(.35+far);
  vec2 g = vec2(hx,hy);
  vec3 col = texture(uImg, uv + (amb + g*.055)*m).rgb;
  float spec = clamp(dot(g, vec2(-.55,-.84))*5., -.35, 1.);
  col += spec*m*vec3(.62,.82,.95)*.75;
  col += caustic(uv*vec2(26.,60.), uTime*.55)*m*far*.09*vec3(.6,.95,1.);

  // the dive
  float w = sin(s.x*7.+uTime*1.3)*.012 + sin(s.x*17.-uTime*2.1)*.006 + sin(s.x*3.1+uTime*.7)*.018;
  float line = mix(1.16, -.22, smoothstep(.12,.86,uDive)) + w*(.6+uDive);
  float under = smoothstep(-.0015,.0015, s.y-line);
  if(under>0.){
    float d = clamp((s.y-line)*1.05,0.,1.);
    vec2 bend = vec2(sin(s.y*13.+uTime*1.2), cos(s.x*11.+uTime))*.012;
    vec3 r = texture(uImg, cover(s+bend, zoom*1.12)).rgb;
    vec3 deep = vec3(.024,.102,.18), mid = vec3(.05,.36,.52);
    vec3 u = r*vec3(.28,.66,.86)*.9 + mid*.30;
    float ray = pow(max(0., sin(s.x*9.+s.y*2.2+uTime*.35)*.5+.5), 5.)*.6 + pow(max(0., sin(s.x*21.-s.y*3.+uTime*.22)*.5+.5), 7.)*.4;
    u += ray*(1.-d)*.24*vec3(.55,.92,1.);
    u += caustic(s*vec2(uRes.x/uRes.y,1.)*7., uTime*.6)*(1.-d)*.22*vec3(.6,.95,1.);
    u = mix(u, deep, smoothstep(.0,.95,d*.75+uDive*uDive*.75));
    float men = exp(-abs(s.y-line)*70.);
    u += men*vec3(.55,.85,.95)*.55;
    col = mix(col, u, under);
  }
  col = mix(col, vec3(.024,.102,.18), smoothstep(.86,1.,uDive));
  float sh = smoothstep(.62,0.,s.y)*.30 + smoothstep(.75,0.,s.x)*.30*step(1.,uRes.x/uRes.y);
  col *= 1.-sh*(1.-smoothstep(.3,.7,uDive));
  o = vec4(col*uIn, 1.);
}`;

export function hero(canvas, { src, pools, aspect = 1.5, focus = [.5, .6], reduced = false }) {
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const canFloat = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  const prog = (fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
    return { p, u };
  };
  let sim, draw;
  try { sim = prog(SIM); draw = prog(DRAW); } catch (e) { console.warn('hero', e); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const tex = (w, h, fmt = gl.RGBA8, type = gl.UNSIGNED_BYTE, data = null) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (data instanceof Object && data) gl.texImage2D(gl.TEXTURE_2D, 0, fmt, gl.RGBA, type, data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, gl.RGBA, type, null);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    return t;
  };
  const W = 360, H = 620;
  const buf = [0, 1].map(() => {
    const t = tex(W, H, canFloat ? gl.RGBA16F : gl.RGBA8, canFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f };
  });
  // the water in the photo, as a soft mask
  const mc = document.createElement('canvas'); mc.width = 768; mc.height = 512;
  const mx = mc.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, 768, 512); mx.filter = 'blur(2px)';
  for (const { pts, a } of pools) {
    mx.fillStyle = `rgba(255,255,255,${a})`; mx.beginPath();
    pts.forEach(([x, y], i) => mx[i ? 'lineTo' : 'moveTo'](x * 768, y * 512)); mx.fill();
  }
  const mask = tex(0, 0, gl.RGBA8, gl.UNSIGNED_BYTE, mc);
  const st = { dive: 0, vis: true, ready: false, t0: 0, drops: [], cur: 0 };
  let img = null;
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => { img = tex(0, 0, gl.RGBA8, gl.UNSIGNED_BYTE, im); st.ready = true; st.t0 = performance.now(); canvas.classList.add('on'); kick(); };
  im.src = src;

  const size = () => {
    const d = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.4 : 1.6);
    const w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
  };
  const toImage = (x, y) => { // screen 0..1 to photo 0..1, matching cover() in the shader
    const ra = canvas.width / canvas.height, z = 1.04 + st.dive * .55;
    const k = (ra > aspect ? [1, aspect / ra] : [ra / aspect, 1]).map((n) => n / z);
    return [0, 1].map((i) => Math.min(Math.max(focus[i], k[i] / 2), 1 - k[i] / 2) + ([x, y][i] - .5) * k[i]);
  };
  const drop = (x, y, r = 5, a = .5) => { if (st.drops.length < 8) st.drops.push([x, y, r, a]); };
  let last = 0;
  const move = (e) => {
    const b = canvas.getBoundingClientRect(), n = performance.now(); if (n - last < 24) return; last = n;
    const [x, y] = toImage((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    drop(x, y, 4, e.type === 'pointerdown' ? .9 : .16);
  };
  const host = canvas.parentElement;
  host.addEventListener('pointermove', move, { passive: true }); host.addEventListener('pointerdown', move, { passive: true });

  let raf = 0, rain = 0;
  function frame(now) {
    raf = 0; if (!st.vis || !st.ready) return;
    size();
    const t = (now - st.t0) / 1000;
    if (t > rain) { rain = t + 1.1 + Math.random() * 1.6; drop(.25 + Math.random() * .6, .57 + Math.random() * .2, 4, .45); }
    if (canFloat) {
      gl.useProgram(sim.p); gl.viewport(0, 0, W, H); gl.activeTexture(gl.TEXTURE0);
      for (let i = 0; i < 2; i++) {
        const a = buf[st.cur], b = buf[1 - st.cur], d = st.drops.shift();
        gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.bindTexture(gl.TEXTURE_2D, a.t);
        gl.uniform1i(sim.u.uH, 0); gl.uniform2f(sim.u.uT, 1 / W, 1 / H);
        gl.uniform4f(sim.u.uDrop, d ? d[0] : 0, d ? d[1] : 0, d ? d[2] : 1, 0); gl.uniform1f(sim.u.uAmt, d ? d[3] : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3); st.cur = 1 - st.cur;
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(draw.p);
    [[img, 'uImg'], [mask, 'uMask'], [buf[st.cur].t, 'uH']].forEach(([x, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(draw.u[n], i); });
    gl.uniform2f(draw.u.uRes, canvas.width, canvas.height); gl.uniform2f(draw.u.uT, 1 / W, 1 / H); gl.uniform2f(draw.u.uFocus, ...focus);
    gl.uniform1f(draw.u.uTime, reduced ? 0 : t); gl.uniform1f(draw.u.uDive, st.dive); gl.uniform1f(draw.u.uAspect, aspect);
    const k = Math.min(1, t / 1.6); gl.uniform1f(draw.u.uIn, 1 - Math.pow(1 - k, 3));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!reduced || k < 1) kick();
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { st.vis = e.isIntersecting; if (st.vis) kick(); }).observe(canvas);
  addEventListener('resize', kick, { passive: true });
  return { set dive(v) { st.dive = v; kick(); }, drop };
}
