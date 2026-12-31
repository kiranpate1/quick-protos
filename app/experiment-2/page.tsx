"use client";

import { interpolateRgb, interpolateString } from "d3-interpolate";
import { useContext, useEffect, useRef, useState } from "react";
import { PortalVariant } from "../components/PortalVariant";
import {
  GlowSky,
  initialGlowColors,
  updateGlowGradient,
} from "../components/Glows";
import gradientPalettes from "../components/gradients";

const initialGlowStyle = Object.fromEntries(
  initialGlowColors.map((color, index) => [`--glow-color-${index + 1}`, color]),
);

const colorSkyOffsets = [
  0, 0.356819, 0.509117, 0.645951, 0.702694, 0.754461, 0.794085, 0.825401,
  0.855119, 0.882281, 0.906247, 0.922553, 0.938858, 0.96285, 0.985552, 1,
];
const colorSkyBackgrounds = [
  interpolateRgb("#0027A6", "#5645C3"),
  interpolateRgb("#5645C3", "#B553B1"),
];
const colorSkyPaletteIndices = [1, 10, 17];
const colorSkyInitial = gradientPalettes.gradients[colorSkyPaletteIndices[0]];
const colorSkyEdgeStop = 10;
const sunriseSkyPalettes = [
  [
    "#100C28",
    "#151039",
    "#191745",
    "#1B2054",
    "#20295F",
    "#28346C",
    "#303B72",
    "#353D70",
    "#3B3D69",
    "#40405F",
    "#414055",
    "#3F3A4B",
    "#38323F",
    "#2D2835",
    "#211A29",
    "#100A1A",
  ],
  [
    "#170A21",
    "#1D0D2F",
    "#24133D",
    "#292050",
    "#302A59",
    "#34315E",
    "#39325E",
    "#493958",
    "#584052",
    "#694448",
    "#7A483C",
    "#864831",
    "#884329",
    "#733422",
    "#4A1B13",
    "#190907",
  ],
  [
    "#38182B",
    "#4A2848",
    "#594467",
    "#705979",
    "#826682",
    "#977882",
    "#AA8980",
    "#C49A78",
    "#D8A76A",
    "#EAB75B",
    "#F8B750",
    "#FEA94A",
    "#EE8B32",
    "#C86624",
    "#79351A",
    "#291008",
  ],
  [
    "#315675",
    "#497B8E",
    "#66969F",
    "#8DB4AE",
    "#AAC2B2",
    "#C9C8AC",
    "#E0CBA6",
    "#F3C79C",
    "#FFC692",
    "#FFB47C",
    "#FF9A64",
    "#FF7F4B",
    "#F75F35",
    "#D83A20",
    "#A21D13",
    "#470B07",
  ],
];
const sunriseEdgeColors = ["#40365E", "#80504B", "#F8C48C", "#FFE0A6"];
const sunriseSkyInterpolators = sunriseSkyPalettes
  .slice(0, -1)
  .map((palette, index) =>
    palette.map((color, colorIndex) =>
      interpolateRgb(color, sunriseSkyPalettes[index + 1][colorIndex]),
    ),
  );
const sunriseEdgeInterpolators = sunriseEdgeColors
  .slice(0, -1)
  .map((color, index) => interpolateRgb(color, sunriseEdgeColors[index + 1]));
