"use client";

import { useEffect, useRef } from "react";

export const LIGHTNING_PATH =
  "M67.4992 52.5H89.2342C89.9555 52.4995 90.6616 52.707 91.268 53.0976C91.8743 53.4883 92.3551 54.0456 92.6528 54.7026C92.9504 55.3596 93.0523 56.0885 92.9461 56.802C92.8399 57.5154 92.5302 58.1831 92.0542 58.725L44.9992 112.5L52.4992 67.5H30.7642C30.0422 67.502 29.3351 67.2955 28.7276 66.9054C28.1201 66.5153 27.6382 65.9582 27.3396 65.3008C27.041 64.6435 26.9386 63.914 27.0445 63.1999C27.1504 62.4857 27.4602 61.8174 27.9367 61.275L74.9992 7.5L67.4992 52.5Z";
const MAX_WAVES = 8;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export default function Liquid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      fallbackRef.current?.classList.remove("hidden");
      return;
    }

    const vertex = compileShader(
      gl,
      gl.VERTEX_SHADER,
      `
      attribute vec2 a_position;
      void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
    `,
    );
    const fragment = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
      precision highp float;
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform float u_level;
      uniform vec4 u_waves[${MAX_WAVES}];
      uniform sampler2D u_icon;

      float icon(vec2 point) {
        vec2 uv = point / 0.64 + 0.5;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
        return texture2D(u_icon, uv).a;
      }

      void main() {
        vec2 point = (gl_FragCoord.xy - u_resolution * 0.5) / min(u_resolution.x, u_resolution.y);
        float distanceFromCenter = length(point);
        vec2 direction = point / max(distanceFromCenter, 0.0001);
        float waveField = 0.0;
        float refraction = 0.0;
        float rim = 0.0;

        for (int i = 0; i < ${MAX_WAVES}; i++) {
          vec4 wave = u_waves[i];
          float distanceToWave = distanceFromCenter - wave.x;
          float width = 0.024 + wave.z * 0.014;
          float crest = exp(-pow(distanceToWave / width, 2.0)) * wave.y;
          float trough = exp(-pow((distanceToWave - width * 1.25) / (width * 1.7), 2.0)) * wave.y;
          waveField += crest;
          refraction += (crest - trough * 0.48) * 0.045;
          rim += crest * (1.0 - wave.z * 0.65);
        }

        float audible = smoothstep(0.0, 0.025, u_level);
        float pull = clamp(refraction * 0.8, -0.05, 0.05);
        vec2 tangent = vec2(-direction.y, direction.x);
        float flow = sin(atan(point.y, point.x) * 3.0 - u_time * 1.4) * clamp(waveField, 0.0, 1.0) * 0.012;
        vec2 bentPoint = point - direction * pull + tangent * flow;
        float base = icon(bentPoint);
        float outer = max(max(icon(bentPoint + vec2(0.025, 0.0)), icon(bentPoint - vec2(0.025, 0.0))),
                          max(icon(bentPoint + vec2(0.0, 0.025)), icon(bentPoint - vec2(0.0, 0.025))));
        float inner = min(min(icon(bentPoint + vec2(0.008, 0.0)), icon(bentPoint - vec2(0.008, 0.0))),
                          min(icon(bentPoint + vec2(0.0, 0.008)), icon(bentPoint - vec2(0.0, 0.008))));
        float edge = clamp(outer - inner, 0.0, 1.0);
        float contact = clamp(waveField * (base * 0.4 + edge * 2.6), 0.0, 1.0) * audible;

        vec3 paper = vec3(1.0);
        vec3 ink = vec3(0.012, 0.055, 0.095);
        vec3 shadedInk = ink + vec3(0.008, 0.035, 0.055) * (0.5 + 0.5 * sin(point.y * 12.0 + u_time * 0.7));
        vec3 color = mix(paper, shadedInk, base);

        vec2 dispersion = direction * (0.006 + refraction * 0.45);
        float cyanEdge = max(0.0, icon(bentPoint + dispersion) - icon(bentPoint - dispersion));
        float pinkEdge = max(0.0, icon(bentPoint - dispersion) - icon(bentPoint + dispersion));
        vec3 cyan = vec3(0.0, 0.92, 1.0);
        vec3 pink = vec3(1.0, 0.0, 0.43);
        vec3 yellow = vec3(1.0, 0.85, 0.0);
        color = mix(color, cyan, clamp(edge * contact * 1.3 + cyanEdge * rim * 2.0 * audible, 0.0, 0.95));
        color = mix(color, pink, clamp(pinkEdge * rim * audible * 2.4, 0.0, 0.95));
        color = mix(color, yellow, clamp(pinkEdge * rim * audible * 0.4, 0.0, 0.4));
        float highlight = pow(max(0.0, sin(atan(point.y, point.x) * 3.0 - u_time)), 14.0);
        color = mix(color, paper, clamp(edge * contact * highlight * 0.8, 0.0, 0.8));
        gl_FragColor = vec4(color, 1.0);
      }
    `,
    );

    if (!vertex || !fragment) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      fallbackRef.current?.classList.remove("hidden");
      return;
    }
    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      fallbackRef.current?.classList.remove("hidden");
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      fallbackRef.current?.classList.remove("hidden");
      return;
    }

    const buffer = gl.createBuffer();
    const texture = gl.createTexture();
    const mask = document.createElement("canvas");
    mask.width = 256;
    mask.height = 256;
    const maskContext = mask.getContext("2d");
    if (!buffer || !texture || !maskContext) {
      if (buffer) gl.deleteBuffer(buffer);
      if (texture) gl.deleteTexture(texture);
      gl.deleteProgram(program);
      fallbackRef.current?.classList.remove("hidden");
      return;
    }
    maskContext.scale(256 / 120, 256 / 120);
    maskContext.fillStyle = "#fff";
    maskContext.fill(new Path2D(LIGHTNING_PATH));
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(gl.getUniformLocation(program, "u_icon"), 0);
    const resolution = gl.getUniformLocation(program, "u_resolution");
    const time = gl.getUniformLocation(program, "u_time");
    const sound = gl.getUniformLocation(program, "u_level");
    const waveLocation = gl.getUniformLocation(program, "u_waves");
    const waveData = new Float32Array(MAX_WAVES * 4);
    const waves: { age: number; strength: number }[] = [];
    const screen = canvas.closest("main");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previousTime: number | null = null;
    let lastWave = -Infinity;
    let elapsed = 0;

    function resize() {
      if (!gl || !canvas) return;
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(bounds.width * ratio));
      const height = Math.max(1, Math.round(bounds.height * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolution, width, height);
    }

    function render(timestamp: number) {
      if (!gl) return;
      const delta =
        previousTime === null
          ? 0
          : Math.min(Math.max(timestamp - previousTime, 0), 50) / 1000;
      previousTime = timestamp;
      const level = Math.max(
        0,
        Math.min(
          1,
          Number(screen?.style.getPropertyValue("--voice-level")) || 0,
        ),
      );
      if (!reducedMotion.matches) {
        elapsed += delta;
        if (level > 0.025 && timestamp - lastWave >= 580 - level * 390) {
          if (waves.length >= MAX_WAVES) waves.shift();
          waves.push({ age: 0, strength: 0.35 + level * 0.65 });
          lastWave = timestamp;
        }
        waves.forEach((wave) => {
          wave.age += delta;
        });
        while (waves.length && waves[0].age >= 2.2) waves.shift();
      } else {
        waves.length = 0;
      }
      waveData.fill(0);
      waves.forEach((wave, index) => {
        const progress = Math.min(1, wave.age / 2.2);
        waveData[index * 4] = wave.age * (0.23 + wave.strength * 0.1);
        waveData[index * 4 + 1] = wave.strength * (1 - progress);
        waveData[index * 4 + 2] = progress;
      });
      gl.uniform1f(time, elapsed);
      gl.uniform1f(sound, level);
      gl.uniform4fv(waveLocation, waveData);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reducedMotion.matches) frame = requestAnimationFrame(render);
    }

    function redraw() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    }
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion.matches) redraw();
    });
    const levelObserver = new MutationObserver(() => {
      if (reducedMotion.matches) redraw();
    });
    resize();
    resizeObserver.observe(canvas);
    if (screen)
      levelObserver.observe(screen, {
        attributes: true,
        attributeFilter: ["style"],
      });
    reducedMotion.addEventListener("change", redraw);
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      levelObserver.disconnect();
      reducedMotion.removeEventListener("change", redraw);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-white">
      <canvas
        ref={canvasRef}
        className="liquid-canvas absolute inset-0 h-full w-full"
        aria-hidden="true"
      />
      <svg
        ref={fallbackRef}
        className="absolute top-1/2 left-1/2 hidden w-[62%] -translate-x-1/2 -translate-y-1/2"
        viewBox="0 0 120 120"
        aria-hidden="true"
      >
        <path d={LIGHTNING_PATH} fill="#031729" />
      </svg>
    </div>
  );
}
