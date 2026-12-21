"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowDown, ArrowUpRight, Play, Zap } from "lucide-react";
import { LOGO_MAP } from "@/data/logos";
import { LogoMark } from "./logo-mark";

const heroLogoIds = ["nike", "spotify", "apple", "instagram", "mcdonalds"];
const poses = [
  { x: -116, y: 34, rotate: -18 },
  { x: 112, y: -68, rotate: 15 },
  { x: 0, y: -12, rotate: -3 },
  { x: -88, y: -142, rotate: 9 },
  { x: 118, y: 110, rotate: 22 },
];

function HeroCard({ id, index, progress, reduced }: { id: string; index: number; progress: MotionValue<number>; reduced: boolean }) {
  const entry = LOGO_MAP.get(id)!;
  const pose = poses[index];
  const x = useTransform(progress, [0, 0.8], [pose.x, index * 3]);
  const y = useTransform(progress, [0, 0.8], [pose.y, index * 4]);
  const rotate = useTransform(progress, [0, 0.8], [pose.rotate, index * 1.5]);
  const scale = useTransform(progress, [0, 0.8], [1, 0.88]);
  return (
    <motion.div
      initial={{ opacity: 0, y: pose.y + 80, rotate: pose.rotate * 1.8, scale: 0.7 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.55 + index * 0.1, type: "spring", stiffness: 100, damping: 16 }}
      style={reduced ? { x: pose.x, y: pose.y, rotate: pose.rotate } : { x, y, rotate, scale }}
      className="absolute left-1/2 top-1/2 -ml-[76px] -mt-[88px] h-44 w-[152px] rounded-[1.8rem] border-2 border-ink p-4 shadow-[7px_7px_0_#171717] sm:-ml-[98px] sm:-mt-[110px] sm:h-56 sm:w-48"
    >
      <div className="relative grid h-full place-items-center overflow-hidden rounded-[1.2rem]" style={{ backgroundColor: entry.color, color: entry.ink === "dark" ? "#171717" : "#fff" }}>
        <span className="absolute left-3 top-3 font-mono text-[8px] font-bold uppercase tracking-widest opacity-60">Cut / 0{index + 1}</span>
        <LogoMark entry={entry} decorative className="h-[54%] w-[54%]" />
      </div>
    </motion.div>
  );
}

export function Hero({ onPlay }: { onPlay: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const headlineScale = useTransform(scrollYProgress, [0, 1], [1, 0.78]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.12]);
  const orbRotate = useTransform(scrollYProgress, [0, 1], [0, 140]);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden border-b-2 border-ink px-4 pb-8 pt-24 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 opacity-40 dot-grid" />
      <motion.div style={reduced ? undefined : { rotate: orbRotate }} className="pointer-events-none absolute -right-20 top-20 h-[38rem] w-[38rem] rounded-full border-[5rem] border-lime/70 sm:border-[7rem]" />
      <div className="pointer-events-none absolute left-[44%] top-16 h-24 w-24 rounded-full bg-coral/90 blur-3xl" />

      <div className="relative mx-auto grid min-h-[calc(100svh-8rem)] max-w-[1440px] grid-rows-[1fr_auto] lg:grid-cols-[1.22fr_0.78fr] lg:grid-rows-[1fr_auto] lg:gap-8">
        <motion.div style={reduced ? undefined : { y: headlineY, scale: headlineScale, opacity }} className="relative z-10 flex origin-left flex-col justify-center py-8 lg:py-0">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-5 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-3 py-1.5 font-mono text-[10px] font-black uppercase tracking-[0.13em]"><Zap size={12} fill="currentColor" /> The stall classic, recut</span>
            <span className="hidden font-mono text-[10px] font-bold uppercase tracking-widest text-ink/50 sm:inline">Gitam · Hyderabad</span>
          </motion.div>
          <h1 className="text-[clamp(4rem,10.8vw,10.5rem)] font-black uppercase leading-[0.76] tracking-[-0.075em]">
            {["Guess", "what’s", "missing."].map((line, index) => (
              <span key={line} className="block overflow-hidden pb-[0.09em]">
                <motion.span initial={{ y: "110%", rotate: 3 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: 0.15 + index * 0.12, duration: 0.75, ease: [0.22, 1, 0.36, 1] }} className={`block origin-left ${index === 2 ? "text-coral" : ""}`}>{line}</motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.6 }} className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center">
            <button onClick={onPlay} className="group inline-flex w-fit items-center gap-4 rounded-full border-2 border-ink bg-ink py-2 pl-7 pr-2 text-paper shadow-[5px_5px_0_#d9ff43] transition hover:-translate-y-1 hover:shadow-[8px_8px_0_#d9ff43] active:translate-y-0">
              <span className="text-base font-black uppercase tracking-wide">Start a run</span>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:rotate-12"><Play size={20} fill="currentColor" /></span>
            </button>
            <p className="max-w-[17rem] text-sm font-medium leading-relaxed text-ink/65">One familiar mark. Three missing pieces. Four possible answers. You’ve got this.</p>
          </motion.div>
        </motion.div>

        <motion.div style={reduced ? undefined : { opacity }} className="relative min-h-[320px] lg:min-h-0">
          <div className="absolute inset-0 lg:inset-y-8">
            {heroLogoIds.map((id, index) => <HeroCard key={id} id={id} index={index} progress={scrollYProgress} reduced={reduced} />)}
          </div>
          <motion.a href="#how-it-works" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} className="absolute bottom-2 right-0 hidden items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink/60 lg:flex">Scroll to complete <ArrowDown size={15} /></motion.a>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="z-10 grid grid-cols-3 border-t-2 border-ink pt-5 lg:col-span-2">
          {[ [String(LOGO_MAP.size), "hand-cut marks"], ["03", "ways to play"], ["0", "image downloads"] ].map(([value, label], index) => (
            <div key={label} className={`${index > 0 ? "border-l border-ink/20 pl-4 sm:pl-8" : ""}`}>
              <p className="font-mono text-2xl font-black tracking-tight sm:text-3xl">{value}</p>
              <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-ink/50 sm:text-[10px]">{label}</p>
            </div>
          ))}
          <a href="#collection" className="group col-span-3 mt-5 flex w-fit items-center gap-2 text-xs font-black uppercase tracking-wider sm:absolute sm:bottom-5 sm:right-0 sm:mt-0">Browse the logo vault <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></a>
        </motion.div>
      </div>
    </section>
  );
}
