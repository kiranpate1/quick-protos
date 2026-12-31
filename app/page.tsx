"use client";

import { useEffect, useRef, useState } from "react";
import { Glows, updateGlowGradient } from "./components/Glows";
import Aurora from "./components/Aurora";
import Liquid from "./components/Liquid";
import Glass from "./components/Glass";
import Orb, { Orb2, OrbLight, Orb2Light } from "./components/Orb";
import { createRippleController, Ripple } from "./components/SoundVisuals";

type ListeningState = "idle" | "starting" | "listening" | "error";

const designs = [
  { id: "glow", label: "Glow", theme: "dark", visual: "glow" },
  { id: "orb", label: "Orb", theme: "dark", visual: "orb" },
  { id: "orb-light", label: "Orb light", theme: "light", visual: "orb-light" },
  { id: "orb-2", label: "Orb 2", theme: "dark", visual: "orb-2" },
  {
    id: "orb-2-light",
    label: "Orb 2 light",
    theme: "light",
    visual: "orb-2-light",
  },
  { id: "ripple", label: "Ripple", theme: "light", visual: "ripple" },
  {
    id: "ripple-simple",
    label: "Ripple simple",
    theme: "light",
    visual: "ripple",
  },
  { id: "ripple-dark", label: "Ripple dark", theme: "dark", visual: "ripple" },
  { id: "aurora", label: "Aurora", theme: "dark", visual: "aurora" },
  {
    id: "aurora-light",
    label: "Aurora light",
    theme: "light",
    visual: "aurora",
  },
  { id: "liquid", label: "Liquid", theme: "light", visual: "liquid" },
  { id: "glass", label: "Glass", theme: "light", visual: "glass" },
] as const;

const visuals = [
  { id: "glow", Component: Glows },
  { id: "orb", Component: Orb },
  { id: "orb-light", Component: OrbLight },
  { id: "orb-2", Component: Orb2 },
  { id: "orb-2-light", Component: Orb2Light },
  { id: "ripple", Component: Ripple },
] as const;

