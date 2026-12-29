'use client';

import { useEffect, useRef } from 'react';

const fragment = `
precision highp float;
uniform vec2 resolution, pointer;
uniform float time;

float hash(vec2 p) {
  vec3 v = fract(p.xyx * vec3(.1031, .1030, .0973));
  v += dot(v, v.yzx + 33.33);
  return fract((v.x + v.y) * v.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0., weight = .55;
  for (int i=0; i<4; i++) {
    sum += weight * noise2(p);
    p = mat2(1.62, 1.21, -1.21, 1.62) * p + 3.7;
    weight *= .46;
  }
  return sum;
}

void main() {
  vec2 p = (gl_FragCoord.xy - resolution * .5) / resolution.y;
  vec2 m = (pointer - .5) * vec2(resolution.x / resolution.y, 1.);
  vec2 delta = p-m;
  p += .32 * vec2(-delta.y, delta.x) * exp(-6.*dot(delta,delta));
  float t = time * .17;
  vec2 q = p * 2.2 + 7.3;
  vec2 warp = vec2(fbm(q + vec2(t,-.4*t)), fbm(q + vec2(4.1-t*.6, 8.2+t)));
  float density = fbm(q + 1.65*(warp-.5) + vec2(-.35*t,.5*t));
  float smoke = smoothstep(.27,.79,density);
  vec3 color = vec3(.039,.102,.184) + vec3(.14,.053,.20)*smoke
             + vec3(.085,.075,.10)*smoke*smoke;
  gl_FragColor = vec4(color,1.);
}`;

export function SmokeyBackground() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef([.5, .5]);
  useEffect(() => {
    const el = canvas.current!;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    let stop = () => {};
    function setup() {
      stop();
      if (!motion.matches) return;
      const gl = el.getContext('webgl', { alpha: false, antialias: false, depth: false });
      if (!gl || gl.isContextLost()) return;
      const program = gl.createProgram();
      const buffer = gl.createBuffer();
      const shaders: WebGLShader[] = [];
      let frame = 0, last = 0, elapsed = 0;
      const pos = [...pointer.current];
      function move(e: PointerEvent) {
        pointer.current = [e.clientX / innerWidth, 1 - e.clientY / innerHeight];
      }
      function pause() {
        cancelAnimationFrame(frame);
        frame = last = 0;
      }
      stop = () => {
        pause();
        el.hidden = true;
        window.removeEventListener('pointermove', move);
        document.removeEventListener('visibilitychange', visibility);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        shaders.forEach(shader => gl.deleteShader(shader));
      };
      function visibility() {
        pause();
        if (!document.hidden) frame = requestAnimationFrame(draw);
      }
      if (!program || !buffer) return stop();
      for (const [type, source] of [[gl.VERTEX_SHADER, 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type);
        if (!shader) return stop();
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return stop();
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return stop();
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
      const attr = gl.getAttribLocation(program, 'p');
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
      const size = gl.getUniformLocation(program, 'resolution');
      const time = gl.getUniformLocation(program, 'time');
      const mouse = gl.getUniformLocation(program, 'pointer');
      const draw = (now: number) => {
        const dt = last ? Math.min(100, now-last) : 0;
        last = now;
        elapsed += dt * .00055;
        const ratio = Math.min(devicePixelRatio, 1, 1280/innerWidth, 800/innerHeight);
        const w = Math.max(1, Math.round(innerWidth*ratio)), h = Math.max(1, Math.round(innerHeight*ratio));
        if (el.width !== w || el.height !== h) {
          el.width = w;
          el.height = h;
          gl.viewport(0,0,w,h);
          gl.uniform2f(size,w,h);
        }
        for (let i=0;i<2;i++) pos[i] += (pointer.current[i]-pos[i])*(1-Math.exp(-dt/180));
        gl.uniform2f(mouse,pos[0],pos[1]);
        gl.uniform1f(time,elapsed);
        gl.drawArrays(gl.TRIANGLES,0,3);
        el.hidden = false;
        frame = requestAnimationFrame(draw);
      }
      window.addEventListener('pointermove', move);
      document.addEventListener('visibilitychange', visibility);
      visibility();
    }
    function lost(e: Event) { e.preventDefault(); stop(); }
    el.addEventListener('webglcontextlost', lost);
    el.addEventListener('webglcontextrestored', setup);
    motion.addEventListener('change', setup);
    setup();
    return () => {
      stop();
      el.removeEventListener('webglcontextlost', lost);
      el.removeEventListener('webglcontextrestored', setup);
      motion.removeEventListener('change', setup);
    };
  }, []);
  return <canvas ref={canvas} hidden aria-hidden="true" className="fixed inset-0 -z-10 h-full w-full pointer-events-none" />;
}
