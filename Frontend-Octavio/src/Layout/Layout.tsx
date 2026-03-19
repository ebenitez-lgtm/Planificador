import type { ReactNode } from "react";
import { useState } from "react";
import {
  ArrowRight,
  Bell,
  Brain,
  CalendarDays,
  Clock3,
  Plus,
  Settings2,
} from "lucide-react";
import LoginModal from "../components/LoginModal";

export type Section =
  | "dashboard"
  | "calendario"
  | "eventos"
  | "configuracion";

type LayoutProps = {
  children: ReactNode;
  activeSection: Section;
  onSectionChange: (section: Section) => void;
};

const sectionLabel: Record<Section, string> = {
  dashboard: "Panel",
  calendario: "Calendario",
  eventos: "Eventos",
  configuracion: "Configuración",
};

export default function Layout({
  children,
  activeSection,
  onSectionChange,
}: LayoutProps) {
  const [openLogin, setOpenLogin] = useState(false);

  const proximosEventos = [
    { titulo: "Entrega del TP final", hora: "Hoy · 19:30", dot: "bg-zinc-300" },
    { titulo: "Reunión de equipo", hora: "Mañana · 18:00", dot: "bg-zinc-500" },
    { titulo: "Llamado con cliente", hora: "Vie · 10:15", dot: "bg-zinc-700" },
  ];

  return (
    <>
      <div className="relative min-h-screen overflow-hidden bg-[#08090a] text-zinc-100">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(236,72,153,0.14),transparent_24%),radial-gradient(circle_at_top_right,rgba(255,255,255,0.05),transparent_20%),radial-gradient(circle_at_bottom_left,rgba(244,114,182,0.08),transparent_22%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.04),transparent_24%),radial-gradient(circle_at_center,rgba(255,255,255,0.025),transparent_42%)]" />

          <div
            className="absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          <div className="absolute left-[8%] top-[12%] h-56 w-56 rounded-full bg-pink-500/10 blur-3xl" />
          <div className="absolute bottom-[10%] right-[8%] h-72 w-72 rounded-full bg-fuchsia-400/10 blur-3xl" />
        </div>

        <div className="relative z-10 flex min-h-screen">
          <aside className="hidden w-80 shrink-0 border-r border-white/5 bg-[#090a0b]/88 px-6 py-7 backdrop-blur-xl xl:flex xl:flex-col">
            <div className="mb-8 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center">
                <Brain className="h-10 w-10 text-pink-400" />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.38em] text-zinc-600">
                  Workspace
                </p>
                <h1 className="mt-1 text-lg font-semibold tracking-tight text-zinc-100">
                  SEGUNDO CEREBRO 2.0
                </h1>
              </div>
            </div>

            <div className="rounded-4xl border border-white/8 bg-white/3 p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                    Agenda
                  </p>
                  <h2 className="mt-2 text-base font-semibold text-zinc-100">
                    Eventos próximos
                  </h2>
                </div>

                <CalendarDays className="h-4 w-4 text-zinc-600" />
              </div>

              <div className="space-y-4">
                {proximosEventos.map((evento) => (
                  <div
                    key={evento.titulo}
                    className="rounded-3xl border border-white/6 bg-black/20 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className={`mt-1 h-2.5 w-2.5 rounded-full ${evento.dot}`} />
                      <div>
                        <h3 className="text-sm font-medium text-zinc-100">
                          {evento.titulo}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-500">{evento.hora}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-4xl border border-white/8 bg-white/3 p-5">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                Acciones rápidas
              </p>

              <div className="mt-5 space-y-3">
                <button
                  onClick={() => onSectionChange("eventos")}
                  className={`flex w-full items-center justify-between rounded-3xl border px-4 py-3 text-left transition ${
                    activeSection === "eventos"
                      ? "border-pink-400/20 bg-pink-500/8"
                      : "border-white/6 bg-black/20 hover:bg-white/4"
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm text-zinc-200">
                    <Plus className="h-4 w-4 text-pink-300" />
                    Nuevo evento
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-600" />
                </button>

                <button
                  onClick={() => onSectionChange("calendario")}
                  className={`flex w-full items-center justify-between rounded-3xl border px-4 py-3 text-left transition ${
                    activeSection === "calendario"
                      ? "border-pink-400/20 bg-pink-500/8"
                      : "border-white/6 bg-black/20 hover:bg-white/4"
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm text-zinc-200">
                    <CalendarDays className="h-4 w-4 text-zinc-300" />
                    Abrir calendario
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-600" />
                </button>

                <button
                  onClick={() => onSectionChange("configuracion")}
                  className={`flex w-full items-center justify-between rounded-3xl border px-4 py-3 text-left transition ${
                    activeSection === "configuracion"
                      ? "border-pink-400/20 bg-pink-500/8"
                      : "border-white/6 bg-black/20 hover:bg-white/4"
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm text-zinc-200">
                    <Settings2 className="h-4 w-4 text-zinc-300" />
                    Ajustes
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-600" />
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-4xl border border-white/8 bg-linear-to-br from-white/4 to-white/1.5 p-5">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                Ritmo de hoy
              </p>

              <div className="mt-6 flex items-end justify-between">
                <div>
                  <p className="text-4xl font-semibold text-zinc-100">82%</p>
                  <p className="mt-2 text-sm text-zinc-500">
                    enfoque completado
                  </p>
                </div>

                <Clock3 className="h-5 w-5 text-zinc-600" />
              </div>

              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full w-[82%] rounded-full bg-linear-to-r from-pink-400/80 via-fuchsia-400/70 to-zinc-400/70" />
              </div>
            </div>
          </aside>

          <div className="flex flex-1 flex-col p-4 md:p-6">
            <div className="mb-4 flex items-center justify-between rounded-full border border-white/6 bg-white/3 px-4 py-3 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-pink-400" />
                <p className="text-[11px] uppercase tracking-[0.38em] text-zinc-600">
                  Vista actual · {sectionLabel[activeSection]}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button className="flex h-10 w-10 items-center justify-center rounded-full border border-white/6 bg-black/20 transition hover:bg-white/4">
                  <Bell className="h-4 w-4 text-zinc-300" />
                </button>

                <button
                  onClick={() => setOpenLogin(true)}
                  className="rounded-full border border-white/6 bg-black/20 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/4"
                >
                  Iniciar sesión
                </button>
              </div>
            </div>

            <main className="flex-1 rounded-4xl border border-white/6 bg-[#0b0c0d]/88 p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.015)] backdrop-blur-sm md:p-6">
              {children}
            </main>
          </div>
        </div>
      </div>

      <LoginModal open={openLogin} onClose={() => setOpenLogin(false)} />
    </>
  );
}