"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff, RotateCcw, Search } from "lucide-react";
import { CATEGORIES, LOGOS, type LogoCategory } from "@/data/logos";
import { LogoMark, MONO_LOGO_STYLE } from "./logo-mark";

export function Collection() {
  const [category, setCategory] = useState<"All" | LogoCategory>("All");
  const [query, setQuery] = useState("");
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => LOGOS.filter((entry) => {
    const matchesCategory = category === "All" || entry.category === category;
    const matchesQuery = entry.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    return matchesCategory && matchesQuery;
  }), [category, query]);

  const toggle = (id: string) => setRevealed((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  return (
    <section id="collection" className="scroll-mt-24 bg-ink px-4 py-20 text-paper sm:px-6 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-lime">The incomplete collection · {LOGOS.length} marks</p>
            <h2 className="mt-4 max-w-4xl text-[clamp(2.7rem,6vw,6.5rem)] font-black uppercase leading-[0.86] tracking-[-0.065em]">Missing, not<br /><span className="text-lime">unrecognisable.</span></h2>
          </div>
          <div className="max-w-lg lg:justify-self-end">
            <p className="text-base leading-relaxed text-paper/65">Every real vector mark loses three regions, then gets sliced, warped, grayscale-ghosted and dithered. No canvas processing, remote image host or waiting. Tap any card to restore it and learn the story.</p>
            <div className="mt-5 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15"><motion.div className="h-full bg-lime" animate={{ width: `${(revealed.size / LOGOS.length) * 100}%` }} /></div>
              <span className="font-mono text-xs font-bold text-lime">{revealed.size}/{LOGOS.length} restored</span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-y border-white/15 py-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {CATEGORIES.map((item) => (
              <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${category === item ? "border-lime bg-lime text-ink" : "border-white/20 text-paper/70 hover:border-white/60 hover:text-white"}`}>{item}</button>
            ))}
          </div>
          <div className="flex gap-3">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 focus-within:border-lime xl:w-64">
              <Search size={16} className="shrink-0 text-paper/50" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a brand" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-paper/40" />
            </label>
            <button onClick={() => setRevealed(revealed.size === LOGOS.length ? new Set() : new Set(LOGOS.map((entry) => entry.id)))} className="flex shrink-0 items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:border-lime hover:text-lime">
              {revealed.size === LOGOS.length ? <RotateCcw size={15} /> : <Eye size={15} />}<span className="hidden sm:inline">{revealed.size === LOGOS.length ? "Reset" : "Restore all"}</span>
            </button>
          </div>
        </div>

        <motion.div layout className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((entry, index) => {
              const isRevealed = revealed.has(entry.id);
              return (
                <motion.button
                  layout
                  key={entry.id}
                  initial={{ opacity: 0, scale: 0.88, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: Math.min(index * 0.025, 0.25) }}
                  onClick={() => toggle(entry.id)}
                  className="group overflow-hidden rounded-[1.5rem] border border-white/15 bg-white/[0.055] text-left transition-colors [content-visibility:auto] [contain-intrinsic-size:260px] hover:border-lime/70"
                  aria-label={`${isRevealed ? "Hide" : "Reveal"} ${entry.name}`}
                >
                  <div className="relative grid aspect-square place-items-center overflow-hidden" style={MONO_LOGO_STYLE}>
                    <span className="absolute left-3 top-3 font-mono text-[9px] font-bold uppercase tracking-widest opacity-60">{String(LOGOS.indexOf(entry) + 1).padStart(2, "0")}</span>
                    <span className="absolute right-3 top-3 opacity-60">{isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}</span>
                    <motion.div animate={{ rotate: isRevealed ? 0 : -4, scale: isRevealed ? 1.08 : 1 }} className="grid h-full w-full place-items-center">
                      <LogoMark entry={entry} revealed={isRevealed} decorative className="h-[48%] w-[48%]" />
                    </motion.div>
                  </div>
                  <div className="p-3.5">
                    <p className="truncate text-sm font-black">{isRevealed || query ? entry.name : "Mystery mark"}</p>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-paper/45">{entry.category} · {entry.difficulty}</p>
                    <p className="mt-2 line-clamp-2 min-h-7 text-[10px] leading-snug text-paper/55">{isRevealed ? entry.fact : entry.missing}</p>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
        {filtered.length === 0 && <div className="py-20 text-center"><p className="text-xl font-black">No marks match “{query}”.</p><button onClick={() => { setQuery(""); setCategory("All"); }} className="mt-4 rounded-full bg-lime px-5 py-2 text-sm font-bold text-ink">Clear filters</button></div>}
      </div>
    </section>
  );
}
