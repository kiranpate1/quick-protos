"use client";

import { useEffect, useRef } from "react";

const LIGHTNING_PATH =
  "M39.4034 32.5026C40.3368 27.7247 42.9021 23.4199 46.6599 20.3251C50.4178 17.2303 55.1346 15.5381 60.0028 15.5381C64.871 15.5381 69.5878 17.2303 73.3457 20.3251C77.1036 23.4199 79.6688 27.7247 80.6022 32.5026C81.5557 32.3683 82.5225 32.3011 83.5028 32.3011C88.1351 32.3013 92.6372 33.8344 96.3069 36.6614C99.9766 39.4884 102.608 43.4503 103.79 47.9293C104.972 52.4083 104.638 57.1525 102.841 61.4221C101.045 65.6918 97.8853 69.2468 93.8562 71.5327C96.9769 76.0295 98.2168 81.5678 97.3115 86.9659C96.4061 92.3641 93.4271 97.1948 89.0101 100.427C84.5931 103.66 79.0877 105.039 73.6685 104.269C68.2493 103.5 63.3453 100.643 60.0028 96.3084C56.6603 100.643 51.7563 103.5 46.3371 104.269C40.9179 105.039 35.4126 103.66 30.9955 100.427C26.5785 97.1948 23.5996 92.3641 22.6942 86.9659C21.7888 81.5678 23.0287 76.0295 26.1494 71.5327C21.8988 69.1258 18.6212 65.3114 16.8816 60.7469C15.1419 56.1825 15.0494 51.1541 16.6198 46.5287C18.1902 41.9033 21.3253 37.9708 25.4844 35.4091C29.6435 32.8474 34.5661 31.8238 39.4034 32.5026ZM60.0028 23.9083C58.2591 23.9084 56.5344 24.2708 54.9381 24.9724C53.3418 25.6741 51.9087 26.6997 50.7295 27.9843C49.5504 29.2688 48.6509 30.7844 48.0882 32.4348C47.5255 34.0852 47.3117 35.8345 47.4605 37.5718C47.5219 38.298 47.393 39.0276 47.0867 39.6888C46.7804 40.35 46.3072 40.9201 45.7137 41.3429C45.1201 41.7657 44.4267 42.0266 43.7017 42.1C42.9767 42.1735 42.2451 42.0568 41.5788 41.7616C39.9481 41.0459 38.1842 40.6844 36.4034 40.7009C34.6227 40.7174 32.8657 41.1114 31.2485 41.8571C29.6314 42.6027 28.1908 43.683 27.0219 45.0265C25.8531 46.37 24.9825 47.9462 24.4678 49.651C23.9531 51.3559 23.806 53.1505 24.0361 54.9163C24.2662 56.6822 24.8683 58.3792 25.8027 59.8952C26.7371 61.4112 27.9824 62.7117 29.4566 63.7108C30.9307 64.7099 32.6 65.3849 34.3542 65.6913C35.1715 65.8304 35.9292 66.2085 36.5319 66.7778C37.1345 67.3471 37.555 68.0821 37.7403 68.8902C37.9256 69.6982 37.8674 70.543 37.5731 71.318C37.2788 72.093 36.7615 72.7635 36.0865 73.2448C34.3908 74.4535 33.0214 76.0639 32.1009 77.9318C31.1804 79.7997 30.7377 81.8668 30.8123 83.9478C30.887 86.0289 31.4766 88.0589 32.5286 89.8561C33.5805 91.6533 35.0618 93.1614 36.8398 94.2455C38.6177 95.3295 40.6368 95.9556 42.7162 96.0676C44.7956 96.1797 46.8703 95.7741 48.7544 94.8874C50.6386 94.0007 52.2733 92.6604 53.5123 90.9866C54.7512 89.3129 55.5556 87.358 55.8534 85.297C55.9933 84.2942 56.4911 83.3759 57.2549 82.7113C58.0187 82.0467 58.9971 81.6806 60.0095 81.6806C61.022 81.6806 62.0003 82.0467 62.7641 82.7113C63.528 83.3759 64.0257 84.2942 64.1657 85.297C64.4613 87.3607 65.2645 89.3189 66.5033 90.9957C67.7421 92.6726 69.3778 94.0157 71.2636 94.9047C73.1494 95.7937 75.2263 96.2006 77.3082 96.0891C79.39 95.9776 81.4116 95.3511 83.1917 94.2658C84.9717 93.1804 86.4546 91.6702 87.5071 89.8707C88.5597 88.0711 89.1492 86.0383 89.2226 83.9548C89.2961 81.8713 88.8512 79.8021 87.9279 77.9329C87.0046 76.0636 85.6318 74.4528 83.9325 73.2448C83.2577 72.764 82.7403 72.094 82.4456 71.3195C82.1509 70.545 82.0921 69.7006 82.2767 68.8927C82.4613 68.0848 82.8809 67.3497 83.4826 66.7799C84.0844 66.2102 84.8414 65.8314 85.6581 65.6913C87.4192 65.3916 89.0963 64.7208 90.5783 63.7234C92.0602 62.7259 93.3131 61.4247 94.2536 59.906C95.1942 58.3873 95.801 56.686 96.0338 54.9148C96.2665 53.1437 96.1199 51.3433 95.6036 49.6332C95.0873 47.9231 94.2131 46.3424 93.0392 44.9959C91.8652 43.6495 90.4183 42.5682 88.7945 41.8237C87.1706 41.0793 85.407 40.6887 83.6207 40.678C81.8344 40.6673 80.0662 41.0366 78.4335 41.7616C77.7673 42.0568 77.0357 42.1735 76.3106 42.1C75.5856 42.0266 74.8922 41.7657 74.2987 41.3429C73.7051 40.9201 73.2319 40.35 72.9256 39.6888C72.6193 39.0276 72.4905 38.298 72.5518 37.5718C72.7007 35.8339 72.4867 34.0841 71.9236 32.4332C71.3605 30.7823 70.4604 29.2665 69.2806 27.9818C68.1007 26.6971 66.6667 25.6717 65.0696 24.9704C63.4725 24.2692 61.7471 23.9075 60.0028 23.9083ZM60.0028 46.569C56.4413 46.569 53.0257 47.9838 50.5074 50.5021C47.989 53.0205 46.5742 56.4361 46.5742 59.9976C46.5742 63.559 47.989 66.9746 50.5074 69.493C53.0257 72.0113 56.4413 73.4261 60.0028 73.4261C63.5643 73.4261 66.9799 72.0113 69.4983 69.493C72.0166 66.9746 73.4314 63.559 73.4314 59.9976C73.4314 56.4361 72.0166 53.0205 69.4983 50.5021C66.9799 47.9838 63.5643 46.569 60.0028 46.569Z";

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

