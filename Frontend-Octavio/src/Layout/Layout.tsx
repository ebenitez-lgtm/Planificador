import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Compass,
  Flame,
  Gamepad2,
  GraduationCap,
  ListTodo,
  Settings2,
  Target,
  Wallet,
  X,
} from "lucide-react";
import LoginModal from "../components/LoginModal";
import { api, getAuthEmail, getAuthName, type Evento, type Tarea } from "../api/client";

export type Section =
  | "dashboard"
  | "tareas"
  | "finanzas"
  | "biblioteca"
  | "viajes"
  | "calendario"
  | "eventos"
  | "habitos"
  | "entrenamiento"
  | "estudio"
  | "planesComida"
  | "videojuegos"
  | "objetivos"
  | "configuracion";

type LayoutProps = {
  children: ReactNode;
  activeSection: Section;
  onSectionChange: (section: Section) => void;
};

const sectionLabel: Record<Section, string> = {
  dashboard: "Panel",
  tareas: "Tareas",
  finanzas: "Finanzas",
  biblioteca: "Biblioteca",
  viajes: "Viajes",
  calendario: "Calendario",
  eventos: "Eventos",
  habitos: "Hábitos",
  entrenamiento: "Entrenamiento",
  estudio: "Estudio",
  planesComida: "Planes de comida",
  videojuegos: "Videojuegos",
  objetivos: "Objetivos",
  configuracion: "Configuración",
};

const primaryNavItems: { section: Section; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { section: "dashboard", label: "Panel", icon: CalendarDays },
  { section: "tareas", label: "Tareas", icon: ListTodo },
  { section: "calendario", label: "Calendario", icon: CalendarDays },
  { section: "eventos", label: "Eventos", icon: CalendarDays },
  { section: "habitos", label: "Hábitos", icon: Flame },
  { section: "finanzas", label: "Finanzas", icon: Wallet },
  { section: "biblioteca", label: "Biblioteca", icon: BookOpen },
  { section: "viajes", label: "Viajes", icon: Compass },
  { section: "entrenamiento", label: "Entrenamiento", icon: Flame },
  { section: "estudio", label: "Estudio", icon: GraduationCap },
  { section: "planesComida", label: "Planes de comida", icon: CalendarDays },
  { section: "videojuegos", label: "Videojuegos", icon: Gamepad2 },
  { section: "objetivos", label: "Objetivos", icon: Target },
  { section: "configuracion", label: "Ajustes", icon: Settings2 },
];

