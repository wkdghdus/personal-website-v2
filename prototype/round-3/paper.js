// PROTOTYPE. One shader for paper, ink, window light, haze and film grain, so nothing sits "on top".
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uFront, uBack;
uniform vec2 uRes, uMouse;
uniform float uTime, uDay, uEdge, uCamF, uCamB;
out vec4 o;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s/.94; }

// ink creeps into the paper: low values only take in the thirstiest fibres
float soak(float a, vec2 P){ float t = fbm(P*.035)*.5 + n(P*.45)*.38; return smoothstep(t, t+.16, a); }
float wet(sampler2D s, vec2 uv){ vec4 t=texture(s,uv); return t.a*(1.-t.r); }
float bleed(sampler2D s, vec2 uv, float r){ float b=0.; for(int i=0;i<12;i++){ float k=float(i);
  vec2 d=vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/12.)*r; b+=wet(s,uv+d/uRes); } return b/12.; }

// diluted ink: pools at its rim, settles unevenly in the paper
float pool(sampler2D s, vec2 uv, vec2 P, float unit){
  vec4 t = texture(s,uv); float a = soak(t.a*step(.02,t.r)*smoothstep(0.,.5,t.r), P);
  float near = 0.; for(int i=0;i<10;i++){ float k=float(i); near += texture(s,uv+vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/10.)*11.*unit/uRes).a; }
  float rim = 1.-near/10.;
  return a*(.20 + .26*smoothstep(.35,.65,fbm(P*.022+4.)) + .30*rim + .16*(n(P*.5)-.5));
}

// one shaft of light from a high window, crossing the page as the day goes; leaves move in it
float shaft(vec2 p, float day, float t){
  float soft = mix(.055,.12,day);
  p.x += p.y*mix(.75,-.85,day);
  p.x -= mix(-.62,.22,day);
  vec2 lv = p*2.1 + vec2(sin(t*.13)*.12, cos(t*.10)*.10);
  float leaves = smoothstep(.48,.62, fbm(lv + .25*vec2(sin(t*.27+p.y*3.),cos(t*.21+p.x*2.))));
  float half_ = mix(.30,.44,sin(day*3.14159));
  float w = smoothstep(-half_-soft,-half_+soft,p.x)*smoothstep(half_+soft,half_-soft,p.x);
  return w*(1.-.80*leaves);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  float unit = uRes.y/1000.;
  vec2 c = (px-.5*uRes)/uRes.y;
  vec2 q = px/unit;
  // the drawing is never perfectly still: it re-settles a few times a second, by less than a line's width
  float beat = floor(uTime*3.2);
  vec2 uv = (px + (vec2(n(q*.018+beat*5.3), n(q*.018-beat*3.7+40.))-.5)*2.6*unit)/uRes;
  // the upper sheet ends at a slightly crooked, hand-cut edge
  float edge = uEdge + c.x*46. + (n(vec2(q.x*.012,3.))-.5)*7. + (n(vec2(q.x*.2,8.))-.5)*1.5 - q.y;
  float on = smoothstep(-.8,.8,edge);
  float a = soak(wet(uFront,uv), q+vec2(0.,uCamF));
  a = max(a, bleed(uFront,uv,7.*unit)*.10);
  float under = soak(wet(uBack,uv), q+vec2(900.,uCamB));
  float ghost = bleed(uBack,uv,11.*unit)*.34;
  float ink = mix(under, max(a, ghost), on);
  float thin = on>.5 ? pool(uFront,uv,q+vec2(0.,uCamF),unit) : pool(uBack,uv,q+vec2(900.,uCamB),unit);
  ink = max(ink, thin*.9);
  float shade = (1.-on)*(exp(min(edge,0.)/16.)*.22 + exp(min(edge,0.)/95.)*.30);
  float lip = on*exp(-max(edge,0.)/5.)*.05;
  vec2 P = q + mix(vec2(900.,uCamB), vec2(0.,uCamF), on);
  // paper, from cool morning to low evening
  float late = smoothstep(.45,1.,uDay), early = 1.-smoothstep(.0,.45,uDay);
  vec3 paper = vec3(.895,.903,.874);
  paper *= .985 + .03*fbm(P*.006) + .018*(n(P*vec2(.9,.22))-.5);
  paper += lip;
  float L = shaft(c + (uMouse-.5)*.05, uDay, uTime);
  vec3 sun = vec3(1.075,1.07,1.045);
  sun = mix(sun, vec3(1.045,1.085,1.09), early); sun = mix(sun, vec3(1.17,1.04,.80), late);
  vec3 dim = vec3(.77,.785,.78);
  dim = mix(dim, vec3(.655,.735,.775), early); dim = mix(dim, vec3(.63,.612,.635), late);
  vec3 lit = mix(dim, sun, L);
  vec3 col = paper*lit*(1.-shade);
  // the darkest black film can hold, a little lifted where the light falls
  vec3 black = vec3(.085,.095,.072) + .075*L*sun;
  col = mix(col, black, ink*.965);
  col *= 1.-.20*dot(c,c);
  float fr = floor(uTime*14.);
  vec2 g = px/max(1.,uRes.y/1000.);
  float grain = (n(g*.85+fr*17.3)+n(g*.55-fr*9.1)+h(px+fr))/3.-.5;
  float lum = dot(col,vec3(.3,.6,.1));
  col += grain*mix(.10,.15,1.-abs(lum*2.-1.));
  o = vec4(col,1.);
}`;

export function paper(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false });
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = (k) => gl.getUniformLocation(prog, k);
  const tex = [0, 1].map((i) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  });
  gl.uniform1i(u('uFront'), 0); gl.uniform1i(u('uBack'), 1);
  const loc = Object.fromEntries(['uRes', 'uMouse', 'uTime', 'uDay', 'uEdge', 'uCamF', 'uCamB'].map((k) => [k, u(k)]));
  return {
    upload(i, source) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); },
    render(v) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.uRes, canvas.width, canvas.height); gl.uniform2f(loc.uMouse, ...v.mouse);
      for (const k of ['Time', 'Day', 'Edge', 'CamF', 'CamB']) gl.uniform1f(loc['u' + k], v[k]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
