{
// Add a clip or screenshot by setting media to a file in assets/, e.g. media:'assets/kings-rift.mp4'
const games = [
  { t: "King's Rift", y: '2025', d: 'Unity game. Your most recent title, featured first.', tags: ['C#', 'Unity', 'Git'] },
  { t: 'Train Game', y: '2024', d: 'Unity game project.', tags: ['C#', 'Unity'] },
  { t: 'Tower Duels', y: '2023', d: 'Unity game with a CI/CD build pipeline.', tags: ['C#', 'Unity', 'CI/CD'] },
  { t: 'Prism', y: '2022', d: 'A game engine built on DirectX.', tags: ['C++', 'DirectX'], url: 'https://github.com/AntonioDrk/Prism' },
  { t: 'rust-vulk-engi', y: '2023', d: 'Vulkan renderer experiments in Rust.', tags: ['Rust', 'Vulkan'], url: 'https://github.com/AntonioDrk/rust-vulk-engi' },
  { t: 'LogicVR', y: '2023', d: 'VR puzzle sandbox where you solve problems with logic gates.', tags: ['C#', 'Unity', 'VR'], url: 'https://github.com/AntonioDrk/LogicVR' },
];
const web = [
  { t: 'ProductWatcher', y: '2026', d: 'Watches products and reports changes, with an AI layer.', tags: ['Python', 'Flask', 'React'] },
  { t: 'Open Chat', y: '2021', d: 'Self-hostable real-time chat app.', tags: ['Node.js', 'Socket.IO', 'MongoDB'], url: 'https://github.com/AntonioDrk/Open-Chat' },
  { t: 'WhiteboardFlow', y: '2025', d: 'Collaborative whiteboard app.', tags: ['TypeScript'] },
];
const jobs = [
  { r: 'Software Engineer', c: 'Microsoft', p: 'May 2024 – Present', b: ['Manage the Azure Core application stack for deployment, monitoring and troubleshooting.', 'Improve stability across Microsoft services.', 'On-call support for clients during failures.'] },
  { r: 'Full-Stack Web Developer', c: 'Auchan', p: 'Jan 2024 – Apr 2024', b: ['Designed and built the front end of a bulk ordering platform.', 'Built REST APIs connecting it to existing services.'] },
  { r: 'Full-Stack Web Developer', c: 'GambITDigital', p: 'Oct 2021 – Jan 2024', b: ['Built full-stack fintech products for digital loan origination.', 'Streamlined workflows and improved the user experience.', 'Shipped features for existing and new financial institutions.'] },
  { r: 'Junior Software Engineer', c: 'Wipro', p: 'Dec 2020 – Oct 2021', b: ['Built and maintained software for automotive systems.', 'Documented code and processes for the team.'] },
  { r: 'Software Engineering Intern', c: 'Wipro', p: 'Jun 2019 – Aug 2020', b: ['Built a self-driving RC car prototype in a small team.', 'Used computer vision and image processing for navigation.', 'Raspberry Pi as the hardware bridge: I²C sensors and Ethernet data transfer.'] },
];

const media = m => !m ? 'screenshot / clip'
  : /\.(mp4|webm)$/i.test(m) ? `<video src="${m}" autoplay muted loop playsinline></video>`
  : `<img src="${m}" alt="" loading="lazy">`;
const card = p => `<article class="card"><div class="thumb">${media(p.media)}</div><div class="body">
  <div class="head"><h3>${p.url ? `<a href="${p.url}">${p.t}</a>` : p.t}</h3><span class="yr">${p.y}</span></div>
  <p>${p.d}</p><div class="tags">${p.tags.map(x => `<span>${x}</span>`).join('')}</div></div></article>`;
document.getElementById('g-games').innerHTML = games.map(card).join('');
document.getElementById('g-web').innerHTML = web.map(card).join('');
document.getElementById('jobs').innerHTML = jobs.map(j => `<details><summary><b>${j.c}</b><span>${j.r} · ${j.p}</span></summary>
  <ul>${j.b.map(x => `<li>${x}</li>`).join('')}</ul></details>`).join('');

// Style switch
const root = document.documentElement;
const bp = document.getElementById('b-pixel'), bm = document.getElementById('b-minimal');
const sync = () => { const m = root.classList.contains('minimal'); bp.setAttribute('aria-pressed', !m); bm.setAttribute('aria-pressed', m); };
const setStyle = m => {
  root.classList.toggle('minimal', m);
  try { localStorage.setItem('style', m ? 'minimal' : 'pixel'); } catch (e) {}
  sync(); resize();
};
bp.onclick = () => setStyle(false);
bm.onclick = () => setStyle(true);
sync();

// Hero shader: dithered plasma (pixel) or contour lines (minimal), both follow the pointer
const cv = document.getElementById('gl');
const gl = cv.getContext('webgl');
let mx = .5, my = .5;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = 1 - (e.clientY - r.top) / r.height; });

