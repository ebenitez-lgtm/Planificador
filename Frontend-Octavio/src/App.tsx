import { useEffect, useState, type ComponentType } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout, { type Section } from "./Layout/Layout";
import SplashScreen from "./components/SplashScreen";
import Calendario from "./pages/Calendario";
import Eventos from "./pages/Eventos";
import Configuracion from "./pages/Configuracion";
import Habitos from "./pages/Habitos";
import Entrenamiento from "./pages/Entrenamiento";
import Estudio from "./pages/Estudio";
import PlanesComida from "./pages/PlanesComida";
import Videojuegos from "./pages/Videojuegos";
import Objetivos from "./pages/Objetivos";
import Tareas from "./pages/Tareas";
import Finanzas from "./pages/Finanzas";
import Viajes from "./pages/Viajes";
import Biblioteca from "./pages/Biblioteca";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronRight,
  Compass,
  Dumbbell,
  Flame,
  Gamepad2,
  ListTodo,
  Target,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

type ModuleId =
  | "tareas"
  | "finanzas"
  | "biblioteca"
  | "objetivos"
  | "viajes"
  | "calendario"
  | "habitos"
  | "entrenamiento"
  | "estudio"
  | "planesComida"
  | "videojuegos";

type ModuleCard = {
  id: ModuleId;
  title: string;
  label: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
};

type ModuleInfo = {
  eyebrow: string;
  title: string;
  description: string;
  items: string[];
  statLabel: string;
  statValue: string;
  actionLabel: string;
  openSection?: Section;
};

