import { Brain } from "lucide-react";
import { useEffect, useState } from "react";

type SplashScreenProps = {
  fadeOut?: boolean;
};

export default function SplashScreen({
  fadeOut = false,
}: SplashScreenProps) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setEntered(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#08090a] transition-all duration-700 ease-out ${
        fadeOut
          ? "pointer-events-none scale-105 opacity-0 blur-sm"
          : entered
            ? "scale-100 opacity-100 blur-0"
            : "scale-110 opacity-0 blur-md"
      }`}
    >
      <div className="absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/4 blur-3xl" />
        <div className="animate-float-soft absolute left-20 top-20 h-44 w-44 rounded-full bg-slate-400/6 blur-3xl" />
        <div className="animate-float-soft-delay absolute bottom-20 right-20 h-56 w-56 rounded-full bg-stone-300/5 blur-3xl" />
      </div>

      <div
        className={`relative flex flex-col items-center transition-all duration-700 ease-out ${
          fadeOut
            ? "translate-y-3 scale-95 opacity-0"
            : entered
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-5 scale-95 opacity-0"
        }`}
      >
        <div
          className={`mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/5 shadow-[0_0_40px_rgba(255,255,255,0.04)] transition-all delay-150 duration-700 ease-out ${
            fadeOut
              ? "translate-y-2 scale-90 opacity-0"
              : entered
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-6 scale-90 opacity-0"
          }`}
        >
          <Brain className="h-11 w-11 text-zinc-100" />
        </div>

        <h1
          className={`text-4xl font-semibold tracking-[0.22em] text-zinc-100 transition-all delay-300 duration-700 ease-out ${
            fadeOut
              ? "translate-y-2 opacity-0"
              : entered
                ? "translate-y-0 opacity-100"
                : "translate-y-5 opacity-0"
          }`}
        >
          SEGUNDO CEREBRO
        </h1>

        <p
          className={`mt-3 text-sm text-zinc-500 transition-all delay-500 duration-700 ease-out ${
            fadeOut
              ? "translate-y-2 opacity-0"
              : entered
                ? "translate-y-0 opacity-100"
                : "translate-y-5 opacity-0"
          }`}
        >
          Organizá tus eventos, tareas y proyectos
        </p>

        <div
          className={`mt-8 h-1.5 w-56 overflow-hidden rounded-full bg-zinc-800 transition-all delay-700 duration-700 ease-out ${
            fadeOut
              ? "scale-x-90 opacity-0"
              : entered
                ? "scale-x-100 opacity-100"
                : "scale-x-75 opacity-0"
          }`}
        >
          <div className="h-full w-full animate-pulse rounded-full bg-linear-to-r from-zinc-300/70 via-zinc-500/60 to-zinc-700/60" />
        </div>
      </div>
    </div>
  );
}