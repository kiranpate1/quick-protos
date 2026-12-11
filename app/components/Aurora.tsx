"use client";
import { useEffect, useRef } from "react";

const AURORA_BASE_BAND_COUNT = 8;
const AURORA_BAND_COUNT = 12;
const AURORA_BASE_FULL_LEVEL = 1 / 1.7;

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string,
) {
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

export default function Aurora({ light = false }: { light?: boolean }) {
  const auroraCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = auroraCanvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });

    if (!gl) return;

    const vertexSource = `
      attribute vec2 a_position;

      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fragmentSource = `
      precision highp float;

      uniform vec2 u_resolution;
      uniform float u_time;
      uniform float u_level;
      uniform float u_light;
      uniform vec4 u_geometry[${AURORA_BAND_COUNT}];
      uniform vec4 u_bands[${AURORA_BAND_COUNT}];

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;

        vec3 greenBody = vec3(0.384, 1.0, 0.0);
        vec3 greenCore = vec3(0.73, 1.0, 0.26);
        vec3 magentaEdge = vec3(1.0, 0.15, 0.78);
        vec3 violetHaze = vec3(0.57, 0.42, 0.95);

        float curtain = 0.0;
        float fringe = 0.0;
        float haze = 0.0;
        vec3 color = vec3(0.0);
        vec3 lightColor = vec3(0.0);
        float lightWeight = 0.0;
        float t = u_time * mix(0.34, 0.45, u_light);
        float globalEdgeMask =
          smoothstep(-0.2, 0.03, uv.x) * (1.0 - smoothstep(0.97, 1.2, uv.x));

        for (int i = 0; i < ${AURORA_BAND_COUNT}; i++) {
          vec2 center = u_geometry[i].xy;
          vec2 velocity = u_geometry[i].zw;
          float span = u_bands[i].x;
          float height = u_bands[i].y;
          float strength = u_bands[i].z;
          float reveal = u_bands[i].w;
          span *= mix(0.65, 1.0, reveal) * mix(1.0, 1.4, u_light);
          height *= mix(0.3, 1.0, reveal);
          strength *= 1.0 + 0.35 * smoothstep(0.6, 1.0, u_level);

          // Local horizontal domain for this curtain section.
          float localX = (uv.x - center.x) / max(span, 0.001);
          float horizontal = exp(-pow(localX * 0.95, 2.0));
          float direction = step(0.5, hash(center + vec2(float(i), 4.7)));
          float drawOrigin = mix(-0.25, 0.25, direction);
          float drawPosition = abs(localX - drawOrigin) * 0.5;
          float drawHead = reveal - 0.08;
          float drawMask = 1.0 - smoothstep(drawHead - 0.1, drawHead + 0.02, drawPosition);
          horizontal *= drawMask;

          // Snaking edge with per-band random frequency/amplitude so each
          // curtain section bends a bit differently.
          vec2 bandSeed = center * 13.0 + velocity;
          float bendPhase = hash(bandSeed + vec2(float(i) * 0.77, 5.1)) * 6.28318;
          float bendFreqA = 0.95 + hash(bandSeed + vec2(float(i) * 0.93, 1.7)) * 2.2;
          float bendFreqB = 1.8 + hash(bandSeed + vec2(float(i) * 0.61, 2.9)) * 3.4;
          float bendAmp = 0.01 + hash(bandSeed + vec2(float(i) * 1.13, 7.3)) * 0.02;
          float undulation =
            sin((uv.x * bendFreqA + t * (0.35 + velocity.x * 0.45) + bendPhase) * 6.28318) * bendAmp +
            sin((uv.x * bendFreqB - t * (0.24 + velocity.y * 0.42) - bendPhase * 0.7) * 6.28318) * (bendAmp * 0.55);
          float drift = sin(t * 0.8 + bendPhase * 0.6) * 0.01;
          float flutter = sin(uv.x * 17.0 + t * (2.1 + velocity.x) + bendPhase) *
            sin(uv.x * 5.0 - t * 1.3 + bendPhase * 0.5) *
            (0.002 + 0.004 * u_level + 0.008 * (1.0 - reveal)) * reveal * mix(1.0, 1.3, u_light);
          float edgeY = center.y + undulation;
          edgeY += drift + flutter;
          float dy = uv.y - edgeY;

          // Sharp boundary at the lower edge, then soft fade upward.
          float aboveEdge = smoothstep(-0.01, 0.018, dy);
          float bodyFade = exp(-max(dy, 0.0) / max(height, 0.001));
          float bodyWideFade = exp(-max(dy, 0.0) / max(height * 2.4, 0.001));

          // Softer, thicker pleats layered over the curtain body.
          float lineFreqBase = 9.0 + 5.0 * hash(vec2(float(i) * 0.91, 4.7));
          float freqDrift =
            0.85 +
            0.18 *
            sin(
              (uv.x * (2.3 + hash(vec2(float(i) * 0.33, 9.1))) +
                t * 0.05 +
                center.x * 2.4) *
                6.28318
            );
          float lineFreq = lineFreqBase * freqDrift;
          float linePhase = t * (0.32 + velocity.x * 0.11) + center.x * 7.0;
          float lineWarp =
            sin((uv.x * (6.0 + hash(vec2(float(i) * 1.7, 3.9))) + t * 0.09) * 6.28318) *
            (0.005 + 0.006 * (1.0 - reveal) * reveal);
          float lineCoord = uv.x + lineWarp;
          float lineA =
            0.5 +
            0.5 * sin((lineCoord * lineFreq + linePhase) * 6.28318);
          float lineB =
            0.5 +
            0.5 *
              sin(
                (lineCoord * (lineFreq * 1.16) - linePhase * 0.65) * 6.28318
              );
          float widthVar =
            0.5 +
            0.5 *
              sin(
                (uv.x * (3.0 + hash(vec2(float(i) * 0.58, 8.2))) +
                  t * 0.07 +
                  center.y * 4.0) *
                  6.28318
              );
          float expA = mix(1.05, 1.8, widthVar);
          float expB = mix(1.2, 2.15, 1.0 - widthVar * 0.85);
          float pleats = pow(lineA, expA) * 0.66 + pow(lineB, expB) * 0.4;

          float baseCurtain = aboveEdge * bodyFade * horizontal * strength;
          float softCurtain = aboveEdge * bodyWideFade * horizontal * strength * 0.58;
          float pleatOverlay = baseCurtain * pleats * 0.55;
          float body = baseCurtain + softCurtain;

          // Thin, intense magenta fringe hugging the lowest bright edge.
          float edgeBand = exp(-pow(dy / 0.0115, 2.0)) * horizontal * strength;

          // Ghostly violet haze above the top fade of the curtain.
          float hazeCenter = height * 1.65;
          float topHaze = exp(-pow((dy - hazeCenter) / max(height * 1.45, 0.001), 2.0));
          float hazeLayer = topHaze * horizontal * strength * 0.32;

          float bodyCore = body * (0.64 + 0.44 * pow(lineA, 2.6));

          float lightLayer = body + pleatOverlay * 0.45 + edgeBand * 0.3 + hazeLayer * 0.3;
          float colorHeight = smoothstep(0.0, max(height * 1.6, 0.001), max(dy, 0.0));
          lightColor += mix(vec3(0.412, 0.569, 1.0), vec3(0.329, 0.765, 1.0), colorHeight) * lightLayer;
          lightWeight += lightLayer;

          color += greenBody * body;
          color += greenCore * bodyCore * 0.48;
          color += greenCore * pleatOverlay * 0.68;
          color += magentaEdge * edgeBand * 0.88;
          color += violetHaze * hazeLayer;

          curtain += body + pleatOverlay * 0.45;
          fringe += edgeBand;
          haze += hazeLayer;
        }

        float grain = (hash(gl_FragCoord.xy * 0.23 + u_time * 0.7) - 0.5) * 0.018;
        color += grain;

        float alpha = clamp((curtain * 0.68 + fringe * 0.16 + haze * 0.16) * globalEdgeMask, 0.0, 0.48);
        if (u_light > 0.5) {
          float lightAlpha = clamp((curtain * 0.68 + fringe * 0.16 + haze * 0.16) * globalEdgeMask * (0.85 + u_level * 1.2), 0.0, 0.85);
          vec3 blendedColor = lightColor / max(lightWeight, 0.0001);
          gl_FragColor = vec4(blendedColor * lightAlpha, lightAlpha);
        } else {
          gl_FragColor = vec4(color, alpha);
        }
      }
    `;

    const program = createProgram(gl, vertexSource, fragmentSource);
    if (!program) return;

    const positionBuffer = gl.createBuffer();
    if (!positionBuffer) {
      gl.deleteProgram(program);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    gl.useProgram(program);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const timeLocation = gl.getUniformLocation(program, "u_time");
    const levelLocation = gl.getUniformLocation(program, "u_level");
    const lightLocation = gl.getUniformLocation(program, "u_light");
    const geometryLocation = gl.getUniformLocation(program, "u_geometry");
    const bandsLocation = gl.getUniformLocation(program, "u_bands");

    const geometry = new Float32Array(AURORA_BAND_COUNT * 4);
    const bands = new Float32Array(AURORA_BAND_COUNT * 4);
    const reveals = new Float32Array(AURORA_BAND_COUNT);
    const strengths = new Float32Array(AURORA_BAND_COUNT);
    const releaseStarts = new Float32Array(AURORA_BAND_COUNT);
    const retracting = new Uint8Array(AURORA_BAND_COUNT);
    const thresholds = new Float32Array(AURORA_BAND_COUNT);
    const attackRates = new Float32Array(AURORA_BAND_COUNT);
    const releaseRates = new Float32Array(AURORA_BAND_COUNT);

    function randomizeBand(index: number, slot?: number) {
      const offset = index * 4;
      const previousX = geometry[offset];
      let nextX = 0.03 + ((previousX - 0.03 + 0.47) % 0.94);
      if (slot !== undefined) {
        const step = 1 / AURORA_BAND_COUNT;
        nextX = Math.max(
          0.03,
          Math.min(0.97, (slot + 0.5 + (Math.random() - 0.5) * 0.55) * step),
        );
      } else {
        let bestClearance = -1;
        for (let attempt = 0; attempt < 6; attempt++) {
          const candidate = 0.03 + Math.random() * 0.94;
          if (Math.abs(candidate - previousX) < 0.18) continue;
          let clearance = 1;
          for (let other = 0; other < AURORA_BAND_COUNT; other++) {
            if (other !== index && reveals[other] > 0.06) {
              clearance = Math.min(
                clearance,
                Math.abs(candidate - geometry[other * 4]),
              );
            }
          }
          if (clearance > bestClearance) {
            bestClearance = clearance;
            nextX = candidate;
          }
        }
      }
      geometry[offset] = nextX;
      geometry[offset + 1] = 0.14 + Math.random() * 0.2;
      geometry[offset + 2] = 0.4 + Math.random() * 0.9;
      geometry[offset + 3] = 0.25 + Math.random() * 0.7;
      bands[offset] = 0.075 + Math.random() * 0.065;
      bands[offset + 1] = 0.17 + Math.random() * 0.22;
      strengths[index] = 0.16 + Math.random() * 0.12;
      bands[offset + 2] = strengths[index];
      releaseStarts[index] = 0;
      retracting[index] = 0;
      attackRates[index] = 3.5 + Math.random() * 2.7;
      releaseRates[index] = 2.5 + Math.random() * 1.9;
    }

    function resetSeed() {
      if (!gl) return;
      const order = Array.from(
        { length: AURORA_BAND_COUNT },
        (_, index) => index,
      );
      for (let index = order.length - 1; index > 0; index--) {
        const swap = Math.floor(Math.random() * (index + 1));
        [order[index], order[swap]] = [order[swap], order[index]];
      }
      for (let i = 0; i < AURORA_BAND_COUNT; i += 1) {
        const idx = i * 4;
        randomizeBand(i, order[i]);
        bands[idx + 3] = 0;
        thresholds[order[i]] = i;
        reveals[i] = 0;
      }

      gl.uniform4fv(geometryLocation, geometry);
      gl.uniform4fv(bandsLocation, bands);
    }

    resetSeed();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    let animationFrameId = 0;
    let startTime = 0;
    let previousFrame: number | null = null;
    let wasDark = true;
    const screen = canvas.closest("main");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width * pixelRatio));
      const height = Math.max(1, Math.floor(rect.height * pixelRatio));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
    };

    const render = (timestamp: number) => {
      if (startTime === 0) startTime = timestamp;

      const lightMode = screen?.dataset.design === "aurora-light";
      const inputLevel = Math.max(
        0,
        Math.min(
          1,
          Number(screen?.style.getPropertyValue("--voice-level")) || 0,
        ),
      );
      const level = Math.min(1, inputLevel * (lightMode ? 1.25 : 1));
      const baseBands = Math.min(
        AURORA_BASE_BAND_COUNT,
        level * 1.7 * AURORA_BASE_BAND_COUNT,
      );
      const extraBands =
        Math.max(
          0,
          (level - AURORA_BASE_FULL_LEVEL) / (1 - AURORA_BASE_FULL_LEVEL),
        ) *
        (AURORA_BAND_COUNT - AURORA_BASE_BAND_COUNT);
      const activeBands = baseBands + extraBands;
      const delta =
        previousFrame === null
          ? 0
          : Math.min(Math.max(timestamp - previousFrame, 0), 100) / 1000;
      previousFrame = timestamp;
      const hiddenBands: number[] = [];
      for (let index = 0; index < AURORA_BAND_COUNT; index++) {
        const amount = Math.max(
          0,
          Math.min(1, activeBands - thresholds[index]),
        );
        const target = amount * amount * (3 - 2 * amount);
        const rate =
          target > reveals[index]
            ? attackRates[index]
            : releaseRates[index] * (lightMode ? 1.7 : 1);
        const previousReveal = reveals[index];
        const wasVisible = previousReveal > 0;
        if (target > previousReveal + 0.00001) {
          retracting[index] = 0;
        } else if (target < previousReveal - 0.00001 && !retracting[index]) {
          retracting[index] = 1;
          releaseStarts[index] = previousReveal;
        }
        reveals[index] = reducedMotion.matches
          ? target
          : reveals[index] +
            (target - reveals[index]) * (1 - Math.exp(-delta * rate));
        if (target <= 0.06 && reveals[index] <= 0.06) reveals[index] = 0;
        if (wasVisible && reveals[index] === 0) hiddenBands.push(index);
        const opacity = retracting[index]
          ? Math.min(
              1,
              reveals[index] / Math.max(releaseStarts[index], 0.00001),
            )
          : 1;
        bands[index * 4 + 2] = strengths[index] * opacity;
        bands[index * 4 + 3] = reveals[index];
      }

      const isDark = reveals.every((reveal) => reveal === 0);
      if (isDark && !wasDark) {
        resetSeed();
      } else if (!isDark && hiddenBands.length > 0) {
        hiddenBands.forEach((index) => randomizeBand(index));
        gl.uniform4fv(geometryLocation, geometry);
      }
      wasDark = isDark;

      const elapsedSeconds = reducedMotion.matches
        ? 0
        : (timestamp - startTime) * 0.001;
      if (lightMode) gl.disable(gl.BLEND);
      else gl.enable(gl.BLEND);
      gl.uniform1f(timeLocation, elapsedSeconds);
      gl.uniform1f(levelLocation, level);
      gl.uniform1f(lightLocation, lightMode ? 1 : 0);
      gl.uniform4fv(bandsLocation, bands);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reducedMotion.matches) {
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    resize();
    animationFrameId = window.requestAnimationFrame(render);
    const updateMotion = () => {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = window.requestAnimationFrame(render);
    };
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion.matches) updateMotion();
    });
    resizeObserver.observe(canvas);
    reducedMotion.addEventListener("change", updateMotion);
    const levelObserver = new MutationObserver(() => {
      if (reducedMotion.matches) updateMotion();
    });
    if (screen)
      levelObserver.observe(screen, {
        attributes: true,
        attributeFilter: ["style", "data-design"],
      });

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      reducedMotion.removeEventListener("change", updateMotion);
      levelObserver.disconnect();
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${light ? "bg-white" : "bg-black"}`}
    >
      <canvas
        ref={auroraCanvasRef}
        className="aurora-canvas absolute inset-[auto_0_0_0] h-1/2 w-full [mask-image:linear-gradient(to_bottom,transparent,#000_30%)]"
        aria-hidden="true"
      />
    </div>
  );
}
