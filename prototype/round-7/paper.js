// PROTOTYPE. Plain book paper and the ink that sinks into it. Only the light moves by itself.
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uInk;
uniform vec2 uRes;
uniform float uCam, uDay, uTime;
out vec4 o;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s/.94; }

// ink creeps into the paper: low values only take in the thirstiest fibres
float soak(float a, vec2 P){ float t = fbm(P*.035)*.5 + n(P*.45)*.38; return smoothstep(t, t+.16, a); }
float wet(sampler2D s, vec2 uv){ vec4 t=texture(s,uv); return t.a*(1.-t.r); }
float bleed(sampler2D s, vec2 uv, float r){ float b=0.; for(int i=0;i<8;i++){ float k=float(i);
  vec2 d=vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/8.)*r; b+=wet(s,uv+d/uRes); } return b/8.; }

// diluted ink: pools at its rim, settles unevenly in the paper
float pool(sampler2D s, vec2 uv, vec2 P, float unit){
  vec4 t = texture(s,uv); float a = soak(t.a*step(.02,t.r)*smoothstep(0.,.5,t.r), P);
  if(a < .01) return 0.;
  float near = 0.; for(int i=0;i<10;i++){ float k=float(i); near += texture(s,uv+vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/10.)*11.*unit/uRes).a; }
  float rim = 1.-near/10.;
  return a*(.20 + .26*smoothstep(.35,.65,fbm(P*.022+4.)) + .30*rim + .16*(n(P*.5)-.5));
}

// Sun through a tree, from one fixed place just above the page and a little left of centre.
// Everything is laid out in angle and distance from that point, so spots grow and spread as they
// fall, and a small sway up in the branches becomes a wide sweep at the bottom of the page.
const vec2 SUN = vec2(-.24,-.74);
float spots(vec2 q, float soft, float seed, float t){
  vec2 cell = floor(q); float sum = 0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    vec2 c = cell+vec2(x,y);
    float a = h(c*.137+seed), b = h(c*.071+seed+3.7), d = h(c*.113+seed+8.1);
    vec2 own = vec2(sin(t*(.7+.6*a)+b*6.28), cos(t*(.5+.5*b)+a*6.28))*.10;
    float r = mix(.24,.58,b*b);
    sum += mix(.35,1.,d)*smoothstep(r+soft,r-soft,length(q-c-vec2(a,b)*.7-.15-own));
  }
  return sum;
}
float gust(float t){ return (n(vec2(t*.33,3.))-.5)*1.5 + (n(vec2(t*.95,9.))-.5)*.55; } // never repeats
vec2 sunlight(vec2 p, float day, float t){ // x: light on the paper, y: glare
  vec2 d = p-SUN; float r = length(d), th = atan(d.x,d.y), v = log(r);
  float g = gust(t);
  // the beam swings back and forth over the page with the scroll, and wanders on its own
  float aim = .27 + .42*sin(day*7.7-1.35) + .085*sin(t*.17) + .045*sin(t*.41+2.) + .035*g;
  float open = .27 + .12*sin(day*10.5+.4) + .055*sin(t*.23+1.) + .035*sin(t*.61);
  float ragged = (fbm(vec2(th*5.+g*.25, v*2.2+t*.05))-.5)*.34;
  float beam = smoothstep(open+.13, open-.13, abs(th-aim)+ragged);
  if(beam < .004) return vec2(0.);
  float gain = mix(1.45,.85, smoothstep(.12,.42,open)); // the same sun, squeezed or spread
  // branches at three heights, each carried a different distance by the same wind
  float bend = .022*sin(t*.8+v*5.+th*3.);
  vec2 q = vec2(th, v*.62);
  float far = spots((q+vec2(g*.050+bend, 0.))/.205, .20, 1.3, t);
  float mid = spots((q+vec2(g*.085+bend*1.5, g*.012))/.125, .13, 5.1, t);
  float near = spots((q+vec2(g*.130+bend*2.2, g*.02))/.074, .10, 9.7, t);
  // leaves crossing in front of them
  float leaf = fbm(vec2(th*8.+t*.13+g*1.1, v*5.5-t*.07));
  float bite = fbm(vec2(th*21.-g*2.2, v*13.+t*.16));
  float clear_ = smoothstep(.36,.55,leaf)*(.45+.55*smoothstep(.34,.52,bite));
  // long rays from the source, strongest near it
  float ray = n(vec2(th*17.+g*1.3+t*.05,1.))*n(vec2(th*39.-g*1.7,5.));
  float rays = smoothstep(.16,.62,ray)*exp(-1.15*(r-.24));
  float sum = beam*gain*(.13 + (.10+.90*clear_)*(far*.55+mid*.70+near*.45) + rays*.75 + .42*exp(-5.*(r-.24)));
  return vec2(1.-exp(-1.6*sum), smoothstep(1.25,2.6,sum) + .55*beam*rays*rays);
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
  float early = 1.-smoothstep(0.,.45,uDay), late = smoothstep(.45,1.,uDay);
  vec3 sun = mix(mix(vec3(1.10,1.09,1.05), vec3(1.085,1.095,1.085), early), vec3(1.14,1.05,.85), late);
  vec3 dim = mix(mix(vec3(.815,.815,.805), vec3(.765,.80,.82), early), vec3(.765,.735,.725), late);
  vec2 L = sunlight((px-.5*uRes)/uRes.y, uDay, uTime);
  paper *= mix(dim, sun, L.x);
  vec3 col = mix(paper, vec3(.105,.098,.086) + tooth*.8 + .035*L.x*sun, ink*.965);
  col += L.y*mix(vec3(.050,.048,.038), vec3(.075,.048,.012), late); // glare sits on ink and paper alike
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
  const loc = Object.fromEntries(['uRes', 'uCam', 'uDay', 'uTime'].map((k) => [k, u(k)]));
  return {
    ink(source) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); },
    light(cam, day, time) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.uRes, canvas.width, canvas.height);
      gl.uniform1f(loc.uCam, cam); gl.uniform1f(loc.uDay, day); gl.uniform1f(loc.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
