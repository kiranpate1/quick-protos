const rippleNoiseFloor = 0.06;

export function createRippleController(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  const waves: {
    size: number;
    speed: number;
    age: number;
    intensity: number;
    activity: number;
    mobility: number;
    density: number;
    orientation: number;
    eccentricity: number;
    roughness: number;
    phase: number;
    interaction: number;
  }[] = [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let lastEmission = -Infinity;
  let previousVolume = 0;
  let previousTime: number | null = null;
  let activity = 0;
  let width = 0;
  let height = 0;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    width = bounds.width;
    height = bounds.height;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  function clear() {
    waves.length = 0;
    lastEmission = -Infinity;
    previousVolume = 0;
    previousTime = null;
    activity = 0;
    context?.clearRect(0, 0, width, height);
  }

  function dispose() {
    clear();
    resizeObserver.disconnect();
  }

  function drawRing(
    size: number,
    lineWidth: number,
    blur: number,
    opacity: number,
    color: string,
    orientation: number,
    eccentricity: number,
    contour: Path2D | null,
    contourOpacity: number,
    band: Path2D | null = null,
    discontinuity = 0,
  ) {
    if (!context || opacity < 0.005 || size <= 0) return;
    const radius = size / 2;
    context.save();
    context.translate(width / 2, height / 2);
    context.rotate(orientation);
    context.scale(1 + eccentricity, 1 - eccentricity);

    if (blur < 0.5 && contour) {
      context.globalAlpha = opacity;
      context.strokeStyle = `rgb(${color})`;
      context.fillStyle = `rgb(${color})`;
      context.scale(radius, radius);
      context.lineWidth = lineWidth / radius;
      if (band) context.fill(band, "evenodd");
      else context.stroke(contour);
      context.restore();
      return;
    }

    const spread = lineWidth / 2 + blur * 1.5;
    const inner = Math.max(0, radius - spread);
    const outer = radius + spread;
    const gradient = context.createRadialGradient(0, 0, inner, 0, 0, outer);
    gradient.addColorStop(0, `rgba(${color}, 0)`);
    gradient.addColorStop(0.5, `rgba(${color}, 1)`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);
    context.globalAlpha =
      opacity *
      Math.min(1, lineWidth / spread) *
      (1 - contourOpacity * 0.45) *
      (1 - discontinuity * 0.8);
    context.fillStyle = gradient;
    context.fillRect(-outer, -outer, outer * 2, outer * 2);
    if (contour && contourOpacity > 0.01) {
      context.scale(radius, radius);
      context.globalAlpha = opacity * contourOpacity;
      context.strokeStyle = `rgb(${color})`;
      context.fillStyle = `rgb(${color})`;
      context.lineWidth = (lineWidth + blur * 0.3) / radius;
      if (band) context.fill(band, "evenodd");
      else context.stroke(contour);
    }
    context.restore();
  }

  function draw(dark: boolean, simple: boolean) {
    if (!context || !width || !height) return;
    context.clearRect(0, 0, width, height);
    waves.forEach((wave) => {
      const progress = Math.min(1, (wave.size - 64) / 1056);
      const fade =
        (1 - progress) * Math.max(0, 1 - wave.age / (simple ? 3.2 : 8));
      const merge = 1 - Math.exp(-wave.age * 0.8);
      const speed = Math.min(1, wave.speed / 385);
      const outer = Math.min(1, Math.max(0, (wave.size - 120) / 160));
      const crowding = Math.min(1, wave.density / 3) * outer;
      const blur =
        (1 - wave.intensity) * 2.5 +
        progress * (28 + (1 - speed) * 8) +
        crowding * 12 +
        (simple ? Math.min(1, wave.age / 3.2) * 8 : 0);
      const opacity = 0.16 + wave.intensity * 0.68;
      const desaturation = Math.min(1, progress * 1.8);
      const colorStrength = Math.max(
        0,
        Math.min(
          1,
          (wave.intensity - rippleNoiseFloor) / (1 - rippleNoiseFloor),
        ),
      );
      const red = dark ? 70 + 90 * colorStrength : 127 * (1 - colorStrength);
      const green = dark ? 77 + 108 * colorStrength : 142 - 91 * colorStrength;
      const blue = dark ? 103 + 152 * colorStrength : 203 + 52 * colorStrength;
      const color = `${Math.round(red + (128 - red) * desaturation)}, ${Math.round(green + (128 - green) * desaturation)}, ${Math.round(blue + (128 - blue) * desaturation)}`;
      const settling = Math.exp(-wave.age * 0.4 - wave.interaction * 0.65);
      const turbulence =
        (simple ? 0.4 : 1) *
        Math.min(1, Math.max(wave.activity, wave.intensity * 0.6));
      const eccentricity = wave.eccentricity * settling * (simple ? 0.5 : 1);
      const contourOpacity = settling * Math.max(0, 1 - blur / 12) * 0.65;
      const lineWidth = 2 + settling * 2.5 + progress * 5;
      let contour: Path2D | null = null;
      let band: Path2D | null = null;
      if (blur < 0.5 || contourOpacity > 0.01) {
        const roughness = wave.roughness * settling * (simple ? 0.5 : 1);
        const points = Array.from({ length: 64 }, (_, point) => {
          const angle = (point / 64) * Math.PI * 2;
          const radius =
            1 +
            roughness *
              (0.7 * Math.sin(angle * 3 + wave.phase + wave.age * 1.1) +
                0.2 * Math.sin(angle * 5 - wave.phase * 1.3 - wave.age * 0.7) +
                0.1 * Math.sin(angle * 7 + wave.phase * 2));
          return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
        });
        contour = new Path2D();
        const last = points[points.length - 1];
        contour.moveTo((last.x + points[0].x) / 2, (last.y + points[0].y) / 2);
        points.forEach((point, index) => {
          const next = points[(index + 1) % points.length];
          contour!.quadraticCurveTo(
            point.x,
            point.y,
            (point.x + next.x) / 2,
            (point.y + next.y) / 2,
          );
        });
        contour.closePath();

        const halfWidth = lineWidth / wave.size;
        const edges = points.map((point, index) => {
          const angle = (index / points.length) * Math.PI * 2;
          const variation = Math.max(
            0,
            1 +
              settling *
                (0.55 + turbulence * 1.8) *
                (0.65 * Math.sin(angle * 2 + wave.phase + wave.age * 0.7) +
                  0.35 * Math.sin(angle * 5 - wave.phase)),
          );
          return { x: point.x, y: point.y, offset: halfWidth * variation };
        });
        band = new Path2D();
        for (const direction of [1, -1]) {
          const edge = edges.map((point) => ({
            x: point.x * (1 + direction * point.offset),
            y: point.y * (1 + direction * point.offset),
          }));
          const lastEdge = edge[edge.length - 1];
          band.moveTo(
            (lastEdge.x + edge[0].x) / 2,
            (lastEdge.y + edge[0].y) / 2,
          );
          edge.forEach((point, index) => {
            const next = edge[(index + 1) % edge.length];
            band!.quadraticCurveTo(
              point.x,
              point.y,
              (point.x + next.x) / 2,
              (point.y + next.y) / 2,
            );
          });
          band.closePath();
        }
      }
      drawRing(
        wave.size,
        lineWidth,
        blur,
        (opacity + merge * 0.1) * fade,
        color,
        wave.orientation,
        eccentricity,
        contour,
        contourOpacity,
        band,
        turbulence * settling,
      );

      for (
        let companionIndex = 0;
        companionIndex < (simple ? 1 : 2);
        companionIndex++
      ) {
        const direction = companionIndex === 0 ? -1 : 1;
        const vibration = Math.sin(wave.age * 8 + companionIndex * Math.PI) * 3;
        const separation = (16 + vibration) * (1 - merge);
        const similarity = Math.min(
          1,
          wave.activity * 0.8 + wave.intensity * 0.2,
        );
        const companionSize =
          64 + (wave.size - 64) * (0.65 + similarity * 0.35);
        drawRing(
          companionSize + direction * separation,
          lineWidth * (0.2 + similarity * 0.65),
          blur + merge * 4,
          (0.08 + wave.intensity * 0.3 + similarity * 0.22) *
            fade *
            (1 - merge),
          color,
          wave.orientation,
          eccentricity,
          contour,
          contourOpacity,
        );
      }
    });
    context.globalAlpha = 1;
  }

  function update(
    level: number,
    volume: number,
    now: number,
    visible: boolean,
    dark: boolean,
    simple: boolean,
  ) {
    if (!visible || reducedMotion.matches) {
      if (waves.length || previousTime !== null) clear();
      return;
    }

    const strength = Math.min(1, Math.max(level, volume * 0.8));
    const delta =
      previousTime === null
        ? 0
        : Math.min(Math.max(now - previousTime, 0), 50) / 1000;
    previousTime = now;
    const activityTarget = Math.min(1, Math.max(volume, level) * 1.25);
    activity +=
      (activityTarget - activity) *
      (1 - Math.exp(-delta * (activityTarget > activity ? 1.5 : 2.5)));
    const speedMultiplier = simple ? 1.35 : 1;

    waves.forEach((wave) => {
      wave.activity += (activity - wave.activity) * (1 - Math.exp(-delta * 2));
      const targetSpeed =
        (30 +
          wave.intensity * 270 +
          strength * 150 +
          activity * wave.intensity * 120) *
        wave.mobility *
        speedMultiplier;
      wave.speed += (targetSpeed - wave.speed) * (1 - Math.exp(-delta * 3));
      wave.density = 0;
    });

    const transferRate = 1 - Math.exp(-delta * 3);
    for (let first = 0; first < waves.length; first++) {
      for (let second = first + 1; second < waves.length; second++) {
        const wave = waves[first];
        const other = waves[second];
        const gap = Math.abs(wave.size - other.size) / 2;
        const contact = Math.max(0, 1 - gap / 48);
        if (contact === 0) continue;
        wave.density += contact;
        other.density += contact;
        const transfer =
          (wave.speed - other.speed) * 0.5 * contact * transferRate;
        wave.speed -= transfer;
        other.speed += transfer;
        wave.interaction = Math.min(5, wave.interaction + contact * delta);
        other.interaction = Math.min(5, other.interaction + contact * delta);
      }
    }

    waves.forEach((wave) => {
      wave.size += wave.speed * delta;
      wave.age += delta * (simple ? 1.2 : 1);
    });

    for (let index = waves.length - 1; index >= 0; index--) {
      if (waves[index].size >= 1120 || waves[index].age >= (simple ? 3.2 : 8)) {
        waves.splice(index, 1);
      }
    }

    const elapsed = now - lastEmission;
    const interval = simple ? 560 - strength * 336 : 440 - strength * 360;
    const attack =
      volume - previousVolume > 0.1 && elapsed >= (simple ? 160 : 60);
    previousVolume = volume;

    if (volume >= rippleNoiseFloor && (elapsed >= interval || attack)) {
      lastEmission = now;
      if (waves.length >= (simple ? 18 : 72)) waves.shift();
      const intensity = Math.min(1, Math.max(0, volume));
      const mobility = 0.85 + Math.random() * 0.3;
      waves.push({
        size: 64,
        speed:
          (30 + intensity * 270 + strength * 150 + activity * intensity * 120) *
          mobility *
          speedMultiplier,
        age: 0,
        intensity,
        activity,
        mobility,
        density: 0,
        orientation: Math.random() * Math.PI,
        eccentricity: 0.02 + Math.random() * 0.06,
        roughness: 0.03 + Math.random() * 0.05,
        phase: Math.random() * Math.PI * 2,
        interaction: 0,
      });
    }
    draw(dark, simple);
  }

  return { update, dispose };
}

export function Ripple() {
  return (
    <div className="ripple-design relative grid h-full w-full place-items-center overflow-hidden bg-white group-data-[design=ripple-dark]:bg-[#101012]">
      <canvas className="ripple-canvas absolute inset-0 block h-full w-full" />
      <div className="ripple-field relative h-16 w-16">
        <span
          className={[
            "ripple-still absolute top-1/2 left-1/2 hidden h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0033ff]",
            "group-data-[design=ripple-dark]:border-[#a0b9ff] motion-reduce:block",
            "motion-reduce:h-[calc(64px+var(--voice-level)*100px)] motion-reduce:w-[calc(64px+var(--voice-level)*100px)]",
            "motion-reduce:[opacity:calc(var(--voice-level)*0.3)] motion-reduce:[filter:blur(calc((1_-_var(--voice-level))*3px))]",
          ].join(" ")}
        />
      </div>
    </div>
  );
}
