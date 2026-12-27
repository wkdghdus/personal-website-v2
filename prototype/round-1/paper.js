// PROTOTYPE. One shader for paper, ink, window light, haze and film grain, so nothing sits "on top".
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uFront, uBack;
uniform vec2 uRes, uCam, uMouse;
uniform float uZoom, uTime, uDay, uLayers, uLift;
out vec4 o;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s/.94; }

// ink creeps into the paper: low values only take in the thirstiest fibres
float soak(float a, vec2 P){ float t = fbm(P*.035)*.5 + n(P*.45)*.38; return smoothstep(t, t+.16, a); }
float bleed(sampler2D s, vec2 uv, float r){ float b=0.; for(int i=0;i<12;i++){ float k=float(i);
  vec2 d=vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/12.)*r; b+=texture(s,uv+d/uRes).a; } return b/12.; }

// afternoon light through a window, with leaves somewhere outside it
float window(vec2 p, float day, float t){
  float soft = mix(.20,.34,day);
  p.x += p.y*mix(.55,-.75,day);
  p.x -= mix(-.55,.6,day);
  vec2 lv = p*1.7 + vec2(sin(t*.11)*.10, cos(t*.09)*.08);
  float leaves = smoothstep(.46,.72, fbm(lv + .22*vec2(sin(t*.23+p.y*3.),cos(t*.19+p.x*2.))));
  float w = smoothstep(-.62-soft,-.62+soft,p.x)*smoothstep(.62+soft,.62-soft,p.x);
  w *= 1.-.22*(1.-smoothstep(.0,soft*1.5,abs(p.x-.08)));
  return w*(1.-.75*leaves);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  float unit = uRes.y/1000.;
  vec2 c = (px-.5*uRes)/uRes.y;
  vec2 uv = px/uRes;
  vec2 P = uCam + (px-.5*uRes)/unit/uZoom;
  float ink, veil = 0., shade = 0.;
  if(uLayers < .5){
    ink = soak(texture(uFront,uv).a, P);
    ink = max(ink, bleed(uFront,uv,7.*unit)*.10);
  } else {
    float e = uLift;
    float an = e*.13; mat2 R = mat2(cos(an),-sin(an),sin(an),cos(an));
    vec2 f = R*(px-vec2(.0,uRes.y)) + vec2(0.,uRes.y) + vec2(0., e*uRes.y*1.35);
    float edge = uRes.y - f.y + (n(vec2(f.x*.012,3.))-.5)*5.*unit;
    float on = smoothstep(-1.,1.,edge);
    vec2 fu = f/uRes;
    float a = (fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.) ? soak(texture(uFront,fu).a, f/unit) : 0.;
    float under = soak(texture(uBack,uv).a, px/unit+900.);
    float ghost = bleed(uBack,uv,(9.+30.*e)*unit)*.30;
    ink = mix(under, max(a, ghost), on);
    veil = on;
    shade = (1.-on)*exp(edge/(70.*unit))*.30*smoothstep(0.,.06,e);
    P = mix(px/unit+900., f/unit, on);
  }
  // paper, from cool morning to low evening
  vec3 cool=vec3(.868,.888,.862), noon=vec3(.905,.908,.878), dusk=vec3(.800,.806,.762);
  vec3 paper = uDay<.5 ? mix(cool,noon,uDay*2.) : mix(noon,dusk,uDay*2.-1.);
  paper *= .985 + .03*fbm(P*.006) + .018*(n(P*vec2(.9,.22))-.5);
  paper += .012*veil;
  float L = window(c + (uMouse-.5)*.05, uDay, uTime);
  vec3 sun = mix(vec3(1.07,1.075,1.05), vec3(1.13,1.085,.985), smoothstep(.35,1.,uDay));
  vec3 lit = mix(vec3(.875,.89,.885)*mix(1.,.93,uDay), sun, L);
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
  const loc = Object.fromEntries(['uRes', 'uCam', 'uMouse', 'uZoom', 'uTime', 'uDay', 'uLayers', 'uLift'].map((k) => [k, u(k)]));
  return {
    upload(i, source) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); },
    render(v) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.uRes, canvas.width, canvas.height); gl.uniform2f(loc.uCam, ...v.cam); gl.uniform2f(loc.uMouse, ...v.mouse);
      for (const k of ['Zoom', 'Time', 'Day', 'Layers', 'Lift']) gl.uniform1f(loc['u' + k], v[k.toLowerCase()]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
