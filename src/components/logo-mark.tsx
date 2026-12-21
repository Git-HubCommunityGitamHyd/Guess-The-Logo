"use client";

import { useId, useMemo } from "react";
import type { LogoCut, LogoEntry } from "@/data/logos";

export const MONO_LOGO_STYLE = { backgroundColor: "#c9c9c9", color: "#1c1c1c" } as const;
const SLICE_COUNT = 10;
const SLICE_HEIGHT = 24 / SLICE_COUNT;

interface LogoMarkProps {
  entry: LogoEntry;
  revealed?: boolean;
  className?: string;
  decorative?: boolean;
}

function seedFromString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

function distortionFor(id: string) {
  const seed = seedFromString(id);
  const phase = (seed % 628) / 100;
  const slices = Array.from({ length: SLICE_COUNT }, (_, index) => {
    const y = index * SLICE_HEIGHT;
    const x = Math.sin(phase + index * 1.37) * 2.65;
    const offsetY = Math.cos(phase * 0.7 + index * 1.91) * 0.72;
    const shear = Math.sin(phase * 1.3 + index * 0.88) * 9;
    const rotation = Math.cos(phase + index * 1.13) * 2.8;
    const scaleX = 1 + Math.sin(phase * 0.5 + index * 2.2) * 0.12;
    return { y, x, offsetY, shear, rotation, scaleX };
  });
  const clutter = Array.from({ length: 8 }, (_, index) => {
    const number = (offset: number) => ((seed * (index + 3) * (offset + 7)) % 220) / 10 + 1;
    const x1 = number(1);
    const y1 = number(2);
    const x2 = 24 - number(3) * 0.7;
    const y2 = 24 - number(4) * 0.65;
    const controlX = number(5);
    const controlY = number(6);
    return { d: `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${controlX.toFixed(1)} ${controlY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, width: 0.3 + (index % 3) * 0.16 };
  });
  return { seed, slices, clutter, outline: seed % 4 === 0 };
}

function MaskCut({ cut }: { cut: LogoCut }) {
  const angle = cut.angle ?? 0;
  if (cut.kind === "hole") {
    return <circle cx={cut.x} cy={cut.y} r={cut.size / 2} fill="black" />;
  }
  if (cut.kind === "band" || cut.kind === "slash") {
    return (
      <rect
        x={cut.kind === "slash" ? cut.x - cut.size / 2 : -8}
        y={cut.kind === "slash" ? -8 : cut.y - cut.size / 2}
        width={cut.kind === "slash" ? cut.size : 40}
        height={cut.kind === "slash" ? 40 : cut.size}
        fill="black"
        transform={`rotate(${angle} 12 12)`}
      />
    );
  }
  return <rect x={cut.x} y={cut.y} width={cut.size} height={cut.size} fill="black" />;
}

export function LogoMark({ entry, revealed = false, className = "", decorative = false }: LogoMarkProps) {
  const instance = useId().replace(/:/g, "");
  const sourceId = `source-${instance}`;
  const maskId = `mask-${instance}`;
  const filterId = `warp-${instance}`;
  const fragmentId = `fragments-${instance}`;
  const ditherId = `dither-${instance}`;
  const distortion = useMemo(() => distortionFor(entry.id), [entry.id]);

  return (
    <svg
      viewBox="-4 -4 32 32"
      className={className}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : revealed ? `${entry.name} logo` : "A severely distorted monochrome logo with sections missing"}
      shapeRendering="geometricPrecision"
    >
      <defs>
        <path id={sourceId} d={entry.icon.path} />
        {!revealed && (
          <>
            <pattern id={ditherId} width="1.1" height="1.1" patternUnits="userSpaceOnUse">
              <circle cx="0.28" cy="0.28" r="0.24" fill="black" />
            </pattern>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">
              <rect x="-4" y="-4" width="32" height="32" fill="white" />
              {entry.cuts.map((cut, index) => <MaskCut key={`${cut.kind}-${index}`} cut={cut} />)}
              <rect width="24" height="24" fill={`url(#${ditherId})`} />
            </mask>
            <filter id={filterId} filterUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36" colorInterpolationFilters="sRGB">
              <feColorMatrix in="SourceGraphic" type="saturate" values="0" result="monochrome" />
              <feTurbulence type="fractalNoise" baseFrequency="0.055 0.17" numOctaves="1" seed={distortion.seed % 97} result="noise" />
              <feDisplacementMap in="monochrome" in2="noise" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="displaced" />
              <feMorphology in="displaced" operator="erode" radius="0.1" />
            </filter>
            <g id={fragmentId}>
              {distortion.slices.map((slice, index) => (
                <g key={index} clipPath={`url(#slice-${instance}-${index})`}>
                  <use
                    href={`#${sourceId}`}
                    transform={`translate(${slice.x.toFixed(2)} ${slice.offsetY.toFixed(2)}) rotate(${slice.rotation.toFixed(2)} 12 12) skewX(${slice.shear.toFixed(2)}) scale(${slice.scaleX.toFixed(3)} 1)`}
                  />
                </g>
              ))}
            </g>
            {distortion.slices.map((slice, index) => (
              <clipPath key={index} id={`slice-${instance}-${index}`} clipPathUnits="userSpaceOnUse">
                <rect x="-6" y={slice.y - 0.09} width="36" height={SLICE_HEIGHT + 0.2} />
              </clipPath>
            ))}
          </>
        )}
      </defs>

      {revealed ? (
        <use href={`#${sourceId}`} fill="currentColor" />
      ) : (
        <>
          <g fill="none" stroke="currentColor" strokeLinecap="round" opacity="0.28" aria-hidden="true">
            {distortion.clutter.map((line, index) => <path key={index} d={line.d} strokeWidth={line.width} />)}
          </g>
          <g
            mask={`url(#${maskId})`}
            filter={`url(#${filterId})`}
            fill={distortion.outline ? "none" : "currentColor"}
            stroke="currentColor"
            strokeWidth={distortion.outline ? 0.34 : 0}
            strokeLinejoin="round"
            opacity="0.82"
          >
            <use
              href={`#${fragmentId}`}
              fill={distortion.outline ? "none" : "#555555"}
              stroke="#555555"
              strokeWidth={distortion.outline ? 0.34 : 0}
              opacity="0.55"
              transform="translate(-0.8 0.32)"
            />
            <use
              href={`#${fragmentId}`}
              fill={distortion.outline ? "none" : "#8b8b8b"}
              stroke="#8b8b8b"
              strokeWidth={distortion.outline ? 0.34 : 0}
              opacity="0.48"
              transform="translate(0.8 -0.32)"
            />
            <use href={`#${fragmentId}`} />
          </g>
        </>
      )}
    </svg>
  );
}