function DashboardContent({
  activeSection,
  onSectionChange,
}: {
  activeSection: Section;
  onSectionChange: (section: Section) => void;
}) {
  const [selectedModule, setSelectedModule] = useState<ModuleId>("tareas");

  const modules: ModuleCard[] = [
    {
      id: "tareas",
      title: "Tareas y proyectos",
      label: "Organización",
      subtitle: "8 tareas activas",
      icon: ListTodo,
    },
    {
      id: "finanzas",
      title: "Finanzas",
      label: "Control",
      subtitle: "Presupuesto semanal",
      icon: Wallet,
    },
    {
      id: "biblioteca",
      title: "Biblioteca digital",
      label: "Contenido",
      subtitle: "Apuntes y recursos",
      icon: BookOpen,
    },
    {
      id: "objetivos",
      title: "Objetivos",
      label: "Seguimiento",
      subtitle: "Metas del mes",
      icon: Target,
    },
    {
      id: "viajes",
      title: "Viajes",
      label: "Planificación",
      subtitle: "Ideas y reservas",
      icon: Compass,
    },
    {
      id: "calendario",
      title: "Calendario",
      label: "Agenda",
      subtitle: "Semana actual",
      icon: CalendarDays,
    },
    {
      id: "habitos",
      title: "Hábitos",
      label: "Rutinas",
      subtitle: "Constancia diaria",
      icon: Flame,
    },
    {
      id: "entrenamiento",
      title: "Entrenamiento",
      label: "Fitness",
      subtitle: "Rutinas y registros",
      icon: Dumbbell,
    },
    {
      id: "estudio",
      title: "Estudio",
      label: "Aprendizaje",
      subtitle: "Sesiones de estudio",
      icon: BookOpen,
    },
    {
      id: "planesComida",
      title: "Planes de comida",
      label: "Alimentación",
      subtitle: "Menú semanal",
      icon: UtensilsCrossed,
    },
    {
      id: "videojuegos",
      title: "Videojuegos",
      label: "Gaming",
      subtitle: "Juegos y logros",
      icon: Gamepad2,
    },
  ];

  const moduleInfo: Record<ModuleId, ModuleInfo> = {
    tareas: {
      eyebrow: "Módulo activo",
      title: "Tareas y proyectos",
      description:
        "Tabla de tareas con tipo, estado, prioridad, fecha límite, cliente y campaña.",
      items: [
        "Filtros: Todas, Atrasadas, Completas",
        "Tipo: Producción, Administrativo, Revisión, Reunión",
        "Prioridad y días faltantes",
      ],
      statLabel: "Tareas activas",
      statValue: "—",
      actionLabel: "Ir a tareas",
      openSection: "tareas",
    },
    finanzas: {
      eyebrow: "Módulo activo",
      title: "Finanzas",
      description:
        "Control de cuentas, transacciones, transferencias y gastos por categoría y mes.",
      items: [
        "Cuentas: efectivo, wallet, tarjeta, banco",
        "Transacciones: gastos e ingresos",
        "Transferencias entre cuentas",
        "Gasto por mes y categorías",
      ],
      statLabel: "Cuentas",
      statValue: "—",
      actionLabel: "Ir a finanzas",
      openSection: "finanzas",
    },
    biblioteca: {
      eyebrow: "Módulo activo",
      title: "Biblioteca digital",
      description:
        "Tu colección de libros organizada por género y estado de lectura.",
      items: [
        "Géneros: Autoayuda, Fantasía, Romance, Biografía, etc.",
        "Estados: Leyendo, Pendiente, Terminados, Por empezar",
        "Portadas y autor por libro",
        "Filtros y galería",
      ],
      statLabel: "Libros",
      statValue: "—",
      actionLabel: "Ir a biblioteca",
      openSection: "biblioteca",
    },
    objetivos: {
      eyebrow: "Módulo activo",
      title: "Objetivos",
      description:
        "Metas por área con seguimiento y cronograma. Salud, personal, profesional, finanzas y más.",
      items: [
        "Áreas con progreso visual",
        "Lista filtrada por estado",
        "Cronograma tipo Gantt",
      ],
      statLabel: "Objetivos activos",
      statValue: "—",
      actionLabel: "Ir a objetivos",
      openSection: "objetivos",
    },
    viajes: {
      eyebrow: "Módulo activo",
      title: "Viajes",
      description:
        "Un espacio para escapadas, ideas, presupuestos, reservas y recordatorios asociados a cada salida.",
      items: [
        "Fechas posibles para próximas salidas",
        "Checklist de documentación",
        "Lugares guardados por prioridad",
        "Presupuesto estimado por viaje",
      ],
      statLabel: "Próximo destino",
      statValue: "Pendiente",
      actionLabel: "Ir a viajes",
      openSection: "viajes",
    },
    calendario: {
      eyebrow: "Módulo activo",
      title: "Calendario",
      description:
        "La agenda conecta todo el sistema: clases, reuniones, entregas y recordatorios importantes.",
      items: [
        "Vista semanal con bloques destacados",
        "Integración con eventos próximos",
        "Recordatorios visuales por prioridad",
        "Ideal para ordenar la semana",
      ],
      statLabel: "Semana cargada",
      statValue: "6 eventos",
      actionLabel: "Abrir calendario",
      openSection: "calendario",
    },
    habitos: {
      eyebrow: "Módulo activo",
      title: "Hábitos",
      description: "Rutinas diarias y semanales. Rastreá tu streak y mantené la constancia.",
      items: ["Frecuencia personalizable", "Streak de racha", "Recordatorios opcionales"],
      statLabel: "Hábitos activos",
      statValue: "—",
      actionLabel: "Ir a hábitos",
      openSection: "habitos",
    },
    entrenamiento: {
      eyebrow: "Módulo activo",
      title: "Entrenamiento",
      description: "Registrá rutinas, ejercicios y duración para llevar un seguimiento de tu actividad física.",
      items: ["Historial de sesiones", "Ejercicios y duración", "Fechas y notas"],
      statLabel: "Sesiones",
      statValue: "—",
      actionLabel: "Ir a entrenamiento",
      openSection: "entrenamiento",
    },
    estudio: {
      eyebrow: "Módulo activo",
      title: "Estudio",
      description: "Sesiones de estudio: materia, tema y tiempo dedicado para seguir tu progreso académico.",
      items: ["Materia y tema", "Tiempo registrado", "Notas por sesión"],
      statLabel: "Horas estudiadas",
      statValue: "—",
      actionLabel: "Ir a estudio",
      openSection: "estudio",
    },
    planesComida: {
      eyebrow: "Módulo activo",
      title: "Planes de comida",
      description: "Organizá tus comidas por día y tipo. Ideal para llevar un registro alimenticio.",
      items: ["Desayuno, almuerzo, cena", "Descripción y calorías", "Planificación semanal"],
      statLabel: "Planes cargados",
      statValue: "—",
      actionLabel: "Ir a planes",
      openSection: "planesComida",
    },
    videojuegos: {
      eyebrow: "Módulo activo",
      title: "Videojuegos",
      description: "Tu biblioteca de juegos, progreso actual y logros desbloqueados.",
      items: ["Juegos y plataforma", "Progreso actual", "Logros por juego"],
      statLabel: "Juegos en biblioteca",
      statValue: "—",
      actionLabel: "Ir a videojuegos",
      openSection: "videojuegos",
    },
  };

  const selectedInfo = moduleInfo[selectedModule];

  const sectionButtons: { id: Section; label: string }[] = [
    { id: "dashboard", label: "Panel" },
    { id: "tareas", label: "Tareas" },
    { id: "finanzas", label: "Finanzas" },
    { id: "biblioteca", label: "Biblioteca" },
    { id: "viajes", label: "Viajes" },
    { id: "calendario", label: "Calendario" },
    { id: "eventos", label: "Eventos" },
    { id: "habitos", label: "Hábitos" },
    { id: "entrenamiento", label: "Entrenamiento" },
    { id: "estudio", label: "Estudio" },
    { id: "planesComida", label: "Planes comida" },
    { id: "videojuegos", label: "Videojuegos" },
    { id: "objetivos", label: "Objetivos" },
    { id: "configuracion", label: "Configuración" },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-4xl border border-white/6 bg-linear-to-b from-white/3 to-transparent p-6 md:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.42em] text-zinc-600">
              Sistema personal
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-100 md:text-5xl">
              BANKAI
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-500 md:text-base">
              Un panel oscuro, limpio y centralizado para organizar calendario,
              proyectos, apuntes, objetivos y eventos sin saturación visual.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {sectionButtons.map((button) => {
              const isActive = activeSection === button.id;

              return (
                <button
                  key={button.id}
                  onClick={() => onSectionChange(button.id)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    isActive
                      ? "border-zinc-500/30 bg-white/6 text-zinc-100"
                      : "border-white/6 bg-black/20 text-zinc-500 hover:bg-white/4 hover:text-zinc-200"
                  }`}
                >
                  {button.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => {
            const Icon = module.icon;
            const info = moduleInfo[module.id];
            const isActive = selectedModule === module.id;
            const hasSection = info.openSection != null;

            return (
              <button
                key={module.id}
                onClick={() => {
                  if (hasSection) {
                    onSectionChange(info.openSection!);
                  } else {
                    setSelectedModule(module.id);
                  }
                }}
                className={`group flex min-h-60 flex-col justify-between rounded-4xl border p-6 text-left transition ${
                  isActive
                    ? "border-zinc-500/25 bg-white/5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]"
                    : "border-white/6 bg-black/20 hover:bg-white/4"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.28em] ${
                      isActive
                        ? "border-zinc-400/20 bg-white/5 text-zinc-200"
                        : "border-white/6 bg-black/20 text-zinc-600"
                    }`}
                  >
                    {module.label}
                  </span>

                  <ChevronRight
                    className={`h-4 w-4 transition ${
                      isActive
                        ? "text-zinc-200"
                        : "text-zinc-600 group-hover:text-zinc-300"
                    }`}
                  />
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <Icon
                    className={`h-14 w-14 transition ${
                      isActive
                        ? "text-zinc-100"
                        : "text-zinc-400 group-hover:text-zinc-200"
                    }`}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-zinc-100">
                    {module.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-500">{module.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr,0.85fr]">
        <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-600">
                {selectedInfo.eyebrow}
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-zinc-100">
                {selectedInfo.title}
              </h2>
              <p className="mt-4 text-sm leading-6 text-zinc-500 md:text-base">
                {selectedInfo.description}
              </p>
            </div>

            <button
              onClick={() =>
                selectedInfo.openSection &&
                onSectionChange(selectedInfo.openSection)
              }
              className="inline-flex items-center gap-2 rounded-full border border-white/6 bg-white/4 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/6"
            >
              {selectedInfo.actionLabel}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {selectedInfo.items.map((item) => (
              <div
                key={item}
                className="rounded-3xl border border-white/6 bg-white/3 px-4 py-4 text-sm text-zinc-300"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-600">
              Estado rápido
            </p>

            <div className="mt-5 flex items-end justify-between">
              <div>
                <p className="text-4xl font-semibold text-zinc-100">
                  {selectedInfo.statValue}
                </p>
                <p className="mt-2 text-sm text-zinc-500">
                  {selectedInfo.statLabel}
                </p>
              </div>

              <ChartNoAxesColumn className="h-5 w-5 text-zinc-600" />
            </div>

            <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div className="h-full w-[68%] rounded-full bg-linear-to-r from-zinc-300/80 via-zinc-500/70 to-zinc-700/70" />
            </div>
          </div>

          <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-600">
              Resumen del día
            </p>

            <div className="mt-5 space-y-4">
              <div className="rounded-3xl border border-white/6 bg-white/3 p-4">
                <p className="text-sm text-zinc-500">Próximo bloque</p>
                <p className="mt-2 text-base font-medium text-zinc-100">
                  Revisión de entregas · 18:00
                </p>
              </div>

              <div className="rounded-3xl border border-white/6 bg-white/3 p-4">
                <p className="text-sm text-zinc-500">Prioridad actual</p>
                <p className="mt-2 text-base font-medium text-zinc-100">
                  Ordenar proyectos + agenda semanal
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeSplash, setFadeSplash] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const sectionToPath: Record<Section, string> = {
    dashboard: "/",
    tareas: "/tareas",
    finanzas: "/finanzas",
    biblioteca: "/biblioteca",
    viajes: "/viajes",
    calendario: "/calendario",
    eventos: "/eventos",
    habitos: "/habitos",
    entrenamiento: "/entrenamiento",
    estudio: "/estudio",
    planesComida: "/planes-comida",
    videojuegos: "/videojuegos",
    objetivos: "/objetivos",
    configuracion: "/configuracion",
  };

  const getSectionFromPath = (pathname: string): Section => {
    const byPath = (Object.entries(sectionToPath) as [Section, string][])
      .find(([, path]) => path === pathname)?.[0];
    return byPath ?? "dashboard";
  };

  const activeSection = getSectionFromPath(location.pathname);
  const setActiveSection = (section: Section) => {
    navigate(sectionToPath[section] ?? "/");
  };

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadeSplash(true);
    }, 2200);

    const hideTimer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const renderSection = () => {
    switch (activeSection) {
      case "tareas":
        return <Tareas onInicio={() => setActiveSection("dashboard")} />;
      case "finanzas":
        return <Finanzas />;
      case "viajes":
        return <Viajes onInicio={() => setActiveSection("dashboard")} />;
      case "biblioteca":
        return <Biblioteca />;
      case "calendario":
        return (
          <Calendario onIrAEventos={() => setActiveSection("eventos")} />
        );
      case "eventos":
        return <Eventos />;
      case "habitos":
        return <Habitos onIrATareas={() => setActiveSection("tareas")} />;
      case "entrenamiento":
        return <Entrenamiento onInicio={() => setActiveSection("dashboard")} />;
      case "estudio":
        return <Estudio onIrATareas={() => setActiveSection("tareas")} />;
      case "planesComida":
        return <PlanesComida onInicio={() => setActiveSection("dashboard")} />;
      case "videojuegos":
        return <Videojuegos />;
      case "objetivos":
        return <Objetivos />;
      case "configuracion":
        return <Configuracion />;
      default:
        return (
          <DashboardContent
            activeSection={activeSection}
            onSectionChange={setActiveSection}
          />
        );
    }
  };

  return (
    <>
      <Layout activeSection={activeSection} onSectionChange={setActiveSection}>
        {renderSection()}
      </Layout>

      {showSplash && <SplashScreen fadeOut={fadeSplash} />}
    </>
  );
}

export default App;