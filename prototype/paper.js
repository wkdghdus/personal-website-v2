// PROTOTYPE. Plain book paper and the ink that sinks into it. Only the light moves by itself.
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const NOISE = `const vec2 SUN = vec2(-.24,-.74);
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float cell(vec2 i){ return h(i-1024.*trunc(i/1024.)); } // h() runs out of digits far down a long page, so the grain repeats
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(cell(i),cell(i+vec2(1,0)),f.x), mix(cell(i+vec2(0,1)),cell(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s/.94; }`;

const LIGHT = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDay, uTime;
out vec4 o;
${NOISE}
// Sun through a tree, from one fixed place just above the page and a little left of centre.
// Everything is laid out in angle and distance from that point, so spots grow and spread as they
// fall, and a small sway up in the branches travels further by the bottom of the page.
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
  // one slow passage from left to right over the whole page; the breeze only rocks it a little
  float aim = mix(-.10,.60,smoothstep(0.,1.,day)) + .030*sin(t*.16) + .018*sin(t*.37+2.) + .018*g;
  float open = .43 + .06*sin(day*6.+.4) + .035*sin(t*.19+1.);
  // no edge anywhere: light thins out as it leaves the middle, unevenly, the way haze carries it
  float off = (th-aim)/open + (fbm(vec2(th*2.2+g*.12, v*1.5+t*.03))-.5)*.95;
  float spread = exp(-off*off*1.15);
  float haze = exp(-off*off*.28)*exp(-.75*(r-.24));
  // branches at three heights, each carried a different distance by the same wind
  float bend = .022*sin(t*.8+v*5.+th*3.);
  float cloud = smoothstep(.62,.25, n(vec2(t*.060,21.))); // 0 clear, 1 thin cloud over the sun
  float blur = .035*smoothstep(.3,1.3,r) + .035*cloud; // softer the further it falls, and under cloud
  vec2 q = vec2(th, v*.62);
  float far = spots((q+vec2(g*.050+bend, 0.))/.215, .21+blur, 1.3, t);
  float mid = spots((q+vec2(g*.085+bend*1.5, g*.012))/.130, .135+blur, 5.1, t);
  float near = spots((q+vec2(g*.120+bend*2.2, g*.02))/.078, .105+blur, 9.7, t);
  // leaves crossing in front of them
  float leaf = fbm(vec2(th*7.+t*.11+g*.9, v*5.-t*.06));
  float bite = fbm(vec2(th*17.-g*1.8, v*11.+t*.13));
  float clear_ = smoothstep(.36,.54,leaf)*(.45+.55*smoothstep(.35,.52,bite));
  // some of it comes back off the ground: large, faint, drifting the other way
  vec2 e = p-vec2(.95-day*.5,.92); float er = length(e);
  float back = spots(vec2(atan(e.x,-e.y)-g*.07, log(er)*.6)/.27, .36, 3.3, t*.7)
             * smoothstep(.36,.62,fbm(p*2.4+vec2(-t*.05,g*.3+4.)))*exp(-1.3*er);
  float sum = spread*(.10 + (.06+.94*clear_)*(far*.78+mid*.95+near*.62)) + haze*.13 + back*.42
            + .30*exp(-3.2*length(d*vec2(.8,1.)));
  sum *= mix(1.,.80,cloud) * (1.+.35*sin(day*3.14159)); // and a little stronger through the middle of the page
  return vec2(1.-exp(-1.45*sum), smoothstep(1.15,2.5,sum)*.9 + .06*haze);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  vec2 L = sunlight((px-.5*uRes)/uRes.y, uDay, uTime);
  o = vec4(L.x, L.y/1.5, 0., 1.);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uInk, uLight, uPress;
uniform vec4 uBox; // where the pressed lettering lies on the page: left, top, width, height
uniform vec2 uRes;
uniform float uCam, uDay, uWave; // uWave: how far ink strays with the sheet, less for long reading
out vec4 o;
${NOISE}
// ink creeps into the paper: low values only take in the thirstiest fibres
float soak(float a, vec2 P){ if(a < .004) return 0.; float t = fbm(P*.035)*.5 + n(P*.45)*.38; return smoothstep(t, t+.16, a); }
float wet(sampler2D s, vec2 uv){ vec4 t=texture(s,uv); return t.a*(1.-t.r)*(1.-t.b); }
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

// the surface of the sheet: fine tooth, and longer fibres lying across it
float surface(vec2 P){ return n(P*.62)*.55 + n(P*1.25+31.)*.30 + n(P*vec2(.13,.62)+7.)*.45; }
// how far the sheet has been pushed down here, with the soft shoulder that thick paper leaves
float dent(vec2 P){ float s=0.; for(int i=0;i<10;i++){ float k=float(i);
  s += texture(uPress,(P+vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/10.)*1.1-uBox.xy)/uBox.zw).a; } return s/10.; }