const coolSkyPalettes = [
  [
    "#001336",
    "#001A4A",
    "#00265E",
    "#003372",
    "#003D80",
    "#004489",
    "#034C90",
    "#075493",
    "#0B5993",
    "#0C5B8E",
    "#0B5986",
    "#084D75",
    "#063E62",
    "#042D4B",
    "#021C32",
    "#000B1E",
  ],
  [
    "#00143C",
    "#001A4A",
    "#03245A",
    "#063173",
    "#0A3B82",
    "#10478E",
    "#145098",
    "#1B579E",
    "#31599D",
    "#514B8F",
    "#70417D",
    "#80366D",
    "#802D5D",
    "#662247",
    "#3E102A",
    "#170619",
  ],
  [
    "#0A2B70",
    "#0C3684",
    "#104A9E",
    "#175EB2",
    "#2170C0",
    "#2F80CE",
    "#4C90D5",
    "#6FA4DC",
    "#93AFE0",
    "#B5B6D7",
    "#D3B6C4",
    "#EDB3AC",
    "#FFAC92",
    "#F18A72",
    "#BE4F4F",
    "#401029",
  ],
  [
    "#165BA0",
    "#2177BC",
    "#2F91CD",
    "#48A6D9",
    "#60B2DD",
    "#7CBADE",
    "#9BC0DF",
    "#B3C1DC",
    "#CBC0D4",
    "#E2BDC7",
    "#F4B9B4",
    "#FFB49F",
    "#FFA386",
    "#FF826C",
    "#E94E58",
    "#8B122C",
  ],
];
const coolEdgeColors = ["#20517D", "#637BB6", "#D3C9E8", "#EAC6AD"];
const coolSkyInterpolators = coolSkyPalettes
  .slice(0, -1)
  .map((palette, index) =>
    palette.map((color, colorIndex) =>
      interpolateRgb(color, coolSkyPalettes[index + 1][colorIndex]),
    ),
  );
const coolEdgeInterpolators = coolEdgeColors
  .slice(0, -1)
  .map((color, index) => interpolateRgb(color, coolEdgeColors[index + 1]));

const phases = [
  "M196.5 735L197 735C217.424 735.263 233.963 751.64 234.487 772L234.5 772.997C234.5 780.762 232.171 787.983 228.173 794L225.5 797.508C222.018 801.577 217.75 804.865 213 807.175C207.926 809.644 202.302 810.997 196.5 810.997C190.698 810.997 185.074 809.644 180 807.175C175.25 804.865 170.982 801.577 167.5 797.508L164.827 794C160.829 787.983 158.5 780.762 158.5 772.997L158.513 772C159.037 751.64 175.576 735.263 196 735L196.5 735Z",
  "M196.5 588L279.5 588C312.537 588 329.5 604.963 329.5 638L329.5 719.127C329.5 750.916 308.806 763 279.342 763L268.5 763C245.245 763 235.007 779.744 227.173 790.436C220.258 799.873 209.095 806 196.5 806C183.905 806 172.742 799.873 165.827 790.436C157.993 779.744 147.755 763 124.5 763L113.658 763C84.0645 763 63.5 750.883 63.5 719L63.5 638C63.5 604.963 80.4626 588 113.5 588L196.5 588Z",
  "M196.5 0L313 0C388 0 393 5 393 80L393 683.127C393 750 388 755 312.842 755L286.5 755C273.808 755 257.818 755 241.5 755C225.94 755 210.082 755 196.5 755C182.918 755 167.06 755 151.5 755C135.182 755 119.192 755 106.5 755L80.1582 755C5 755 0 750 0 683L0 80C0 5 5 0 80 0L196.5 0Z",
];

const morphs = [
  interpolateString(phases[0], phases[1]),
  interpolateString(phases[1], phases[2]),
];
const phaseBottoms = [810.997, 806, 755];
const colorSkyHorizon = 753;
const alternateSkyActiveOffset = 32;

const followUpPrompts = [
  "What's been on your mind lately?",
  "Would you like to tell me more about that?",
  "What has felt important to you recently?",
  "Is there anything else you'd like to share?",
  "What's one thing you'd like to make space for today?",
  "How has that been for you?",
];

