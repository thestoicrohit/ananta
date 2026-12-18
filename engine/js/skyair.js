// skyair.js — the air, the ground and the sky-river (Milky Way) of the Living Sky, painted by the
// graphics card. The band lies along the galaxy's true plane; its cloudiness is drawn, not photographed.
// With no WebGL the view keeps a plain night gradient (CSS) and everything else still works.
const FRAG = `precision highp float;
uniform vec2 res; uniform float F; uniform vec3 R, U, D, sun, gp, gc; uniform float clear;
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.1 + 3.7; a *= .5; } return s; }
void main(){
  vec2 p = (gl_FragCoord.xy - res * .5) / F; float r2 = dot(p,p), z = (4. - r2) / (4. + r2);
  vec3 d = normalize((R * p.x + U * p.y) * (1.+z) * .5 + D * z);
  float up = d.z, day = smoothstep(-.12, .12, sun.z), dusk = smoothstep(-.30, -.02, sun.z) * (1. - smoothstep(.05, .35, sun.z));
  vec3 night = mix(vec3(.070,.105,.185), vec3(.016,.026,.064), pow(max(up,0.), .5));
  vec3 blue = mix(vec3(.26,.42,.56), vec3(.055,.15,.32), pow(max(up,0.), .55));
  vec3 c = mix(night, blue, day);
  vec2 ha = normalize(d.xy + 1e-5), hs = normalize(sun.xy + 1e-5);
  c += dusk * exp(-abs(up) * 7.) * (.25 + .75 * pow(max(dot(ha,hs),0.), 3.)) * vec3(.62,.27,.12);
  c += dusk * exp(-abs(up - .18) * 6.) * vec3(.06,.02,.07);
  float b = dot(d, gp), l = dot(d, gc); vec3 q = vec3(l, dot(d, cross(gp, gc)), b + 9.);
  float n = fbm(q * 5.), w = .10 + .07 * max(l, 0.);
  float band = exp(-b*b/(w*w)) * (.35 + .65 * smoothstep(-1., 1., l)) * (.35 + 1.3 * n);
  float e = (b + .02 * sin(l * 9.)) / .035;
  band *= 1. - .62 * exp(-e*e) * smoothstep(.3, .62, fbm(q * 9. + 4.)) * smoothstep(-.3, .6, l);
  c += band * mix(vec3(.24,.30,.46), vec3(.46,.37,.31), max(l,0.)) * (1. - day);
  float s = max(dot(d, sun), 0.);
  c += pow(s, 900.) * vec3(1.,.9,.6) + pow(s, 60.) * vec3(.40,.26,.10) * (.35 + .65 * day);
  if (up < 0.) { // the ground: dark, but thin enough to see who waits below it
    vec3 gr = mix(vec3(.018,.028,.030), vec3(.060,.075,.062), day) * (1. + .5 * fbm(d * 14. + 20.));
    c = mix(gr, c, .10) + exp(up * 90.) * vec3(.10,.085,.05);
  } else c += exp(-up * 120.) * vec3(.14,.115,.07);
  float a = clear > .5 ? (up < 0. ? .62 : .38) : 1.;
  gl_FragColor = vec4(c * a, a);
}`;

export class Air {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    this.ok = false; if (!gl) return;
    const init = () => {
      try {
        const pr = gl.createProgram();
        for (const [type, src] of [[gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }"], [gl.FRAGMENT_SHADER, FRAG]]) {
          const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s);
        }
        gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
        gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one triangle over the whole view
        const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        this.u = {}; for (const k of ["res", "F", "R", "U", "D", "sun", "gp", "gc", "clear"]) this.u[k] = gl.getUniformLocation(pr, k);
        this.ok = true;
      } catch (e) { console.warn("sky shader:", e.message); }
    };
    init();
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.ok = false; });
    canvas.addEventListener("webglcontextrestored", init);
  }
  draw(w, hh, F, cam, sun, gp, gc, clear) {
    const gl = this.gl, u = this.u; gl.viewport(0, 0, w, hh);
    gl.uniform2f(u.res, w, hh); gl.uniform1f(u.F, F); gl.uniform1f(u.clear, clear ? 1 : 0);
    for (const [k, v] of [["R", cam.r], ["U", cam.u], ["D", cam.f], ["sun", sun], ["gp", gp], ["gc", gc]]) gl.uniform3f(u[k], v[0], v[1], v[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
