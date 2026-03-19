import { useEffect, useState, type ComponentType } from "react";
import Layout, { type Section } from "./Layout/Layout";
import SplashScreen from "./components/SplashScreen";
import Calendario from "./pages/Calendario";
import Eventos from "./pages/Eventos";
import Configuracion from "./pages/Configuracion";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronRight,
  Compass,
  ListTodo,
  Target,
  Wallet,
} from "lucide-react";

type ModuleId =
  | "tareas"
  | "finanzas"
  | "biblioteca"
  | "objetivos"
  | "viajes"
  | "calendario";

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
  ];

  const moduleInfo: Record<ModuleId, ModuleInfo> = {
    tareas: {
      eyebrow: "Módulo activo",
      title: "Tareas y proyectos",
      description:
        "Una vista central para organizar entregas, pendientes, proyectos y trabajo activo sin ruido visual.",
      items: [
        "3 entregas universitarias esta semana",
        "2 reuniones marcadas como prioridad",
        "1 proyecto personal en seguimiento",
        "Panel pensado para trabajo diario",
      ],
      statLabel: "Tareas completas",
      statValue: "12 / 18",
      actionLabel: "Ir a eventos",
      openSection: "eventos",
    },
    finanzas: {
      eyebrow: "Módulo activo",
      title: "Finanzas",
      description:
        "Espacio reservado para gastos, pagos, suscripciones, ingresos y control mensual en una vista limpia.",
      items: [
        "Separar gastos fijos y variables",
        "Agregar vencimientos importantes",
        "Mostrar resumen de ingresos",
        "Visualizar metas de ahorro",
      ],
      statLabel: "Control mensual",
      statValue: "74%",
      actionLabel: "Volver al panel",
      openSection: "dashboard",
    },
    biblioteca: {
      eyebrow: "Módulo activo",
      title: "Biblioteca digital",
      description:
        "Un módulo ideal para guardar apuntes, PDFs, links, recursos y material académico o laboral.",
      items: [
        "Apuntes organizados por materia",
        "Links guardados para consultas rápidas",
        "Espacio para PDFs y entregables",
        "Panel documental simple y ordenado",
      ],
      statLabel: "Recursos guardados",
      statValue: "36",
      actionLabel: "Volver al panel",
      openSection: "dashboard",
    },
    objetivos: {
      eyebrow: "Módulo activo",
      title: "Objetivos",
      description:
        "Pensado para seguir hábitos, metas semanales, avances personales y foco del mes.",
      items: [
        "Definir 3 metas concretas por semana",
        "Seguir progreso académico y laboral",
        "Ordenar prioridades del mes",
        "Convertir ideas en acciones medibles",
      ],
      statLabel: "Meta principal",
      statValue: "Backend Jr",
      actionLabel: "Abrir configuración",
      openSection: "configuracion",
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
      actionLabel: "Volver al panel",
      openSection: "dashboard",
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
  };

  const selectedInfo = moduleInfo[selectedModule];

  const sectionButtons: { id: Section; label: string }[] = [
    { id: "dashboard", label: "Panel" },
    { id: "calendario", label: "Calendario" },
    { id: "eventos", label: "Eventos" },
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
              SEGUNDO CEREBRO 2.0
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
            const isActive = selectedModule === module.id;

            return (
              <button
                key={module.id}
                onClick={() => setSelectedModule(module.id)}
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
  const [activeSection, setActiveSection] = useState<Section>("dashboard");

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
      case "calendario":
        return <Calendario />;
      case "eventos":
        return <Eventos />;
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