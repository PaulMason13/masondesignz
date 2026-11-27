/* Melt-style animated gradient for the hero chevron (WebGL, no libraries).
   Falls back to the CSS gradient on .portrait__mark if WebGL is unavailable. */
(function () {
  var canvas = document.getElementById('melt');
  if (!canvas) return;
  var gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) { canvas.remove(); return; }

  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision mediump float;',
    'uniform vec2 r;uniform float t;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);',
    ' return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*2.2;',
    ' vec2 q=vec2(fbm(p+vec2(0.,t*.05)),fbm(p+vec2(5.2,1.3)-t*.04));',
    ' vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*.06),fbm(p+3.*q+vec2(8.3,2.8)-t*.05));',
    ' float f=fbm(p+3.5*w);',
    ' vec3 c1=vec3(0.,.235,.522),c2=vec3(0.,.341,.741),c3=vec3(.184,.482,.878),c4=vec3(.62,.76,.933);',
    ' vec3 c=mix(c1,c2,smoothstep(.15,.5,f));',
    ' c=mix(c,c3,smoothstep(.45,.75,f+.25*w.x));',
    ' c=mix(c,c4,smoothstep(.72,.98,f+.2*q.y)*.85);',
    ' c+=vec3(.9,.95,1.)*pow(smoothstep(.8,1.,f+.15*w.y),3.)*.3;',
    ' c=mix(c,vec3(.83,.65,.22),pow(smoothstep(.78,1.,f+.3*q.x),2.)*.55);',
    ' c=mix(c,c1,.35*(1.-uv.y));',
    ' gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) { canvas.remove(); return; }
  var prog = gl.createProgram();
  gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't');

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var visible = true, raf = 0, start = performance.now(), offset = 12;

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    var hgt = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== hgt) { canvas.width = w; canvas.height = hgt; }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uR, canvas.width, canvas.height);
  }
  function draw(now) {
    gl.uniform1f(uT, offset + (now - start) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) { draw(now); raf = requestAnimationFrame(loop); }
  function play() {
    if (reduce) { size(); draw(start); return; }
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function pause() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  size();
  canvas.classList.add('is-live');
  window.addEventListener('resize', function () { size(); if (reduce) draw(start); });
  document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting; visible ? play() : pause();
    }).observe(canvas);
  }
  play();
})();
