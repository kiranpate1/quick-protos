import gradientPalettes from "./gradients";

const { gradients } = gradientPalettes;
export const initialGlowColors = gradients[0];

const offsets = [
  0, 0.356819, 0.509117, 0.645951, 0.702694, 0.754461, 0.794085, 0.825401,
  0.855119, 0.882281, 0.906247, 0.922553, 0.938858, 0.96285, 0.985552, 1,
];

const paletteChannels = gradients.map((palette) =>
  palette.map((color) =>
    [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16)),
  ),
);

export function updateGlowGradient(
  stops: NodeListOf<SVGStopElement>,
  level: number,
) {
  const position =
    Math.max(0, Math.min(1, level)) * (paletteChannels.length - 1);
  const lowerIndex = Math.floor(position);
  const upperIndex = Math.min(lowerIndex + 1, paletteChannels.length - 1);
  const fraction = position - lowerIndex;

  const colors = paletteChannels[lowerIndex].map((channels, index) => {
    const color = channels.map((channel, channelIndex) =>
      Math.round(
        channel +
          (paletteChannels[upperIndex][index][channelIndex] - channel) *
            fraction,
      ),
    );
    return `rgb(${color.join(", ")})`;
  });
  stops.forEach((stop, index) =>
    stop.setAttribute("stop-color", colors[index]),
  );
  return colors;
}

export function Glows() {
  return (
    <div className="horizon-design h-full w-full overflow-hidden bg-black">
      <svg
        className={[
          "block h-full w-full origin-bottom",
          "[opacity:clamp(0,calc(var(--voice-level)*5),1)]",
          "[transform:scale(calc(1.8_-_var(--voice-level)*0.8),calc(0.04_+_var(--voice-level)*0.96))]",
          "[mask-image:linear-gradient(to_bottom,transparent,#000_30%)]",
          "[will-change:opacity,transform]",
        ].join(" ")}
        width="100%"
        height="100%"
        viewBox="0 0 393 852"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <GlowSky />
      </svg>
    </div>
  );
}

export function GlowSky({ extendBottom = false }: { extendBottom?: boolean }) {
  return (
    <>
      <g clipPath="url(#clip0_693_2485)">
        <rect
          opacity="1"
          x="-237"
          y="-74"
          width="868"
          height={extendBottom ? "1126" : "952"}
          fill="url(#paint1_radial_693_2485)"
        />
        <rect
          x="-311"
          y="-115"
          width="1016"
          height="894"
          fill="url(#paint2_radial_693_2485)"
        />
      </g>
      <defs>
        <radialGradient
          id="paint1_radial_693_2485"
          className="voice-gradient"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(197 402) rotate(90) scale(476 434)"
        >
          {gradients[0].map((color, index) => (
            <stop
              key={offsets[index]}
              offset={offsets[index]}
              stopColor={color}
            />
          ))}
        </radialGradient>
        <radialGradient
          id="paint2_radial_693_2485"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(197 -78.3199) rotate(90) scale(857.32 404.85)"
        >
          <stop offset="0.537286" stopColor="#000000" />
          <stop offset="0.701548" stopColor="#000000" stopOpacity="0.67" />
          <stop offset="0.921089" stopColor="#000000" stopOpacity="0.107732" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
        <clipPath id="clip0_693_2485">
          <rect
            width="393"
            height={extendBottom ? "1052" : "852"}
            fill="white"
          />
        </clipPath>
      </defs>
    </>
  );
}
