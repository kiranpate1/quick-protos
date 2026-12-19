"use client";

import { useEffect, useId, useRef } from "react";
import gradientPalettes from "./gradients";

const offsets = [
  0, 0.356819, 0.509117, 0.645951, 0.702694, 0.754461, 0.794085, 0.825401,
  0.855119, 0.882281, 0.906247, 0.922553, 0.938858, 0.96285, 0.985552, 1,
];

const rotationLowThreshold = 0.15;
const rotationHighThreshold = 0.85;
const rotationThresholdBuffer = 0.05;

const paletteChannels = gradientPalettes.gradientsFull.map((palette) =>
  palette.map((color) =>
    [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16)),
  ),
);

export default function Orb({
  rotating = false,
  light = false,
}: {
  rotating?: boolean;
  light?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const id = useId();
  const skyId = `${id}-sky`;
  const shadeId = `${id}-shade`;

  useEffect(() => {
    const svg = svgRef.current;
    const screen = svg?.closest("main");
    const sky = svg?.querySelector<SVGRadialGradientElement>(".orb-sky");
    const shade = svg?.querySelector<SVGCircleElement>(".orb-shade");
    const stops = sky?.querySelectorAll<SVGStopElement>("stop");
    if (!screen || !sky || !stops) return;
    let oppositeSide = false;
    let speakingSide = false;
    let peakArmed = true;
    let silenceArmed = false;

    function update() {
      if (
        screen?.dataset.design !==
          (rotating
            ? light
              ? "orb-2-light"
              : "orb-2"
            : light
              ? "orb-light"
              : "orb") ||
        !sky ||
        !stops
      )
        return;
      const level = Math.max(
        0,
        Math.min(
          1,
          Number(screen.style.getPropertyValue("--voice-level")) || 0,
        ),
      );
      const phase = light ? 1 - level : level;
      const paletteStart = light ? Math.max(0, paletteChannels.length - 20) : 0;
      const position =
        paletteStart + phase * (paletteChannels.length - 1 - paletteStart);
      const skyPhase = position / (paletteChannels.length - 1);
      const lower = Math.floor(position);
      const upper = Math.min(lower + 1, paletteChannels.length - 1);
      const fraction = position - lower;

      stops.forEach((stop, index) => {
        const color = paletteChannels[lower][index].map(
          (channel, channelIndex) =>
            Math.round(
              channel +
                (paletteChannels[upper][index][channelIndex] - channel) *
                  fraction,
            ),
        );
        stop.setAttribute("stop-color", `rgb(${color.join(", ")})`);
      });

      if (rotating) {
        if (screen.dataset.listening !== "true") {
          oppositeSide = false;
          speakingSide = false;
          peakArmed = true;
          silenceArmed = false;
        } else {
          if (level < rotationHighThreshold - rotationThresholdBuffer)
            peakArmed = true;
          if (
            level > rotationLowThreshold + rotationThresholdBuffer &&
            !silenceArmed
          ) {
            speakingSide = oppositeSide;
            silenceArmed = true;
          }
          if (level >= rotationHighThreshold && peakArmed) {
            oppositeSide = !oppositeSide;
            peakArmed = false;
          }
          if (level <= rotationLowThreshold && silenceArmed) {
            oppositeSide = !speakingSide;
            silenceArmed = false;
          }
        }
        const rotationLevel = Math.max(
          0,
          Math.min(
            (level - rotationLowThreshold) /
              (rotationHighThreshold - rotationLowThreshold),
            1,
          ),
        );
        const angle =
          (oppositeSide ? 360 - rotationLevel * 180 : rotationLevel * 180) +
          (light ? 180 : 0);
        const firstHalf = Math.min(skyPhase * 2, 1);
        const secondHalf = Math.max(skyPhase * 2 - 1, 0);
        const centerX = 59 + firstHalf;
        const centerY = 62 - 61.5 * firstHalf - 2 * secondHalf;
        const height = 58 + 61.5 * firstHalf + 2 * secondHalf;
        const width = 82 + 42 * firstHalf - 19 * secondHalf;
        sky.setAttribute(
          "gradientTransform",
          `rotate(${angle} 60 60) translate(${centerX} ${centerY}) rotate(90) scale(${height} ${width})`,
        );
        svg
          ?.querySelector(".orb-shade-gradient")
          ?.setAttribute("gradientTransform", `rotate(${angle} 60 60)`);
      } else {
        const centerY = 62.0293 + (-17.5 - 62.0293) * skyPhase;
        const height = 58 + (137.5 - 58) * skyPhase;
        const width = 1 / ((1 - skyPhase) / 550.218 + skyPhase / 87);
        sky.setAttribute(
          "gradientTransform",
          `translate(59 ${centerY}) rotate(90) scale(${height} ${width})`,
        );
      }
      const shadeOpacity = rotating
        ? 1 - 0.4 * phase - 0.6 * Math.max(0, phase * 2 - 1)
        : Math.max(0, 1 - phase * 1.35);
      shade?.setAttribute("opacity", String(shadeOpacity));
    }

    const observer = new MutationObserver(update);
    observer.observe(screen, {
      attributes: true,
      attributeFilter: ["style", "data-design", "data-listening"],
    });
    update();
    return () => observer.disconnect();
  }, [rotating, light]);

  return (
    <div
      className={`flex h-full w-full items-center justify-center ${light ? "bg-white" : "bg-black"}`}
    >
      <svg
        ref={svgRef}
        className="size-30"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="60" fill={`url(#${skyId})`} />
        {!light && (
          <circle
            className="orb-shade"
            cx="60"
            cy="60"
            r="60"
            fill={`url(#${shadeId})`}
          />
        )}
        <defs>
          <radialGradient
            id={skyId}
            className="orb-sky"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform={
              rotating
                ? light
                  ? "rotate(180 60 60) translate(60 -1.5) rotate(90) scale(121.5 105)"
                  : "rotate(0 60 60) translate(59 62) rotate(90) scale(58 82)"
                : light
                  ? "translate(59 -17.5) rotate(90) scale(137.5 87)"
                  : "translate(59 62.0293) rotate(90) scale(58 550.218)"
            }
          >
            {gradientPalettes.gradientsFull[
              light ? gradientPalettes.gradientsFull.length - 1 : 0
            ].map((color, index) => (
              <stop
                key={offsets[index]}
                offset={offsets[index]}
                stopColor={color}
              />
            ))}
          </radialGradient>
          {!light && (
            <linearGradient
              id={shadeId}
              className="orb-shade-gradient"
              x1={rotating ? "59" : "59.002"}
              y1={rotating ? "-110.153" : "-99.1084"}
              x2={rotating ? "59" : "59.002"}
              y2={rotating ? "120" : "108.029"}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0.537286" />
              <stop offset="0.701548" stopOpacity="0.67" />
              <stop offset="0.921089" stopOpacity="0.107732" />
              <stop offset="1" stopOpacity="0" />
            </linearGradient>
          )}
        </defs>
      </svg>
    </div>
  );
}

export function Orb2() {
  return <Orb rotating />;
}

export function OrbLight() {
  return <Orb light />;
}

export function Orb2Light() {
  return <Orb rotating light />;
}