function createIconDistanceField(mask: HTMLCanvasElement) {
  const size = 256;
  const field = document.createElement("canvas");
  field.width = size;
  field.height = size;
  const context = field.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(mask, 0, 0, size, size);
  const pixels = context.getImageData(0, 0, size, size).data;
  const inside = (x: number, y: number) =>
    x >= 0 &&
    x < size &&
    y >= 0 &&
    y < size &&
    pixels[(y * size + x) * 4 + 3] >= 128;
  let nearest = new Int16Array(size * size * 2).fill(-1);
  let next = new Int16Array(nearest.length);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const state = inside(x, y);
      if (
        state !== inside(x - 1, y) ||
        state !== inside(x + 1, y) ||
        state !== inside(x, y - 1) ||
        state !== inside(x, y + 1)
      ) {
        const index = (y * size + x) * 2;
        nearest[index] = x;
        nearest[index + 1] = y;
      }
    }
  }

  for (let step = size / 2; step >= 1; step /= 2) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = (y * size + x) * 2;
        let bestX = nearest[index];
        let bestY = nearest[index + 1];
        let bestDistance =
          bestX < 0 ? Infinity : (bestX - x) ** 2 + (bestY - y) ** 2;
        for (let offsetY = -1; offsetY <= 1; offsetY++) {
          for (let offsetX = -1; offsetX <= 1; offsetX++) {
            const sampleX = x + offsetX * step;
            const sampleY = y + offsetY * step;
            if (
              sampleX < 0 ||
              sampleX >= size ||
              sampleY < 0 ||
              sampleY >= size
            )
              continue;
            const sample = (sampleY * size + sampleX) * 2;
            const nearestX = nearest[sample];
            const nearestY = nearest[sample + 1];
            if (nearestX < 0) continue;
            const distance = (nearestX - x) ** 2 + (nearestY - y) ** 2;
            if (distance < bestDistance) {
              bestDistance = distance;
              bestX = nearestX;
              bestY = nearestY;
            }
          }
        }
        next[index] = bestX;
        next[index + 1] = bestY;
      }
    }
    [nearest, next] = [next, nearest];
  }

  const result = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 2;
      const target = ((size - 1 - y) * size + x) * 4;
      const distance =
        Math.hypot(nearest[index] - x, nearest[index + 1] - y) / size;
      const encoded = Math.round(Math.min(1, distance) * 65535);
      result[target] = encoded >> 8;
      result[target + 1] = encoded & 255;
      result[target + 3] = 255;
    }
  }
  return { size, pixels: result };
}

