"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Clock3, Heart, Lightbulb, Volume2, VolumeX, X } from "lucide-react";
import { GAME_MODES, type GameModeId } from "@/lib/game";

interface StartModalProps {
  open: boolean;
  initialName: string;
  initialMode: GameModeId;
  sound: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onStart: (name: string, mode: GameModeId) => void;
}

export function StartModal({ open, initialName, initialMode, sound, onToggleSound, onClose, onStart }: StartModalProps) {
  const [name, setName] = useState(initialName);
  const [mode, setMode] = useState<GameModeId>(initialMode);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(initialName);
    setMode(initialMode);
    setError("");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", escape);
    };
  }, [initialMode, initialName, onClose, open]);

  const submit = () => {
    const cleaned = name.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 18);
    if (cleaned.length < 2) {
      setError("Add at least 2 characters so we can put you on the board.");
      return;
    }
    onStart(cleaned, mode);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] grid items-end bg-ink/55 p-0 backdrop-blur-sm sm:place-items-center sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="start-title"
            initial={{ y: 80, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="max-h-[94svh] w-full overflow-y-auto rounded-t-[2rem] border-2 border-ink bg-paper p-5 shadow-[10px_10px_0_#d9ff43] sm:max-w-2xl sm:rounded-[2rem] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div><p className="font-mono text-[10px] font-black uppercase tracking-[0.18em] text-coral">No sign-up. No email. Just play.</p><h2 id="start-title" className="mt-2 text-4xl font-black uppercase tracking-[-0.055em]">Pick your run.</h2></div>
              <button onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink hover:bg-lime" aria-label="Close start dialog"><X size={19} /></button>
            </div>

            <label className="mt-6 block text-xs font-black uppercase tracking-wider" htmlFor="player-name">What should we call you?</label>
            <input id="player-name" autoFocus value={name} onChange={(event) => { setName(event.target.value); setError(""); }} onKeyDown={(event) => { if (event.key === "Enter") submit(); }} maxLength={18} placeholder="First name or team name" className="mt-2 w-full rounded-2xl border-2 border-ink bg-white px-4 py-3.5 text-lg font-bold outline-none placeholder:font-medium placeholder:text-ink/35 focus:shadow-[4px_4px_0_#d9ff43]" />
            {error && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-xs font-bold text-coral" role="alert">{error}</motion.p>}

            <div className="mt-6 grid gap-2.5">
              {(Object.values(GAME_MODES)).map((item) => (
                <button key={item.id} onClick={() => setMode(item.id)} className={`relative rounded-2xl border-2 p-4 text-left transition ${mode === item.id ? "border-ink bg-lime shadow-[3px_3px_0_#171717]" : "border-ink/15 bg-white/45 hover:border-ink"}`}>
                  <div className="flex items-start justify-between gap-3"><div><p className="text-base font-black uppercase tracking-tight">{item.name}</p><p className="mt-1 text-xs leading-relaxed text-ink/60">{item.strapline}</p></div><span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink ${mode === item.id ? "bg-ink text-lime" : "bg-transparent text-transparent"}`}><Check size={13} strokeWidth={3} /></span></div>
                  <p className="mt-3 font-mono text-[9px] font-bold uppercase tracking-wider text-ink/55">{item.description}</p>
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-y border-ink/15 py-3 text-[10px] font-bold uppercase tracking-wide text-ink/55">
              <span className="flex items-center gap-1.5"><Clock3 size={13} /> Beat the clock</span><span className="flex items-center gap-1.5"><Heart size={13} /> Keep your lives</span><span className="flex items-center gap-1.5"><Lightbulb size={13} /> H removes 2 answers</span>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <button onClick={onToggleSound} className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-ink hover:bg-white" aria-label={sound ? "Mute game sound" : "Enable game sound"}>{sound ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>
              <button onClick={submit} className="group flex flex-1 items-center justify-between rounded-full bg-ink py-2 pl-6 pr-2 text-paper transition hover:bg-coral hover:text-ink"><span className="text-sm font-black uppercase tracking-wide">Let’s play</span><span className="grid h-10 w-10 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:translate-x-1"><ArrowRight size={19} /></span></button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