vec2 lightAt(vec2 uv){ return texture(uLight, uv).rg*vec2(1.,1.5); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  float unit = uRes.y/1000.;
  vec2 uv = px/uRes;
  vec2 P = px/unit + vec2(0.,uCam); // a place on the page, so the paper travels with the drawing
  float sheet = fbm(P*.0040), grain = surface(P); // the sheet never lies quite flat
  // the drawing lies on that same uneven sheet, and its edges catch on the grain
  vec2 iuv = uv + (vec2(sheet-.5, fbm(P*.0040+17.)-.5)*7. + (vec2(n(P*.35),n(P*.35+60.))-.5)*1.3)*uWave*unit/uRes;
  float ink = soak(wet(uInk,iuv), P);
  ink = max(ink, bleed(uInk,iuv,7.*unit)*.07);
  ink = max(ink, pool(uInk,iuv,P,unit)*.9);
  ink *= 1. - .30*smoothstep(.62,1.02,grain); // the pen skips over the raised fibres
  vec4 type = texture(uInk,uv); ink = max(ink, type.a*type.b); // small type is set in metal: clean, only lit
  vec3 paper = vec3(.929,.915,.877);
  float fibre = (n(P*vec2(.9,.25))-.5)*.010 + (n(P*vec2(.3,1.1)+50.)-.5)*.008;
  float tooth = (n(P*1.15)+n(P*.62+90.)-1.)*.022;
  paper += fibre + tooth + (fbm(P*.004)-.5)*.012;
  float early = 1.-smoothstep(0.,.45,uDay), late = smoothstep(.45,1.,uDay);
  vec3 sun = mix(mix(vec3(1.125,1.105,1.060), vec3(1.105,1.105,1.085), early), vec3(1.16,1.05,.83), late);
  vec3 sky = mix(mix(vec3(.800,.812,.825), vec3(.755,.795,.830), early), vec3(.750,.728,.742), late);
  // light rakes across the sheet from the sun, so the paper's own relief shows in it
  vec2 c = (px-.5*uRes)/uRes.y, rake = normalize(c-SUN);
  float slope = fbm(P*.0040+rake*.16)-sheet;
  float relief = surface(P+rake*.8)-surface(P-rake*.8);
  // a patch of sun bends where the paper rises and falls beneath it
  vec2 luv = gl_FragCoord.xy/uRes + vec2(slope, .6*(sheet-.5))*vec2(uRes.y/uRes.x,1.)*.030;
  vec2 L = lightAt(luv);
  // sunlight sinks into the fibres and comes up again nearby
  float around = 0.;
  for(int i=0;i<5;i++){ float k=float(i); around += textureLod(uLight, luv+vec2(cos(k*1.257),sin(k*1.257))*vec2(uRes.y/uRes.x,1.)*.022, 3.5).r; }
  float lit = L.x + (1.-L.x)*around*.2*.12;
  vec3 light = mix(sky, sun, lit);
  light *= mix(vec3(1.), vec3(1.022,1.002,.972), 4.*lit*(1.-lit)*.6); // the half-lit edge runs warm
  light *= 1. + relief*mix(.022,.105,L.x) + slope*mix(.03,.10,L.x);
  vec2 b = (P-uBox.xy)/uBox.zw;
  if(b.x > 0. && b.y > 0. && b.x < 1. && b.y < 1.){ // the wall nearest the sun falls in shade, the far one catches it
    float wall = dent(P+rake*1.3)-dent(P-rake*1.3);
    light *= 1. - wall*mix(.16,.24,L.x) - dent(P)*.035;
  }
  // ink is a stain in the paper, so one light falls on both; sun shows through it, warm
  vec3 stain = (vec3(.122,.113,.100) + (tooth+fibre)*1.2) * mix(vec3(1.), vec3(2.05,1.90,1.66), lit);
  stain *= 1. + relief*mix(.12,.45,L.x);
  vec3 col = mix(paper, stain, ink*.965) * light;
  col += L.y*mix(vec3(.046,.042,.028), vec3(.070,.044,.010), late); // glare sits on ink and paper alike
  col = mix(col, 1.-exp(-(col-.90)/.10)*.10, step(.90,col)); // the brightest paper rolls off, never clips
  o = vec4(col,1.);
}`;

const LIGHT_SCALE = 3; // the light is soft enough to work out at a third of the size

export function paper(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const program = (frag, names) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    return { p, at: Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(p, k)])) };
  };
  const texture = (unit) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const sun = program(LIGHT, ['uRes', 'uDay', 'uTime']);
  const sheet = program(FRAG, ['uRes', 'uCam', 'uDay', 'uWave', 'uInk', 'uLight', 'uPress', 'uBox']);
  gl.useProgram(sheet.p); gl.uniform1i(sheet.at.uInk, 0); gl.uniform1i(sheet.at.uLight, 1); gl.uniform1i(sheet.at.uPress, 2);
  texture(0); texture(2);
  const glow = texture(1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, glow, 0);
  let w = 0, h = 0;
  return {
    ink(source) { gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); },
    press(source, box) {
      gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.useProgram(sheet.p); gl.uniform4f(sheet.at.uBox, ...box);
    },
    light(cam, day, time, wave) {
      const W = Math.ceil(canvas.width / LIGHT_SCALE), H = Math.ceil(canvas.height / LIGHT_SCALE);
      if (W !== w || H !== h) { [w, h] = [W, H]; gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, w, h);
      gl.useProgram(sun.p); gl.uniform2f(sun.at.uRes, w, h); gl.uniform1f(sun.at.uDay, day); gl.uniform1f(sun.at.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE1); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(sheet.p); gl.uniform2f(sheet.at.uRes, canvas.width, canvas.height); gl.uniform1f(sheet.at.uCam, cam); gl.uniform1f(sheet.at.uDay, day); gl.uniform1f(sheet.at.uWave, wave);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