export default function Glass() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);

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
    const derivatives = gl.getExtension("OES_standard_derivatives");
    const fragment = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `${derivatives ? "#extension GL_OES_standard_derivatives : enable\n#define FIELD_DERIVATIVES\n" : ""}
      precision highp float;
      uniform vec2 u_resolution;
      uniform float u_flowTime;
      uniform float u_level;
      uniform float u_boost;
      uniform sampler2D u_icon;
      uniform sampler2D u_iconField;

      float icon(vec2 point) {
        vec2 uv = point / 0.64 + 0.5;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
        return texture2D(u_icon, uv).a;
      }

      float roundedBox(vec2 point, vec2 halfSize, float radius) {
        vec2 distance = abs(point) - halfSize + radius;
        return min(max(distance.x, distance.y), 0.0) + length(max(distance, 0.0)) - radius;
      }

      float iconDistance(vec2 point) {
        float iconScale = 1.0 + 0.05 * smoothstep(0.0, 1.0, u_boost);
        point /= iconScale;
        vec2 uv = point / 0.64 + 0.5;
        vec2 clampedUv = clamp(uv, 0.0, 1.0);
        vec2 encoded = texture2D(u_iconField, clampedUv).rg;
        float distance = (encoded.r * 255.0 * 256.0 + encoded.g * 255.0) / 65535.0 * 0.64;
        distance += length((uv - clampedUv) * 0.64);
        return mix(distance, -distance, icon(point)) * iconScale;
      }

      float smoothUnion(float first, float second, float radius) {
        float blend = max(radius - abs(first - second), 0.0) / max(radius, 0.0001);
        return min(first, second) - blend * blend * radius * 0.25;
      }

      vec2 noiseGradient(vec2 cell) {
        float angle = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453) * 6.2831853;
        return vec2(cos(angle), sin(angle));
      }

      vec3 simplexCorner(vec2 offset, vec2 cell) {
        float falloff = max(0.5 - dot(offset, offset), 0.0);
        vec2 gradient = noiseGradient(cell);
        float projection = dot(gradient, offset);
        float squared = falloff * falloff;
        float cubed = squared * falloff;
        float fourth = squared * squared;
        return vec3(fourth * projection, fourth * gradient - 8.0 * cubed * projection * offset);
      }

      vec3 simplexNoise(vec2 point) {
        const float skew = 0.366025404;
        const float unskew = 0.211324865;
        vec2 cell = floor(point + (point.x + point.y) * skew);
        vec2 first = point - cell + (cell.x + cell.y) * unskew;
        vec2 stepCell = first.x > first.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec2 second = first - stepCell + unskew;
        vec2 third = first - 1.0 + 2.0 * unskew;
        return 70.0 * (simplexCorner(first, cell) + simplexCorner(second, cell + stepCell) + simplexCorner(third, cell + 1.0));
      }

      vec3 liquidPalette(float distance) {
        vec3 cyan = vec3(26.0, 229.0, 255.0) / 255.0;
        vec3 blue = vec3(0.0, 102.0, 255.0) / 255.0;
        vec3 cobalt = vec3(8.0, 24.0, 138.0) / 255.0;
        vec3 ink = vec3(6.0, 11.0, 25.0) / 255.0;
        vec3 color = mix(cyan, blue, 1.0 - smoothstep(-0.002, 0.004, distance));
        color = mix(color, cobalt, 1.0 - smoothstep(-0.009, -0.002, distance));
        return mix(color, ink, 1.0 - smoothstep(-0.017, -0.009, distance));
      }

      vec4 liquidField(vec2 point, float strength, float radius) {
        float boundary = roundedBox(point, vec2(0.35), radius);
        float iconField = iconDistance(point);
        float gap = max(iconField, 0.0) + max(-boundary, 0.0);
        float proximity = 1.0 - smoothstep(0.1, 0.24, gap);
        vec2 noisePoint = point * 4.0 + vec2(u_flowTime * 0.7, u_flowTime * 0.5);
        vec3 flow = simplexNoise(noisePoint);
        vec2 curl = vec2(flow.z, -flow.y) / (1.0 + length(flow.yz));
        vec2 noise = vec2(flow.x, simplexNoise(noisePoint + vec2(7.1, 3.8)).x);
        vec2 warped = point + (noise + curl * 0.6) * (0.012 * strength * proximity);
        float warpedIcon = iconDistance(warped);
        float wallField = abs(roundedBox(warped, vec2(0.35), radius)) - 0.003;
        float coupling = 0.22 * strength * proximity * (1.0 + 0.12 * u_boost);
        float combined = smoothUnion(warpedIcon, wallField, coupling);
        return vec4(combined, warpedIcon, proximity, max(min(warpedIcon, wallField) - combined, 0.0));
      }

      vec3 glassSurface(vec2 point, float radius) {
        float boundary = roundedBox(point, vec2(0.35), radius);
        float inside = 1.0 - smoothstep(-0.002, 0.002, boundary);
        float outerRim = exp(-pow(boundary / 0.0045, 2.0));
        float innerRim = exp(-pow((boundary + 0.014) / 0.004, 2.0));
        float outerShadow = exp(-pow((boundary - 0.009) / 0.013, 2.0));
        float innerShadow = exp(-pow((boundary + 0.025) / 0.016, 2.0));
        vec2 wallGradient = vec2(
          roundedBox(point + vec2(0.002, 0.0), vec2(0.35), radius) - roundedBox(point - vec2(0.002, 0.0), vec2(0.35), radius),
          roundedBox(point + vec2(0.0, 0.002), vec2(0.35), radius) - roundedBox(point - vec2(0.0, 0.002), vec2(0.35), radius)
        );
        vec2 wallNormal = wallGradient / max(length(wallGradient), 0.0001);
        float facing = max(dot(wallNormal, normalize(vec2(-0.7, 0.8))), 0.0);
        vec3 color = mix(vec3(0.925, 0.932, 0.94), vec3(0.945, 0.953, 0.963), inside);
        color -= vec3(0.06, 0.055, 0.045) * outerShadow;
        color -= vec3(0.038, 0.034, 0.028) * innerShadow * inside;
        color = mix(color, vec3(1.0), clamp(outerRim * (0.5 + 0.4 * facing) + innerRim * (0.3 + 0.45 * facing), 0.0, 0.95));
        return color;
      }

      void main() {
        vec2 point = (gl_FragCoord.xy - u_resolution * 0.5) / min(u_resolution.x, u_resolution.y);
        float level = clamp(u_level, 0.0, 1.0);
        float strength = smoothstep(0.02, 0.8, level);
        float radius = 0.105;
        float boundary = roundedBox(point, vec2(0.35), radius);
        float inside = 1.0 - smoothstep(-0.002, 0.002, boundary);
        vec4 field = liquidField(point, strength, radius);
        float joinedDistance = field.x;
        float distanceToIcon = field.y;
        float proximity = field.z;
        float pixelSize = 1.0 / min(u_resolution.x, u_resolution.y);
        vec2 fieldGradient;
        #ifdef FIELD_DERIVATIVES
          fieldGradient = vec2(dFdx(joinedDistance), dFdy(joinedDistance)) / pixelSize;
        #else
          fieldGradient = vec2(
            liquidField(point + vec2(pixelSize, 0.0), strength, radius).x - liquidField(point - vec2(pixelSize, 0.0), strength, radius).x,
            liquidField(point + vec2(0.0, pixelSize), strength, radius).x - liquidField(point - vec2(0.0, pixelSize), strength, radius).x
          ) / (2.0 * pixelSize);
        #endif
        vec3 normal = normalize(vec3(-fieldGradient * 0.55, 1.0));
        float fieldCoverage = 1.0 - smoothstep(0.002, 0.005, joinedDistance);
        float bridge = smoothstep(0.0001, 0.004, field.w) * strength * inside;
        float liquidMask = bridge * fieldCoverage;
        vec2 refractedPoint = point + normal.xy * liquidMask * 0.006;
        vec3 color = glassSurface(refractedPoint, radius);
        vec3 ink = vec3(6.0, 11.0, 25.0) / 255.0;
        float iconCoverage = 1.0 - smoothstep(-0.002, 0.002, distanceToIcon);
        color = mix(color, ink, iconCoverage);
        color = mix(color, liquidPalette(joinedDistance), liquidMask);
        float wetEdge = (1.0 - smoothstep(0.001, 0.003, abs(joinedDistance))) * bridge;
        float specular = pow(max(dot(normal, normalize(vec3(-0.45, 0.65, 1.0))), 0.0), 24.0);
        color = mix(color, vec3(1.0), wetEdge * specular * 0.8);

        vec2 wallGradient = vec2(
          roundedBox(point + vec2(0.002, 0.0), vec2(0.35), radius) - roundedBox(point - vec2(0.002, 0.0), vec2(0.35), radius),
          roundedBox(point + vec2(0.0, 0.002), vec2(0.35), radius) - roundedBox(point - vec2(0.0, 0.002), vec2(0.35), radius)
        );
        vec2 wallNormal = wallGradient / max(length(wallGradient), 0.0001);
        vec2 edgePoint = point - wallNormal * boundary;
        float wallGap = max(iconDistance(edgePoint), 0.0);
        float potential = exp(-wallGap * 7.0) * strength;
        vec3 ripple = simplexNoise(edgePoint * 6.0 + vec2(u_flowTime * 0.9, -u_flowTime * 0.65));
        float pulse = mix(0.08, 1.0, smoothstep(-0.3, 0.22, ripple.x));
        float ribbonStrength = potential * pulse;
        float ribbonOpacity = 1.0 - exp(-4.0 * ribbonStrength);
        float ribbonOffset = ripple.x * 0.0025 * strength;
        float innerRibbon = 1.0 - smoothstep(0.002, 0.006, abs(boundary + 0.012 + ribbonOffset));
        float outerRibbon = 1.0 - smoothstep(0.001, 0.004, abs(boundary + 0.004 + ribbonOffset));
        vec3 cyan = vec3(26.0, 229.0, 255.0) / 255.0;
        vec3 blue = vec3(0.0, 102.0, 255.0) / 255.0;
        vec3 magenta = vec3(255.0, 0.0, 102.0) / 255.0;
        vec3 amber = vec3(255.0, 184.0, 51.0) / 255.0;
        vec3 ribbonColor = mix(cyan, blue, smoothstep(0.2, 0.55, ribbonStrength));
        ribbonColor = mix(ribbonColor, magenta, smoothstep(0.45, 0.75, ribbonStrength));
        ribbonColor = mix(ribbonColor, amber, smoothstep(0.7, 0.95, ribbonStrength));
        vec2 dispersion = wallNormal * 0.003 * ribbonStrength;
        vec3 redRefraction = glassSurface(point + dispersion, radius);
        vec3 blueRefraction = glassSurface(point - dispersion, radius);
        vec3 splitLight = vec3(redRefraction.r, color.g, blueRefraction.b);
        color = mix(color, splitLight, outerRibbon * ribbonStrength * 0.65);
        color = mix(color, ribbonColor, innerRibbon * ribbonOpacity * inside);
        vec3 outerColor = mix(magenta, amber, smoothstep(0.5, 0.85, ribbonStrength));
        color = mix(color, outerColor, outerRibbon * ribbonOpacity * smoothstep(0.35, 0.8, strength) * inside * 0.7);
        float bevelSlope = clamp((boundary + 0.008) / 0.008, -1.0, 1.0);
        vec3 bevelNormal = normalize(vec3(wallNormal * bevelSlope, 0.8));
        float bevelSpecular = pow(max(dot(bevelNormal, normalize(vec3(-0.45, 0.65, 1.0))), 0.0), 6.0);
        float bevelRidge = 1.0 - smoothstep(0.0007, 0.002, abs(boundary + 0.012));
        color = mix(color, vec3(1.0), bevelRidge * bevelSpecular * min(1.0, ribbonOpacity * 1.6) * inside);

        float peak = smoothstep(0.88, 1.0, strength) * proximity;
        float contact = smoothstep(0.001, 0.01, field.w);
        float rimMask = (1.0 - smoothstep(0.002, 0.004, abs(boundary + 0.009))) * inside;
        color = mix(color, magenta, rimMask * peak * contact);
        float caustic = (1.0 - smoothstep(0.0007, 0.002, abs(boundary + 0.004))) * inside;
        color = mix(color, amber, caustic * peak * contact * 0.8);
        gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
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
    const distanceField = createIconDistanceField(mask);
    const distanceTexture = gl.createTexture();
    if (!distanceField || !distanceTexture) {
      if (distanceTexture) gl.deleteTexture(distanceTexture);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      fallbackRef.current?.classList.remove("hidden");
      return;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, distanceTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      distanceField.size,
      distanceField.size,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      distanceField.pixels,
    );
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
    gl.uniform1i(gl.getUniformLocation(program, "u_iconField"), 1);
    const resolution = gl.getUniformLocation(program, "u_resolution");
    const time = gl.getUniformLocation(program, "u_flowTime");
    const sound = gl.getUniformLocation(program, "u_level");
    const boost = gl.getUniformLocation(program, "u_boost");
    const screen = canvas.closest("main");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previousTime: number | null = null;
    let elapsed = 0;
    let envelope = 0;
    let boostEnvelope = 0;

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
      frame = 0;
      const delta =
        previousTime === null
          ? 0
          : Math.min(Math.max(timestamp - previousTime, 0), 50) / 1000;
      previousTime = timestamp;
      const target = Math.max(
        0,
        Math.min(
          1,
          Number(screen?.style.getPropertyValue("--glass-input")) || 0,
        ),
      );
      const boostTarget = Math.max(
        0,
        Math.min(
          1,
          Number(screen?.style.getPropertyValue("--glass-boost")) || 0,
        ),
      );
      const responseTime = target > envelope ? 0.08 : 0.45;
      envelope += (target - envelope) * (1 - Math.exp(-delta / responseTime));
      if (Math.abs(target - envelope) < 0.001) envelope = target;
      const boostResponseTime = boostTarget > boostEnvelope ? 0.08 : 0.45;
      boostEnvelope +=
        (boostTarget - boostEnvelope) *
        (1 - Math.exp(-delta / boostResponseTime));
      if (Math.abs(boostTarget - boostEnvelope) < 0.001)
        boostEnvelope = boostTarget;
      if (!reducedMotion.matches && envelope > 0.02)
        elapsed += delta * envelope * (0.45 + boostEnvelope * 0.15);
      gl.uniform1f(time, elapsed);
      gl.uniform1f(sound, envelope);
      gl.uniform1f(boost, boostEnvelope);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (
        (!reducedMotion.matches && envelope > 0.02) ||
        envelope !== target ||
        boostEnvelope !== boostTarget
      )
        frame = requestAnimationFrame(render);
      else previousTime = null;
    }

    function redraw() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    const resizeObserver = new ResizeObserver(() => {
      resize();
      redraw();
    });
    const levelObserver = new MutationObserver(() => {
      const target =
        Number(screen?.style.getPropertyValue("--glass-input")) || 0;
      const boostTarget =
        Number(screen?.style.getPropertyValue("--glass-boost")) || 0;
      if (target !== envelope || boostTarget !== boostEnvelope) redraw();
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
      gl.deleteTexture(distanceTexture);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#eceef0] overflow-hidden">
      <div className="relative h-full w-full scale-75">
        <canvas
          ref={canvasRef}
          className="glass-canvas absolute inset-0 h-full w-full"
          aria-hidden="true"
        />
        <div
          ref={fallbackRef}
          className="absolute top-1/2 left-1/2 hidden aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-[30%] border border-white/80 bg-white/15 shadow-[inset_0_0_12px_rgba(255,255,255,0.8),0_2px_8px_rgba(0,0,0,0.08)]"
        >
          <svg
            className="absolute inset-[18%] h-[64%] w-[64%]"
            viewBox="0 0 120 120"
            aria-hidden="true"
          >
            <path d={LIGHTNING_PATH} fill="#031729" />
          </svg>
        </div>
      </div>
    </div>
  );
}