export default function Page() {
  const portalVariant = useContext(PortalVariant);
  const isSunrise = portalVariant === "sunrise";
  const isCool = portalVariant === "cool";
  const activeSkyInitial = isCool
    ? coolSkyPalettes[0]
    : isSunrise
      ? sunriseSkyPalettes[0]
      : colorSkyInitial;
  const screenRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const outlineRef = useRef<SVGUseElement>(null);
  const skyRef = useRef<SVGGElement>(null);
  const skyArtworkRef = useRef<SVGGElement>(null);
  const colorBackgroundRef = useRef<SVGRectElement>(null);
  const colorEdgeRef = useRef<SVGRectElement>(null);
  const colorRadialRef = useRef<SVGGElement>(null);
  const coolGradientRef = useRef<SVGRectElement>(null);
  const coolExpansionRef = useRef(0);
  const coolLevelRef = useRef(0);
  const progressRef = useRef(0);
  const frameRef = useRef(0);
  const requestRef = useRef(0);
  const cleanupRef = useRef<(() => void) | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const dialogueTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialogueFrameRef = useRef(0);
  const dialogueReadyRef = useRef(Infinity);
  const dialogueIdRef = useRef(0);
  const lastPromptRef = useRef("");
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");
  const [dialogue, setDialogue] = useState<{ id: number; text: string }[]>([]);
  const [dialogueVisible, setDialogueVisible] = useState(false);

  useEffect(
    () => () => {
      requestRef.current += 1;
      cancelAnimationFrame(frameRef.current);
      cancelAnimationFrame(dialogueFrameRef.current);
      if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current);
      cleanupRef.current?.();
      closeAudioContext();
    },
    [],
  );

  function showPrompt(prompt: string) {
    cancelAnimationFrame(dialogueFrameRef.current);
    setDialogueVisible(false);
    const id = ++dialogueIdRef.current;
    setDialogue((previous) => [...previous.slice(-1), { id, text: prompt }]);
    dialogueFrameRef.current = requestAnimationFrame(() => {
      dialogueFrameRef.current = requestAnimationFrame(() => {
        setDialogueVisible(true);
      });
    });
  }

  function closeAudioContext() {
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== "closed")
      void context.close().catch(() => {});
  }

  function updateCoolGradient(expansion: number, level: number) {
    const brightLevel = Math.max(0, Math.min(1, (level - 1 / 3) * 1.5));
    const gradientWidth = 1 + 0.4 * expansion;
    const gradientHeight = 1 + (0.24 + 0.65 * brightLevel) * expansion;
    coolGradientRef.current?.setAttribute(
      "transform",
      `translate(197 ${colorSkyHorizon}) scale(${gradientWidth} ${gradientHeight}) translate(-197 -${colorSkyHorizon})`,
    );
  }

  function updateColorSky(stops: NodeListOf<SVGStopElement>, level: number) {
    const segmentCount = isCool
      ? coolSkyInterpolators.length
      : isSunrise
        ? sunriseSkyInterpolators.length
        : colorSkyBackgrounds.length;
    const position = Math.max(0, Math.min(1, level)) * segmentCount;
    const segment = Math.min(Math.floor(position), segmentCount - 1);
    const fraction = position - segment;
    if (isSunrise || isCool) {
      if (isCool) {
        coolLevelRef.current = level;
        updateCoolGradient(coolExpansionRef.current, level);
      }
      const skyInterpolators = isCool
        ? coolSkyInterpolators
        : sunriseSkyInterpolators;
      const edgeInterpolators = isCool
        ? coolEdgeInterpolators
        : sunriseEdgeInterpolators;
      stops.forEach((stop, index) => {
        stop.setAttribute(
          "stop-color",
          skyInterpolators[segment][index](fraction),
        );
      });
      colorBackgroundRef.current?.setAttribute(
        "fill",
        skyInterpolators[segment][0](fraction),
      );
      colorEdgeRef.current?.setAttribute(
        "fill",
        edgeInterpolators[segment](fraction),
      );
    } else {
      const paletteIndex =
        colorSkyPaletteIndices[segment] +
        (colorSkyPaletteIndices[segment + 1] -
          colorSkyPaletteIndices[segment]) *
          fraction;
      const colors = updateGlowGradient(
        stops,
        paletteIndex / (gradientPalettes.gradients.length - 1),
      );
      colorBackgroundRef.current?.setAttribute(
        "fill",
        colorSkyBackgrounds[segment](fraction),
      );
      colorEdgeRef.current?.setAttribute("fill", colors[colorSkyEdgeStop]);
    }
  }

  async function startListening(context: AudioContext) {
    const request = ++requestRef.current;
    setError("");
    let stream: MediaStream | undefined;

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (request !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      if (context.state === "suspended") await context.resume();
      if (request !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);

      const samples = new Float32Array(analyser.fftSize);
      const stops = skyRef.current?.querySelectorAll<SVGStopElement>(
        ".voice-gradient stop",
      );
      let frame = 0;
      let level = 0;
      let speechStartedAt = 0;
      let lastSpeechAt = 0;
      let speechPeak = 0;
      let lastVisualUpdate = 0;
      let lastVisualLevel = -1;

      function updateSky(level: number) {
        if (stops) {
          if (portalVariant !== "classic") {
            updateColorSky(stops, level);
          } else {
            const colors = updateGlowGradient(stops, level);
            screenRef.current?.style.setProperty("--glow-color-3", colors[2]);
          }
        }
        skyArtworkRef.current?.setAttribute(
          "transform",
          `translate(196.5 773) scale(${1.12 - level * 0.12} ${0.84 + level * 0.16}) translate(-196.5 -773)`,
        );
      }

      function update() {
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) sum += sample * sample;
        const target = Math.min(1, Math.sqrt(sum / samples.length) * 12);
        level += (target - level) * (target > level ? 0.18 : 0.045);
        const now = performance.now();
        const visualLevel = Math.round(level * 100) / 100;
        if (
          now - lastVisualUpdate >= 1000 / 30 &&
          visualLevel !== lastVisualLevel
        ) {
          updateSky(visualLevel);
          lastVisualUpdate = now;
          lastVisualLevel = visualLevel;
        }
        if (now >= dialogueReadyRef.current) {
          const speechThreshold = speechStartedAt
            ? Math.max(0.12, speechPeak * 0.5)
            : 0.12;
          if (target > speechThreshold) {
            if (!speechStartedAt) speechStartedAt = now;
            speechPeak = Math.max(speechPeak, target);
            lastSpeechAt = now;
          } else if (speechStartedAt && now - lastSpeechAt >= 900) {
            if (lastSpeechAt - speechStartedAt >= 200) {
              const choices = followUpPrompts.filter(
                (prompt) => prompt !== lastPromptRef.current,
              );
              const prompt =
                choices[Math.floor(Math.random() * choices.length)];
              lastPromptRef.current = prompt;
              dialogueReadyRef.current = now + 2500;
              showPrompt(prompt);
            }
            speechStartedAt = 0;
            lastSpeechAt = 0;
            speechPeak = 0;
          }
        }
        frame = requestAnimationFrame(update);
      }

      cleanupRef.current = () => {
        cancelAnimationFrame(frame);
        source.disconnect();
        stream?.getTracks().forEach((track) => track.stop());
        if (portalVariant === "classic") updateSky(0);
      };
      update();
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (request === requestRef.current) {
        closeAudioContext();
        setError(
          "Microphone unavailable. Check your browser permissions and try again.",
        );
      }
    }
  }

  function stopListening() {
    requestRef.current += 1;
    cleanupRef.current?.();
    cleanupRef.current = null;
    closeAudioContext();
    setError("");
  }

  function toggleMorph(checked: boolean) {
    let context: AudioContext | null = null;
    if (checked) {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setError(
          "Microphone access requires HTTPS. Open this page using a secure connection.",
        );
        return;
      }
      try {
        const AudioContextConstructor =
          window.AudioContext ||
          (window as Window & { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioContextConstructor) throw new Error("Audio unavailable");
        context = new AudioContextConstructor();
        audioContextRef.current = context;
        if (context.state === "suspended")
          void context.resume().catch(() => {});
      } catch {
        closeAudioContext();
        setError("Audio is unavailable in this browser.");
        return;
      }
      if (portalVariant !== "classic" && progressRef.current === 0) {
        const stops = skyRef.current?.querySelectorAll<SVGStopElement>(
          ".voice-gradient stop",
        );
        if (stops) {
          updateColorSky(stops, 0);
        }
      }
    }
    cancelAnimationFrame(frameRef.current);
    const target = checked ? 2 : 0;
    let previousTime = performance.now();

    setChecked(checked);
    if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current);
    cancelAnimationFrame(dialogueFrameRef.current);
    dialogueReadyRef.current = Infinity;
    setDialogue([]);
    setDialogueVisible(false);
    if (checked) {
      dialogueTimerRef.current = setTimeout(() => {
        const prompt = "How are you feeling today?";
        lastPromptRef.current = prompt;
        dialogueReadyRef.current = performance.now() + 1000;
        showPrompt(prompt);
        dialogueTimerRef.current = null;
      }, 1200);
    } else {
      stopListening();
    }

    function startAfterPaint() {
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = requestAnimationFrame(() => {
          if (context) void startListening(context);
        });
      });
    }

    function render(progress: number) {
      if (!pathRef.current) return;
      const time = progress / 2;
      const eased = 2 * time ** 3 * (time * (time * 6 - 15) + 10);
      const segment = Math.min(Math.floor(eased), 1);
      const fraction = eased - segment;
      pathRef.current.setAttribute("d", morphs[segment](fraction));
      if (portalVariant !== "classic") {
        const bottom =
          phaseBottoms[segment] +
          (phaseBottoms[segment + 1] - phaseBottoms[segment]) * fraction;
        const expansion = eased / 2;
        const activeOffset =
          isSunrise || isCool ? alternateSkyActiveOffset * expansion : 0;
        const scaleX = 0.08 + 0.92 * expansion;
        const scaleY = 0.82 + 0.18 * expansion;
        colorRadialRef.current?.setAttribute(
          "transform",
          `translate(196.5 ${bottom + activeOffset}) scale(${scaleX} ${scaleY}) translate(-196.5 -${colorSkyHorizon})`,
        );
        if (isCool) {
          coolExpansionRef.current = expansion;
          updateCoolGradient(expansion, coolLevelRef.current);
        }
      }
      const skyOpacity = Math.min(1, eased * 3);
      skyRef.current?.setAttribute("opacity", String(skyOpacity));
      outlineRef.current?.setAttribute("opacity", String(1 - skyOpacity));
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progressRef.current = target;
      render(target);
      if (checked) startAfterPaint();
      return;
    }

    function animate(time: number) {
      const direction = target > progressRef.current ? 1 : -1;
      const next =
        progressRef.current +
        (direction * Math.max(0, time - previousTime)) / 300;
      progressRef.current =
        direction > 0 ? Math.min(next, target) : Math.max(next, target);
      previousTime = time;
      render(progressRef.current);
      if (progressRef.current !== target)
        frameRef.current = requestAnimationFrame(animate);
      else if (checked) startAfterPaint();
    }

    frameRef.current = requestAnimationFrame(animate);
  }

  return (
    <div className="app-shell flex flex-1 items-center justify-center">
      <main
        ref={screenRef}
        data-portal-variant={portalVariant}
        style={initialGlowStyle}
        className="voice-screen group relative isolate aspect-[393/852] w-[min(100%,393px,46.12676dvh)] bg-black rounded-[52px] overflow-hidden [--voice-level:0]"
      >
        <img
          src="/status-bar.png"
          alt="Status Bar"
          className="absolute z-100 inset-[0_0_auto_0] object-cover"
        />
        {portalVariant !== "classic" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-100 left-1/2 top-[1.29%] h-[4.34%] w-[31.8%] -translate-x-1/2 rounded-full bg-black"
          />
        )}
        <div className="absolute z-1 top-[71px] left-3 right-3 flex items-center justify-between">
          <a
            href="/"
            className="w-12 h-12 bg-white/10 flex items-center justify-center rounded-full"
          >
            <svg
              className="absolute inset-0"
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="0.5"
                y="0.5"
                width="47"
                height="47"
                rx="23.5"
                stroke="url(#paint0_linear_744_4839)"
                strokeOpacity="0.25"
              />
              <defs>
                <linearGradient
                  id="paint0_linear_744_4839"
                  x1="24"
                  y1="0"
                  x2="24"
                  y2="48"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="white" />
                  <stop offset="0.5" stopOpacity="0" />
                  <stop offset="1" stopColor="white" />
                </linearGradient>
              </defs>
            </svg>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5.33333 3.33301L2 6.66634L5.33333 9.99967"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="white"
              />
              <path
                d="M2 6.66602H7.33333C11.0153 6.66602 14 9.65068 14 13.3327"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="white"
              />
            </svg>
          </a>
          <p className="font-geist font-semibold tracking-[-0.02em] font-[16px]">
            Session
          </p>
          <div className="w-12 h-12"></div>
        </div>
        <svg
          className="absolute inset-0 pointer-events-none"
          width="100%"
          height="100%"
          viewBox="0 0 393 852"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="voice-screen-outline"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="white" stopOpacity="0.25" />
              <stop offset="50%" stopColor="black" stopOpacity="0.25" />
              <stop offset="100%" stopColor="white" stopOpacity="0.25" />
            </linearGradient>
            <clipPath id="voice-screen-shape">
              <path id="voice-screen-path" ref={pathRef} d={phases[0]} />
            </clipPath>

            <mask
              id="voice-screen-glow-mask"
              maskUnits="userSpaceOnUse"
              style={{ maskType: "alpha" }}
              x="0"
              y="0"
              width="393"
              height="852"
            >
              <image href="/glow.webp" width="393" height="852" />
            </mask>
          </defs>
          <g clipPath="url(#voice-screen-shape)">
            <rect width="393" height="852" fill="#1C1C1C" />
            <g
              className="transform-fill origin-center"
              ref={skyRef}
              opacity="0"
              // transform={`translate(0 ${checked ? "-50" : "0"})`}
              style={{
                transform:
                  portalVariant !== "classic"
                    ? undefined
                    : `translateY(${checked ? "-65px" : "0px"})`,
                willChange: "opacity, transform",
                transition: checked
                  ? "transform 0.525s cubic-bezier(.88,0,.75,1) 0.2s"
                  : "transform 0.45s ease-in-out 0s",
              }}
            >
              {portalVariant !== "classic" ? (
                <>
                  <rect
                    ref={colorBackgroundRef}
                    width="393"
                    height="852"
                    fill={isSunrise || isCool ? activeSkyInitial[0] : "#0027A6"}
                  />
                  <g
                    ref={colorRadialRef}
                    transform={`translate(196.5 ${phaseBottoms[0]}) scale(0.08 0.82) translate(-196.5 -${colorSkyHorizon})`}
                  >
                    <rect
                      ref={isCool ? coolGradientRef : undefined}
                      x="-516"
                      y="-967"
                      width="1426"
                      height="1819"
                      fill="url(#experiment-4-sky)"
                      opacity={isSunrise || isCool ? "1" : "0.54"}
                    />
                  </g>
                  <rect
                    ref={colorEdgeRef}
                    width="393"
                    height="852"
                    fill={
                      isCool
                        ? coolEdgeColors[0]
                        : isSunrise
                          ? sunriseEdgeColors[0]
                          : colorSkyInitial[colorSkyEdgeStop]
                    }
                    opacity="0.7"
                    mask="url(#voice-screen-glow-mask)"
                  />
                  <defs>
                    <radialGradient
                      id="experiment-4-sky"
                      className="voice-gradient"
                      cx="0"
                      cy="0"
                      r="1"
                      gradientUnits="userSpaceOnUse"
                      gradientTransform="translate(197 -74.5) rotate(90) scale(827.5 713)"
                    >
                      {activeSkyInitial.map((color, index) => (
                        <stop
                          key={colorSkyOffsets[index]}
                          offset={colorSkyOffsets[index]}
                          stopColor={color}
                        />
                      ))}
                    </radialGradient>
                  </defs>
                </>
              ) : (
                <>
                  <rect y="-100" width="393" height="1052" fill="black" />
                  <g
                    ref={skyArtworkRef}
                    transform="translate(196.5 773) scale(1.12 0.84) translate(-196.5 -773)"
                  >
                    <GlowSky extendBottom />
                  </g>
                </>
              )}
            </g>
            {portalVariant === "classic" && (
              <rect
                width="393"
                height="852"
                fill="var(--glow-color-3)"
                mask="url(#voice-screen-glow-mask)"
              />
            )}
          </g>
          <use
            ref={outlineRef}
            href="#voice-screen-path"
            fill="none"
            stroke="url(#voice-screen-outline)"
            strokeWidth="1"
            opacity="1"
          />
        </svg>
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden={checked}
        >
          <h1
            className="font-geist text-center text-[28px] tracking-[-0.04em] leading-[120%] transition-[opacity,filter,transform] duration-[1400ms] ease-in-out motion-reduce:transition-none"
            style={{
              opacity: checked ? 0 : 1,
              filter: checked ? "blur(10px)" : "blur(0px)",
              transform: checked ? "translateY(-120px)" : "translateY(0)",
            }}
          >
            Hey again, Rob!
            <br />
            Let&apos;s begin.
          </h1>
        </div>
        <div
          className="pointer-events-none absolute inset-0"
          aria-live="polite"
          aria-atomic="true"
        >
          {dialogue.map((message, index) => {
            const current = index === dialogue.length - 1;
            return (
              <p
                key={message.id}
                aria-hidden={!current}
                className={`voice-dialogue font-geist absolute left-5 right-5 top-1/2 max-w-[270px] text-[28px] leading-[120%] tracking-[-0.04em] [overflow-wrap:anywhere] transition-[opacity,filter,transform] duration-[1400ms] ease-in-out motion-reduce:transition-none ${current ? "voice-dialogue-current" : "voice-dialogue-previous"}`}
                style={{
                  opacity: current && dialogueVisible ? 1 : 0,
                  filter:
                    current && dialogueVisible ? "blur(0px)" : "blur(10px)",
                  transitionDelay: current ? "150ms" : "0ms",
                  transitionDuration: current
                    ? "450ms, 450ms, 1100ms"
                    : "1400ms",
                  transform: current
                    ? `translateY(${dialogueVisible ? "0" : "40px"})`
                    : "translateY(calc(-100% - 48px))",
                }}
              >
                <span className="sr-only">{message.text}</span>
                <span aria-hidden="true">
                  {Array.from(message.text, (character, characterIndex) => (
                    <span
                      key={characterIndex}
                      className="transition-colors duration-300 ease-linear motion-reduce:transition-none"
                      style={{
                        color:
                          current && !dialogueVisible
                            ? "rgba(255,255,255,0.1)"
                            : "white",
                        transitionDelay: current
                          ? `${150 + characterIndex * 55}ms`
                          : "0ms",
                      }}
                    >
                      {character}
                    </span>
                  ))}
                </span>
              </p>
            );
          })}
        </div>
        {error && (
          <p
            role="alert"
            className="absolute inset-x-4 top-4 text-center text-sm text-white"
          >
            {error}
          </p>
        )}
        <div
          className="absolute z-10 bottom-[4.812%] left-1/2 aspect-square w-[19.338%] flex items-center justify-center cursor-pointer rounded-full overflow-hidden"
          style={{
            transform: `translate(-50%,${checked ? "-75%" : "0%"})`,
            transition: checked
              ? "transform 0.525s cubic-bezier(.88,0,.75,1)"
              : "transform 0.45s ease-in-out",
          }}
        >
          <div
            className="absolute inset-[auto_0_0_0] h-4 bg-[linear-gradient(to_top,rgba(255,255,255,0.1),rgba(255,255,255,0))] flex items-center justify-center origin-bottom"
            style={{
              opacity: checked ? 0 : 1,
              transform: checked ? "scaleY(3)" : "scaleY(1)",
              transition: `opacity ${checked ? "0.2s 0.1s" : "0.1s 0.4s"} ease-in-out, transform ${checked ? "0.2s 0s ease-in" : "0.1s 0.4s ease-out"}`,
            }}
          />
          <svg
            className="pointer-events-none"
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M16 25.6667H15.444C13.1776 25.6669 10.9846 24.863 9.25532 23.3981C7.526 21.9332 6.37247 19.9022 6 17.6667M16 25.6667H16.556C18.8224 25.6669 21.0154 24.863 22.7447 23.3981C24.474 21.9332 25.6275 19.9022 26 17.6667M16 25.6667V29.6667M10 9C10 7.4087 10.6321 5.88258 11.7574 4.75736C12.8826 3.63214 14.4087 3 16 3C17.5913 3 19.1174 3.63214 20.2426 4.75736C21.3679 5.88258 22 7.4087 22 9V15.6667C22 17.258 21.3679 18.7841 20.2426 19.9093C19.1174 21.0345 17.5913 21.6667 16 21.6667C14.4087 21.6667 12.8826 21.0345 11.7574 19.9093C10.6321 18.7841 10 17.258 10 15.6667V9Z"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              stroke="white"
            />
          </svg>
          <input
            className="absolute inset-0 h-full w-full cursor-pointer touch-manipulation appearance-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            type="checkbox"
            aria-label="Toggle voice screen"
            checked={checked}
            onChange={(event) => toggleMorph(event.currentTarget.checked)}
          />
        </div>
        <div
          className="absolute bottom-8.5 left-4 right-4 h-11 bg-white/10 rounded-full overflow-hidden"
          style={{
            transform: `translateY(${checked ? "0%" : "120%"})`,
            opacity: checked ? 1 : 0,
            transition: checked
              ? "transform 0.2s 0.3s ease-out, opacity 0.2s 0.3s ease-in-out, filter 0.2s ease-in-out"
              : "transform 0.3s 0s ease-in, opacity 0.2s 0s ease-in-out, filter 0.2s ease-in-out",
            // filter: checked ? "blur(0px)" : "blur(4px)",
          }}
        >
          <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_bottom,white_0%,black_16%,black_84%,white_100%)] rounded-full overflow-hidden"></div>
          <div className="absolute inset-px p-3.75 pr-2.25 bg-[#1A1A1A] flex items-center justify-between gap-4 rounded-full">
            <div className="p-1.25 w-full bg-white/5 flex items-center justify-start rounded-full">
              <div
                className="h-0.5 bg-[#00DDFF] rounded-full"
                style={{
                  width: checked ? "40px" : "0px",
                  transition: `width ${checked ? "0.2s 0.4s ease-out" : "0s 0.3s ease-in"}`,
                }}
              ></div>
            </div>
            <div className="flex items-center gap-2.5">
              <p className="font-geist font-medium tracking-[-0.02em] font-[16px]">
                0:42:32
              </p>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g clipPath="url(#clip0_734_2808)">
                  <path
                    d="M12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24Z"
                    fill="white"
                    fillOpacity="0.1"
                  />
                  <g
                    className="transform-fill origin-center"
                    style={{
                      transform: checked ? "rotate(130deg)" : "rotate(0deg)",
                      transition: `transform ${checked ? "0.2s 0.4s ease-out" : "0s 0.3s ease-in"}`,
                    }}
                  >
                    <path
                      d="M12 4V12"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="white"
                    />
                    <path d="M12 12V20" strokeWidth="1.5" opacity="0" />
                  </g>
                  <path
                    d="M12 12V7"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    stroke="white"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_734_2808">
                    <rect width="24" height="24" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
