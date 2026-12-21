"use client";

import { useId } from "react";
import type { LogoCut, LogoEntry } from "@/data/logos";

interface LogoMarkProps {
  entry: LogoEntry;
  revealed?: boolean;
  className?: string;
  decorative?: boolean;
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
  const maskId = `cut-${useId().replace(/:/g, "")}`;

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : revealed ? `${entry.name} logo` : "A familiar logo with several substantial sections missing"}
      shapeRendering="geometricPrecision"
    >
      {!revealed && (
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
            <rect width="24" height="24" fill="white" />
            {entry.cuts.map((cut, index) => <MaskCut key={`${cut.kind}-${index}`} cut={cut} />)}
          </mask>
        </defs>
      )}
      <path d={entry.icon.path} fill="currentColor" mask={revealed ? undefined : `url(#${maskId})`} />
    </svg>
  );
}
