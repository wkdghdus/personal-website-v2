// PROTOTYPE. Plain book paper and the ink that sinks into it. Nothing here moves by itself.
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uInk;
uniform vec2 uRes;
uniform float uCam;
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

void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  float unit = uRes.y/1000.;
  vec2 uv = px/uRes;
  vec2 P = px/unit + vec2(0.,uCam); // a place on the page, so the paper travels with the drawing
  float ink = soak(wet(uInk,uv), P);
  ink = max(ink, bleed(uInk,uv,7.*unit)*.07);
  ink = max(ink, pool(uInk,uv,P,unit)*.9);
  vec3 paper = vec3(.929,.915,.877);
  float fibre = (n(P*vec2(.9,.25))-.5)*.010 + (n(P*vec2(.3,1.1)+50.)-.5)*.008;
  float tooth = (n(P*1.15)+n(P*.62+90.)-1.)*.022;
  paper += fibre + tooth + (fbm(P*.004)-.5)*.012;
  vec3 col = mix(paper, vec3(.105,.098,.086) + tooth*.8, ink*.965);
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
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const loc = Object.fromEntries(['uRes', 'uCam'].map((k) => [k, u(k)]));
  return (source, cam) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(loc.uRes, canvas.width, canvas.height); gl.uniform1f(loc.uCam, cam);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