export default function Home() {
  const [status, setStatus] = useState<ListeningState>("idle");
  const [error, setError] = useState("");
  const [activeDesign, setActiveDesign] =
    useState<(typeof designs)[number]["id"]>("glow");
  const screenRef = useRef<HTMLElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const requestRef = useRef(0);

  useEffect(() => {
    return () => {
      requestRef.current += 1;
      cleanupRef.current?.();
    };
  }, []);

  async function startListening() {
    const request = ++requestRef.current;
    setStatus("starting");
    setError("");
    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (request !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      context = new AudioContext();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);

      const samples = new Float32Array(analyser.fftSize);
      const gradientStops = screenRef.current?.querySelectorAll<SVGStopElement>(
        ".voice-gradient stop",
      );
      const rippleCanvas =
        screenRef.current?.querySelector<HTMLCanvasElement>(".ripple-canvas");
      const ripple = rippleCanvas ? createRippleController(rippleCanvas) : null;
      let frame = 0;
      let level = 0;

      const update = () => {
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) sum += sample * sample;
        const amplitude = Math.sqrt(sum / samples.length) * 12;
        const target = Math.min(1, amplitude);
        const design = screenRef.current?.dataset.design;
        const smoothing =
          target > level
            ? design === "aurora" || design === "aurora-light"
              ? 0.22
              : 0.18
            : design === "aurora" || design === "aurora-light"
              ? 0.065
              : 0.045;
        level += (target - level) * smoothing;
        screenRef.current?.style.setProperty("--voice-level", level.toFixed(3));
        if (design === "glass") {
          const glassAmplitude = amplitude * 0.75;
          screenRef.current?.style.setProperty(
            "--glass-input",
            Math.min(1, glassAmplitude).toFixed(3),
          );
          screenRef.current?.style.setProperty(
            "--glass-boost",
            Math.min(1, Math.max(0, (glassAmplitude - 1) / 0.8)).toFixed(3),
          );
        }
        if (gradientStops) updateGlowGradient(gradientStops, level);
        ripple?.update(
          level,
          target,
          performance.now(),
          design === "ripple" ||
            design === "ripple-simple" ||
            design === "ripple-dark",
          design === "ripple-dark",
          design === "ripple-simple",
        );
        frame = requestAnimationFrame(update);
      };

      cleanupRef.current = () => {
        cancelAnimationFrame(frame);
        ripple?.dispose();
        source.disconnect();
        stream?.getTracks().forEach((track) => track.stop());
        void context?.close();
        screenRef.current?.style.setProperty("--voice-level", "0");
        screenRef.current?.style.setProperty("--glass-input", "0");
        screenRef.current?.style.setProperty("--glass-boost", "0");
      };
      update();
      setStatus("listening");
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (context) void context.close();
      if (request !== requestRef.current) return;
      setError(
        "Microphone unavailable. Check your browser permissions and try again.",
      );
      setStatus("error");
    }
  }

  function stopListening() {
    requestRef.current += 1;
    cleanupRef.current?.();
    cleanupRef.current = null;
    setStatus("idle");
  }

  const selectedDesign = designs.find((design) => design.id === activeDesign)!;
  const lightRipple =
    activeDesign === "ripple" ||
    activeDesign === "ripple-simple" ||
    activeDesign === "aurora-light" ||
    activeDesign === "orb-light" ||
    activeDesign === "orb-2-light" ||
    activeDesign === "liquid" ||
    activeDesign === "glass";
  const darkRipple = activeDesign === "ripple-dark";
  const listening = status === "listening";

  return (
    <div className="app-shell flex flex-1 items-center justify-center">
      <main
        ref={screenRef}
        className="voice-screen group relative isolate h-[min(100dvh,852px)] min-h-[360px] w-[min(100%,393px)] overflow-hidden [--voice-level:0]"
        data-listening={status === "listening"}
        data-design={activeDesign}
        data-theme={selectedDesign.theme}
      >
        {visuals.map(({ id, Component }) => (
          <div
            className="sound-design pointer-events-none absolute inset-0"
            hidden={id !== selectedDesign.visual}
            key={id}
            aria-hidden="true"
          >
            <Component />
          </div>
        ))}
        {selectedDesign.visual === "aurora" && (
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <Aurora light={activeDesign === "aurora-light"} />
          </div>
        )}
        {selectedDesign.visual === "liquid" && (
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <Liquid />
          </div>
        )}
        {selectedDesign.visual === "glass" && (
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <Glass />
          </div>
        )}
        <nav
          className={[
            "design-nav absolute left-6 right-28 z-2j top-[max(24px,env(safe-area-inset-top))] rounded-full border",
            selectedDesign.theme === "light"
              ? "border-[#172e2b]/12 bg-[#f3f4f3] text-[#1b3531] [color-scheme:light]"
              : "border-white/18 bg-[#252527] text-[#f3f3f3]",
          ].join(" ")}
          aria-label="Sound visualizations"
        >
          <select
            className={[
              "design-select w-full appearance-none max-w-[calc(100vw-48px)] min-h-[42px] cursor-pointer px-3.5 pr-4! text-[14px] font-medium",
              "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#7db6aa]",
            ].join(" ")}
            aria-label="Sound visualization"
            value={activeDesign}
            onChange={(event) =>
              setActiveDesign(
                event.target.value as (typeof designs)[number]["id"],
              )
            }
          >
            {designs.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7.20377 8C6.34461 8 5.88543 9.01192 6.45119 9.6585L11.2474 15.1399C11.6458 15.5952 12.3542 15.5952 12.7526 15.1399L17.5488 9.6585C18.1146 9.01192 17.6554 8 16.7962 8H7.20377Z"
              fillRule="evenodd"
              clipRule="evenodd"
              fill="currentColor"
            />
          </svg>
        </nav>
        <div className="absolute right-6 top-[max(24px,env(safe-area-inset-top))] flex flex-col">
          <a className="underline" href="/experiment-2">
            Experiment 2
          </a>
          <a className="underline" href="/experiment-3">
            Experiment 3
          </a>
          <a className="underline" href="/experiment-4">
            Experiment 4
          </a>
          <a className="underline" href="/experiment-5">
            Experiment 5
          </a>
          <a className="underline" href="/experiment-6">
            Experiment 6
          </a>
        </div>
        <button
          className={[
            "voice-controls absolute left-1/2 z-1 flex h-16 w-16 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full",
            activeDesign === "liquid" ||
            activeDesign === "glass" ||
            activeDesign === "orb" ||
            activeDesign === "orb-2" ||
            activeDesign === "orb-light" ||
            activeDesign === "orb-2-light"
              ? "bottom-[max(32px,env(safe-area-inset-bottom))]"
              : "top-1/2 -translate-y-1/2",
            "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#7db6aa]",
            lightRipple
              ? `transition-[background-color,color] duration-200 ${listening ? "bg-white text-black" : "bg-[#e2e2e2] text-[#5d5d5d]"}`
              : darkRipple
                ? `transition-[background-color,color] duration-200 ${listening ? "bg-[#17181c] text-[#f1f3f8]" : "bg-[#24252b] text-[#a0a5b4]"}`
                : listening
                  ? "text-[#c3dec0]"
                  : "text-white/45",
          ].join(" ")}
          type="button"
          disabled={status === "starting"}
          onClick={status === "listening" ? stopListening : startListening}
          aria-label={
            status === "starting"
              ? "Connecting microphone"
              : status === "listening"
                ? "Stop listening"
                : "Start listening"
          }
          aria-pressed={status === "listening"}
          title={status === "listening" ? "Stop listening" : "Start listening"}
        >
          <svg
            className="absolute inset-0"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              className={
                lightRipple
                  ? `transition-[stroke] duration-200 ${listening ? "[stroke:color-mix(in_srgb,#2155ff_calc(var(--voice-level)*100%),#e2e2e2)]" : "stroke-[#e2e2e2]"}`
                  : darkRipple
                    ? `transition-[stroke] duration-200 ${listening ? "[stroke:color-mix(in_srgb,#a0b9ff_calc(var(--voice-level)*100%),#464d67)]" : "stroke-[#464d67]"}`
                    : undefined
              }
              cx="32"
              cy="32"
              r="31"
              strokeWidth="2"
              stroke={
                status === "listening" && activeDesign === "glow"
                  ? "url(#paint1_radial_693_2485)"
                  : "currentColor"
              }
            />
          </svg>

          <svg
            className="relative w-8"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 14.9998H10M13 6.01855V7.51355C13 9.9773 10.4637 11.9811 8 11.9811C5.53625 11.9811 3 9.9773 3 7.51355V6.01855M8 11.9998V14.9998"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              stroke={
                status === "listening" && activeDesign === "glow"
                  ? "url(#paint1_radial_693_2485)"
                  : "currentColor"
              }
            />
            <path
              d="M11 3C11 1.34315 9.65685 0 8 0C6.34315 0 5 1.34315 5 3V7C5 8.65685 6.34315 10 8 10C9.65685 10 11 8.65685 11 7V3Z"
              fill={
                status === "listening" && activeDesign === "glow"
                  ? "url(#paint1_radial_693_2485)"
                  : "currentColor"
              }
            />
          </svg>
        </button>
        {error && (
          <p
            className={`voice-error absolute right-6 bottom-9 left-6 z-1 mx-auto max-w-[280px] text-center text-xs leading-[1.5] ${selectedDesign.theme === "light" ? "text-[#8c3d31]" : "text-[#ffd2be]"}`}
            role="alert"
          >
            {error}
          </p>
        )}
      </main>
    </div>
  );
}