export default function Layout({
  children,
  activeSection,
  onSectionChange,
}: LayoutProps) {
  const [openLogin, setOpenLogin] = useState(false);
  const [authEmail, setAuthEmail] = useState<string | null>(getAuthEmail());
  const [authNombre, setAuthNombre] = useState<string | null>(getAuthName());
  const [showLoginHint, setShowLoginHint] = useState(true);
  const [proximosEventos, setProximosEventos] = useState<
    { id: number; titulo: string; hora: string; dot: string }[]
  >([]);
  const [tareaPrincipal, setTareaPrincipal] = useState("Sin tareas pendientes");

  useEffect(() => {
    api.eventos
      .list()
      .then((data) => {
        const ordenados = [...data].sort((a, b) => {
          const dA = new Date(`${a.fecha}T${a.hora ?? "00:00"}`).getTime();
          const dB = new Date(`${b.fecha}T${b.hora ?? "00:00"}`).getTime();
          return dA - dB;
        });
        const hoy = new Date();
        const dots = ["bg-zinc-300", "bg-zinc-500", "bg-zinc-700"];
        setProximosEventos(
          ordenados.slice(0, 3).map((e, i) => ({
            id: e.id,
            titulo: e.titulo,
            hora: formatearHoraRelativa(e, hoy),
            dot: dots[i] ?? "bg-zinc-600",
          }))
        );
      })
      .catch(() => setProximosEventos([]));
  }, []);

  useEffect(() => {
    api.tareas
      .list()
      .then((tasks) => setTareaPrincipal(resolveMainTask(tasks)))
      .catch(() => setTareaPrincipal("Sin tareas pendientes"));
  }, []);

  const nombreUsuario = authNombre?.trim()
    ? authNombre
    : authEmail
    ? authEmail.split("@")[0].replace(/[._-]+/g, " ").trim()
    : "Invitado";

  const proximoEvento = proximosEventos[0];
  const progresoDia = proximoEvento ? 76 : 58;
  const habitoPendiente = proximoEvento ? "Hidratación · 2/3" : "Lectura · 0/1";

  function formatearHoraRelativa(evento: Evento, hoy: Date): string {
    const fecha = new Date(`${evento.fecha}T${evento.hora ?? "00:00"}`);
    const esHoy =
      fecha.getDate() === hoy.getDate() &&
      fecha.getMonth() === hoy.getMonth() &&
      fecha.getFullYear() === hoy.getFullYear();
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);
    const esManana =
      fecha.getDate() === manana.getDate() &&
      fecha.getMonth() === manana.getMonth() &&
      fecha.getFullYear() === manana.getFullYear();
    const diaSemana = fecha.toLocaleDateString("es-AR", {
      weekday: "short",
    });
    const hora = evento.hora ?? "00:00";
    if (esHoy) return `Hoy · ${hora}`;
    if (esManana) return `Mañana · ${hora}`;
    return `${diaSemana} · ${hora}`;
  }

  function resolveMainTask(tasks: Tarea[]): string {
    const pendientes = tasks.filter((task) => !task.completed);
    if (pendientes.length === 0) return "Sin tareas pendientes";

    const priorityRank: Record<string, number> = {
      alta: 3,
      high: 3,
      media: 2,
      medium: 2,
      baja: 1,
      low: 1,
    };

    const sorted = [...pendientes].sort((a, b) => {
      const aPriority = priorityRank[(a.prioridad ?? "").toLowerCase()] ?? 0;
      const bPriority = priorityRank[(b.prioridad ?? "").toLowerCase()] ?? 0;
      if (aPriority !== bPriority) return bPriority - aPriority;

      const aDue = a.fechaLimite ? new Date(a.fechaLimite).getTime() : Number.MAX_SAFE_INTEGER;
      const bDue = b.fechaLimite ? new Date(b.fechaLimite).getTime() : Number.MAX_SAFE_INTEGER;
      return aDue - bDue;
    });

    const mainTask = sorted[0];
    return (
      mainTask.title?.trim() ||
      mainTask.description?.trim() ||
      "Tarea prioritaria sin título"
    );
  }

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
            <button
              onClick={() => onSectionChange("dashboard")}
              title="Ir a la pantalla principal"
              className="mb-8 flex items-center gap-4 rounded-2xl text-left transition hover:bg-white/4 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/40"
            >
              <div className="flex h-20 w-20 items-center justify-center">
                <img src="/bankai-logo.png" alt="Bankai" className="h-[4.5rem] w-[4.5rem] object-contain" />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.38em] text-zinc-600">
                  Workspace
                </p>
                <h1 className="mt-1 text-lg font-semibold tracking-tight text-zinc-100">
                  BANKAI
                </h1>
                <p className="mt-1 text-xs text-zinc-500">{nombreUsuario}</p>
              </div>
            </button>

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
                {proximosEventos.length === 0 ? (
                  <p className="text-sm text-zinc-500">
                    Sin eventos próximos. Creá uno en la sección Eventos.
                  </p>
                ) : (
                  proximosEventos.map((evento) => (
                    <div
                      key={evento.id}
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
                  ))
                )}
              </div>
            </div>

            <div className="mt-5 rounded-4xl border border-white/8 bg-white/3 p-5">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                Navegación esencial
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                {primaryNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.section;
                  return (
                    <button
                      key={item.section}
                      onClick={() => onSectionChange(item.section)}
                      className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs transition ${
                        isActive
                          ? "border-pink-400/20 bg-pink-500/8 text-zinc-100"
                          : "border-white/6 bg-black/20 text-zinc-300 hover:bg-white/4"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 text-pink-300" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-4xl border border-white/8 bg-linear-to-br from-white/4 to-white/1.5 p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                    Resumen de hoy
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-zinc-100">
                    Ritmo enfocado
                  </h3>
                </div>
                <div className="relative h-12 w-12 rounded-full border border-white/10 bg-black/20">
                  <div
                    className="absolute inset-1 rounded-full border-2 border-pink-300/80"
                    style={{
                      clipPath: `inset(${100 - progresoDia}% 0 0 0)`,
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-zinc-200">
                    {progresoDia}%
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="rounded-2xl border border-white/6 bg-black/20 px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-600">
                    Tarea principal
                  </p>
                  <p className="mt-1 text-sm text-zinc-200">{tareaPrincipal}</p>
                </div>

                <div className="rounded-2xl border border-white/6 bg-black/20 px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-600">
                    Próximo evento
                  </p>
                  <p className="mt-1 text-sm text-zinc-200">
                    {proximoEvento
                      ? `${proximoEvento.titulo} · ${proximoEvento.hora}`
                      : "Sin eventos próximos"}
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-2xl border border-white/6 bg-black/20 px-3 py-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-600">
                      Hábito
                    </p>
                    <p className="text-sm text-zinc-200">{habitoPendiente}</p>
                  </div>
                </div>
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
                  onClick={() => {
                    if (authEmail) {
                      api.auth.logout();
                      setAuthEmail(null);
                      setAuthNombre(null);
                      return;
                    }
                    setOpenLogin(true);
                  }}
                  className="rounded-full border border-white/6 bg-black/20 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/4"
                >
                  {authEmail ? "Cerrar sesión" : "Iniciar sesión"}
                </button>
              </div>
            </div>

            <main className="flex-1 rounded-4xl border border-white/6 bg-[#0b0c0d]/88 p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.015)] backdrop-blur-sm md:p-6">
              {children}
            </main>
          </div>
        </div>
      </div>

      {!authEmail && showLoginHint && (
        <div className="fixed bottom-5 right-5 z-[70] w-full max-w-sm rounded-3xl border border-white/10 bg-[#0b0c0d]/95 p-5 shadow-xl backdrop-blur">
          <button
            onClick={() => setShowLoginHint(false)}
            className="absolute right-3 top-3 rounded-full p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="text-sm text-zinc-500">Acceso recomendado</p>
          <h3 className="mt-1 text-base font-semibold text-zinc-100">
            Iniciá sesión para guardar y operar sin bloqueos
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Sin sesión, la API va a rechazar acciones con error 401.
          </p>
          <div className="mt-4">
            <button
              onClick={() => setOpenLogin(true)}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200 hover:bg-white/10"
            >
              Iniciar sesión
            </button>
          </div>
        </div>
      )}

      <LoginModal
        open={openLogin}
        onClose={() => setOpenLogin(false)}
        onLoginSuccess={(email, nombreCompleto) => {
          setAuthEmail(email);
          setAuthNombre(nombreCompleto ?? null);
        }}
      />
    </>
  );
}