var resize = () => {};
if (gl) {
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;
uniform vec2 R;uniform float T;uniform vec2 M;uniform float MODE;uniform vec3 BG,INK,ACC;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
float bayer(vec2 p){vec2 q=mod(p,4.);float x=q.x,y=q.y;
 float b=mod(x,2.)*2.+mod(y,2.)*3.-mod(x,2.)*mod(y,2.)*4.;
 float c=mod(floor(x/2.),2.)*2.+mod(floor(y/2.),2.)*3.-mod(floor(x/2.),2.)*mod(floor(y/2.),2.)*4.;
 return (b*4.+c)/16.;}
void main(){
 vec2 uv=gl_FragCoord.xy/R;vec2 a=vec2(R.x/R.y,1.);
 float d=distance(uv*a,M*a);
 if(MODE<.5){
  vec2 p=uv*a*3.;
  float v=fbm(p+vec2(T*.08,-T*.05)+fbm(p*.7-T*.04)*1.5);
  v+=.35*exp(-d*4.)-.25*uv.y-.15;
  float q=floor(v*4.+bayer(gl_FragCoord.xy))/4.;
  vec3 c=mix(BG,BG*1.9+vec3(.05,0.,.1),step(.25,q));
  c=mix(c,ACC*.55+BG*.45,step(.5,q));
  c=mix(c,ACC,step(.75,q));
  gl_FragColor=vec4(c,1.);
 }else{
  vec2 p=uv*a*2.2;
  float v=fbm(p+vec2(T*.03,T*.02))+.25*exp(-d*3.);
  float line=1.-smoothstep(0.,.06,abs(fract(v*14.)-.5));
  vec3 c=mix(BG,mix(INK,ACC,smoothstep(.2,.0,d)),line*(.25+.6*smoothstep(.45,.0,d)));
  gl_FragColor=vec4(c,1.);
 }
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pl = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(pl); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k);
  const rgb = v => { const el = document.createElement('i'); el.style.color = getComputedStyle(root).getPropertyValue(v); document.body.append(el); const m = getComputedStyle(el).color.match(/\d+/g).map(Number); el.remove(); return m.slice(0, 3).map(x => x / 255); };
  const draw = t => {
    gl.uniform2f(U('R'), cv.width, cv.height); gl.uniform1f(U('T'), reduce ? 8 : t / 1000);
    gl.uniform2f(U('M'), mx, my); gl.uniform1f(U('MODE'), root.classList.contains('minimal') ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  resize = () => {
    const r = cv.getBoundingClientRect();
    // pixel style renders at 1/5 resolution and is upscaled with nearest-neighbour for chunky pixels
    const s = root.classList.contains('minimal') ? Math.min(devicePixelRatio, 2) : 1 / 5;
    cv.width = Math.max(1, r.width * s | 0); cv.height = Math.max(1, r.height * s | 0);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform3fv(U('BG'), rgb('--bg')); gl.uniform3fv(U('INK'), rgb('--ink')); gl.uniform3fv(U('ACC'), rgb('--acc'));
    draw(performance.now());
  };
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
  const loop = t => { if (visible) draw(t); requestAnimationFrame(loop); };
  new ResizeObserver(() => resize()).observe(cv);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => resize());
  resize();
  if (!reduce) requestAnimationFrame(loop);
}
}
