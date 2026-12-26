"use client";

import { interpolateRgb } from "d3-interpolate";
import { useEffect, useRef, useState } from "react";
import { updateGlowGradient } from "../components/Glows";
import gradientPalettes from "../components/gradients";

const skyOffsets = [
  0, 0.356819, 0.509117, 0.645951, 0.702694, 0.754461, 0.794085, 0.825401,
  0.855119, 0.882281, 0.906247, 0.922553, 0.938858, 0.96285, 0.985552, 1,
];

const skyBackgrounds = [
  interpolateRgb("#0027A6", "#5645C3"),
  interpolateRgb("#5645C3", "#B553B1"),
];
const skyPaletteIndices = [1, 10, 17];
const nightSkyColors = gradientPalettes.gradients[skyPaletteIndices[0]];

const followUpPrompts = [
  "What's been on your mind lately?",
  "Would you like to tell me more about that?",
  "What has felt important to you recently?",
  "Is there anything else you'd like to share?",
  "What's one thing you'd like to make space for today?",
  "How has that been for you?",
];

export default function Experiment3Page() {
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");
  const [dialogue, setDialogue] = useState<{ id: number; text: string }[]>([]);
  const [dialogueVisible, setDialogueVisible] = useState(false);
  const skyRef = useRef<SVGSVGElement>(null);
  const backgroundRef = useRef<SVGRectElement>(null);
  const bottomRef = useRef<SVGRectElement>(null);
  const requestRef = useRef(0);
  const cleanupRef = useRef<(() => void) | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const captureTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialogueTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialogueFrameRef = useRef(0);
  const dialogueReadyRef = useRef(Infinity);
  const dialogueIdRef = useRef(0);
  const lastPromptRef = useRef("");

  useEffect(
    () => () => {
      requestRef.current += 1;
      if (captureTimerRef.current) clearTimeout(captureTimerRef.current);
      if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current);
      cancelAnimationFrame(dialogueFrameRef.current);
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

  function updateSky(level: number) {
    const stops = skyRef.current?.querySelectorAll<SVGStopElement>(
      ".experiment-3-gradient stop",
    );
    if (!stops) return;
    const position = Math.max(0, Math.min(1, level)) * 2;
    const segment = Math.min(Math.floor(position), 1);
    const paletteIndex =
      skyPaletteIndices[segment] +
      (skyPaletteIndices[segment + 1] - skyPaletteIndices[segment]) *
        (position - segment);
    const colors = updateGlowGradient(
      stops,
      paletteIndex / (gradientPalettes.gradients.length - 1),
    );
    backgroundRef.current?.setAttribute(
      "fill",
      skyBackgrounds[segment](position - segment),
    );
    bottomRef.current?.setAttribute("fill", colors[colors.length - 1]);
  }

  async function startListening(context: AudioContext) {
    const request = ++requestRef.current;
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
      let frame = 0;
      let level = 0;
      let speechStartedAt = 0;
      let lastSpeechAt = 0;
      let speechPeak = 0;
      let lastVisualUpdate = 0;
      let lastVisualLevel = -1;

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
          const threshold = speechStartedAt
            ? Math.max(0.12, speechPeak * 0.5)
            : 0.12;
          if (target > threshold) {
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
      updateSky(0);
    } else {
      requestRef.current += 1;
      cleanupRef.current?.();
      cleanupRef.current = null;
      closeAudioContext();
    }
    if (captureTimerRef.current) clearTimeout(captureTimerRef.current);
    if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current);
    cancelAnimationFrame(dialogueFrameRef.current);
    dialogueReadyRef.current = Infinity;
    setDialogue([]);
    setDialogueVisible(false);
    setError("");
    setChecked(checked);
    if (checked && context) {
      const audioContext = context;
      captureTimerRef.current = setTimeout(
        () => {
          captureTimerRef.current = null;
          void startListening(audioContext);
        },
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 700,
      );
      dialogueTimerRef.current = setTimeout(() => {
        const prompt = "How are you feeling today?";
        lastPromptRef.current = prompt;
        dialogueReadyRef.current = performance.now() + 1000;
        showPrompt(prompt);
        dialogueTimerRef.current = null;
      }, 1200);
    }
  }
  return (
    <div className="app-shell flex flex-1 items-center justify-center">
      <main className="voice-screen group relative isolate aspect-[393/852] w-[min(100%,393px,46.12676dvh)] bg-[#161B2E] overflow-hidden [--voice-level:0]">
        <svg
          ref={skyRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full transition-opacity motion-reduce:transition-none"
          style={{
            opacity: checked ? 1 : 0,
            transitionDuration: checked ? "0.525s" : "0.45s",
            transitionTimingFunction: checked
              ? "cubic-bezier(.88,0,.75,1)"
              : "ease-in-out",
          }}
          viewBox="0 0 393 852"
          fill="none"
        >
          <rect ref={backgroundRef} width="393" height="852" fill="#0027A6" />
          <rect
            ref={bottomRef}
            y="688"
            width="393"
            height="164"
            fill={nightSkyColors[15]}
            opacity="0.54"
          />
          <g
            className="transition-transform motion-reduce:transition-none"
            style={{
              transformBox: "view-box",
              transformOrigin: "196.5px 688px",
              transform: checked ? "scale(1, 1)" : "scale(0.35, 0.82)",
              transitionDuration: checked ? "0.525s" : "0.45s",
              transitionTimingFunction: checked
                ? "cubic-bezier(.88,0,.75,1)"
                : "ease-in-out",
            }}
          >
            <rect
              y="-967"
              x="-516"
              width="1426"
              height="1655"
              fill="url(#experiment-3-sky)"
              opacity="0.54"
            />
          </g>
          <defs>
            <radialGradient
              id="experiment-3-sky"
              className="experiment-3-gradient"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(197 -139.5) rotate(90) scale(827.5 713)"
            >
              {nightSkyColors.map((color, index) => (
                <stop
                  key={skyOffsets[index]}
                  offset={skyOffsets[index]}
                  stopColor={color}
                />
              ))}
            </radialGradient>
          </defs>
        </svg>
        <img
          src="/status-bar.png"
          alt="Status Bar"
          className="absolute z-100 inset-[0_0_auto_0] object-cover"
        />

        <div className="absolute z-1 top-[71px] left-3 right-3 flex items-center justify-between">
          <a
            href="/"
            className="relative w-12 h-12 bg-white/10 flex items-center justify-center rounded-full"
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
                  top: "min(50%, max(125px, calc(100% - 350px)))",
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
            className="absolute inset-x-4 top-4 z-20 text-center text-sm text-white"
          >
            {error}
          </p>
        )}
        <div
          className="absolute z-10 bottom-[131px] left-1/2 w-[76px] h-[76px] flex items-center justify-center cursor-pointer rounded-[38px] overflow-hidden"
          style={{
            width: checked ? "300px" : "76px",
            backgroundColor: checked ? "transparent" : "rgba(172,191,255,0.15)",
            transform: `translate(-50%,${checked ? "-33px" : "0px"})`,
            transition: checked
              ? "transform 0.525s cubic-bezier(.88,0,.75,1), background-color 0.2s ease-in-out, width 0.525s ease-in"
              : "transform 0.45s ease-in-out, background-color 0.2s 0.3s ease-in-out, width 0.45s ease-out",
          }}
        >
          <svg
            className="absolute inset-0"
            style={{
              opacity: checked ? 0 : 1,
              transition: checked
                ? "opacity 0.2s ease-in-out"
                : "opacity 0.2s 0.3s ease-in-out",
            }}
            width="76"
            height="76"
            viewBox="0 0 76 76"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="38"
              cy="38"
              r="37.5"
              stroke="url(#paint0_linear_745_4911)"
              strokeOpacity="0.25"
            />
            <defs>
              <linearGradient
                id="paint0_linear_745_4911"
                x1="38"
                y1="0"
                x2="38"
                y2="76"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="0.5" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
            </defs>
          </svg>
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
          className="absolute bottom-[113px] left-1/2 h-11 w-[calc(100%-32px)] bg-white/10 rounded-full overflow-hidden"
          style={{
            clipPath: checked
              ? "inset(0 round 22px)"
              : "inset(0 calc(50% - 60px) round 22px)",
            transform: `translate(-50%, ${checked ? "0%" : "120%"})`,
            opacity: checked ? 1 : 0,
            transition: checked
              ? "transform 0.2s 0.3s ease-out, opacity 0.2s 0.3s ease-in-out, clip-path 0.2s 0.3s ease-out"
              : "transform 0.3s ease-in, opacity 0.2s ease-in-out, clip-path 0.2s ease-in",
            // filter: checked ? "blur(0px)" : "blur(4px)",
          }}
        >
          {/* <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_bottom,white_0%,black_16%,black_84%,white_100%)] rounded-full overflow-hidden"></div> */}
          <div className="absolute inset-px p-3.75 pr-2.25 flex items-center justify-between gap-4 rounded-full">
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
        <svg
          className="absolute inset-[auto_0_0_0]"
          width="393"
          height="169"
          viewBox="0 0 393 169"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M80.1587 72H312.841C350.629 72 369.522 72 381.261 61.4558C392.985 50.9248 393 33.9834 393 0.12692L393 169H0V0C0 33.9411 0 50.9117 11.739 61.4558C23.4779 72 42.3715 72 80.1587 72Z"
            fill="black"
          />
        </svg>
        <img
          src="/bottom-menu.png"
          alt="Bottom Menu"
          className="absolute z-100 inset-[auto_0_22px_0] object-cover"
        />
      </main>
    </div>
  );
}
