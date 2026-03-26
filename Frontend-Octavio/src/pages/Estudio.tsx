import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  GraduationCap,
  Play,
  ExternalLink,
  ListChecks,
} from "lucide-react";
import { api, type Estudio as EstudioType, type Materia, type Tarea } from "../api/client";
import DocumentosPanel from "../components/DocumentosPanel";

const COLORES = [
  "emerald",
  "blue",
  "violet",
  "amber",
  "rose",
  "cyan",
];

const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const HORAS = Array.from({ length: 17 }, (_, i) => `${String(i + 7).padStart(2, "0")}:00`);
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

function formatearFecha(fecha: string) {
  if (!fecha) return "Sin fecha";
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${fecha}T00:00:00`));
}

function claseEstadoTarea(estado?: string | null) {
  if (estado === "Realizado") return "bg-emerald-500/20 text-emerald-300";
  if (estado === "En proceso") return "bg-sky-500/20 text-sky-300";
  if (estado === "Pendiente") return "bg-amber-500/20 text-amber-300";
  return "bg-zinc-500/20 text-zinc-300";
}

function getSemanaActual() {
  const hoy = new Date();
  const day = hoy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() + diff);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(lunes);
    d.setDate(lunes.getDate() + i);
    return d;
  });
}

export default function Estudio({
  onIrATareas,
}: {
  onIrATareas?: () => void;
}) {
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [estudios, setEstudios] = useState<EstudioType[]>([]);
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [loading, setLoading] = useState(true);
  const [materiaSeleccionada, setMateriaSeleccionada] = useState<string | null>(null);
  const [modalMateria, setModalMateria] = useState(false);
  const [modalSesion, setModalSesion] = useState(false);
  const [editMateria, setEditMateria] = useState<Materia | null>(null);
  const [editSesion, setEditSesion] = useState<EstudioType | null>(null);
  const [pomodoroModo, setPomodoroModo] = useState<"foco" | "descanso" | "descanso_largo">("foco");
  const [pomodoroMin, setPomodoroMin] = useState(25);
  const [pomodoroSec, setPomodoroSec] = useState(0);
  const [pomodoroActivo, setPomodoroActivo] = useState(false);
  const [pomodorosCompletados, setPomodorosCompletados] = useState(0);
  const [calendarioMes, setCalendarioMes] = useState(new Date().getMonth());
  const [calendarioAnio, setCalendarioAnio] = useState(new Date().getFullYear());

  const [nombreMateria, setNombreMateria] = useState("");
  const [profesor, setProfesor] = useState("");
  const [link, setLink] = useState("");
  const [colorMateria, setColorMateria] = useState("emerald");
  const [crearBloqueMateria, setCrearBloqueMateria] = useState(false);
  const [fechaBloqueMateria, setFechaBloqueMateria] = useState("");
  const [horaBloqueMateria, setHoraBloqueMateria] = useState("09:00");
  const [duracionBloqueMateria, setDuracionBloqueMateria] = useState("60");
  const [temaBloqueMateria, setTemaBloqueMateria] = useState("");
  const [materiaSesion, setMateriaSesion] = useState("");
  const [tema, setTema] = useState("");
  const [fecha, setFecha] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [duracionMinutos, setDuracionMinutos] = useState("");
  const [notas, setNotas] = useState("");
  const [materiaDrag, setMateriaDrag] = useState<string | null>(null);
  const [celdaActivaDrop, setCeldaActivaDrop] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.materias.list(), api.estudios.list(), api.tareas.list()])
      .then(([m, e, t]) => {
        setMaterias(m);
        setEstudios(e);
        setTareas(t);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!pomodoroActivo) return;
    const timer = setInterval(() => {
      setPomodoroSec((s) => {
        if (s > 0) return s - 1;
        setPomodoroMin((m) => {
          if (m > 0) return m - 1;
          if (pomodoroModo === "foco") {
            const siguienteCiclo = pomodorosCompletados + 1;
            const largo = siguienteCiclo % 4 === 0;
            setPomodorosCompletados(siguienteCiclo);
            setPomodoroModo(largo ? "descanso_largo" : "descanso");
            return largo ? 15 : 5;
          }
          setPomodoroModo("foco");
          return 25;
        });
        return 59;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomodoroActivo, pomodoroModo, pomodorosCompletados]);

  const resetPomodoro = () => {
    setPomodoroActivo(false);
    setPomodoroModo("foco");
    setPomodoroMin(25);
    setPomodoroSec(0);
    setPomodorosCompletados(0);
  };

  const temasDeMateria = useMemo(() => {
    if (!materiaSeleccionada) return [];
    return estudios
      .filter((e) => e.materia === materiaSeleccionada)
      .map((e) => e.tema)
      .filter(Boolean) as string[];
  }, [estudios, materiaSeleccionada]);

  const tareasProximas = useMemo(
    () => tareas.filter((t) => !t.completed).slice(0, 6),
    [tareas]
  );
  const tareasCompletadas = useMemo(
    () => tareas.filter((t) => t.completed).slice(0, 8),
    [tareas]
  );

  const semana = getSemanaActual();
  const abrirCrearMateria = () => {
    setEditMateria(null);
    setNombreMateria("");
    setProfesor("");
    setLink("");
    setColorMateria("emerald");
    setCrearBloqueMateria(false);
    setFechaBloqueMateria(new Date().toISOString().slice(0, 10));
    setHoraBloqueMateria("09:00");
    setDuracionBloqueMateria("60");
    setTemaBloqueMateria("");
    setModalMateria(true);
  };

  const abrirEditarMateria = (m: Materia) => {
    setEditMateria(m);
    setNombreMateria(m.nombre);
    setProfesor(m.profesor ?? "");
    setLink(m.link ?? "");
    setColorMateria(m.color ?? "emerald");
    setCrearBloqueMateria(false);
    setFechaBloqueMateria(new Date().toISOString().slice(0, 10));
    setHoraBloqueMateria("09:00");
    setDuracionBloqueMateria("60");
    setTemaBloqueMateria("");
    setModalMateria(true);
  };

  const guardarMateria = async () => {
    if (!nombreMateria.trim()) return;
    try {
      const nombreFinal = nombreMateria.trim();
      if (editMateria) {
        const updated = await api.materias.update(editMateria.id, {
          nombre: nombreFinal,
          profesor: profesor || undefined,
          link: link || undefined,
          color: colorMateria,
        });
        setMaterias(materias.map((m) => (m.id === editMateria.id ? updated : m)));
      } else {
        const nuevo = await api.materias.create({
          nombre: nombreFinal,
          profesor: profesor || undefined,
          link: link || undefined,
          color: colorMateria,
        });
        setMaterias([nuevo, ...materias]);
      }
      if (crearBloqueMateria && fechaBloqueMateria) {
        const duracion = duracionBloqueMateria
          ? parseInt(duracionBloqueMateria, 10)
          : undefined;
        const nuevaSesion = await api.estudios.create({
          materia: nombreFinal,
          tema: temaBloqueMateria.trim() || undefined,
          fecha: fechaBloqueMateria,
          horaInicio: horaBloqueMateria || undefined,
          duracionMinutos: duracion,
          notas: undefined,
        });
        setEstudios((prev) => [nuevaSesion, ...prev]);
        setMateriaSeleccionada(nombreFinal);
      }
      setModalMateria(false);
    } catch {
      // ignore
    }
  };

  const abrirCrearSesion = () => {
    setEditSesion(null);
    setMateriaSesion(materiaSeleccionada ?? materias[0]?.nombre ?? "");
    setTema("");
    setFecha(new Date().toISOString().slice(0, 10));
    setHoraInicio("09:00");
    setDuracionMinutos("60");
    setNotas("");
    setModalSesion(true);
  };

  const abrirEditarSesion = (e: EstudioType) => {
    setEditSesion(e);
    setMateriaSesion(e.materia);
    setTema(e.tema ?? "");
    setFecha(e.fecha);
    setHoraInicio(e.horaInicio ?? "");
    setDuracionMinutos(e.duracionMinutos?.toString() ?? "");
    setNotas(e.notas ?? "");
    setModalSesion(true);
  };

  const guardarSesion = async () => {
    if (!materiaSesion.trim() || !fecha) return;
    try {
      const duracion = duracionMinutos ? parseInt(duracionMinutos, 10) : undefined;
      if (editSesion) {
        const updated = await api.estudios.update(editSesion.id, {
          materia: materiaSesion.trim(),
          tema: tema.trim() || undefined,
          fecha,
          horaInicio: horaInicio || undefined,
          duracionMinutos: duracion,
          notas: notas.trim() || undefined,
        });
        setEstudios(estudios.map((e) => (e.id === editSesion.id ? updated : e)));
      } else {
        const nuevo = await api.estudios.create({
          materia: materiaSesion.trim(),
          tema: tema.trim() || undefined,
          fecha,
          horaInicio: horaInicio || undefined,
          duracionMinutos: duracion,
          notas: notas.trim() || undefined,
        });
        setEstudios([nuevo, ...estudios]);
      }
      setModalSesion(false);
    } catch {
      // ignore
    }
  };

  const eliminarSesion = async (id: number) => {
    if (!window.confirm("¿Eliminar esta sesión de estudio?")) return;
    try {
      await api.estudios.delete(id);
      setEstudios((prev) => prev.filter((e) => e.id !== id));
      setModalSesion(false);
      setEditSesion(null);
    } catch {
      // ignore
    }
  };

  const abrirCrearSesionEnCelda = (fechaDia: string, hora: string) => {
    setEditSesion(null);
    setMateriaSesion(materiaSeleccionada ?? materias[0]?.nombre ?? "");
    setTema("");
    setFecha(fechaDia);
    setHoraInicio(hora);
    setDuracionMinutos("60");
    setNotas("");
    setModalSesion(true);
  };

  const crearSesionDesdeDrag = async (materia: string, fechaDia: string, hora: string) => {
    if (!materia || !fechaDia || !hora) return;
    try {
      const nueva = await api.estudios.create({
        materia,
        fecha: fechaDia,
        horaInicio: hora,
        duracionMinutos: 60,
      });
      setEstudios((prev) => [nueva, ...prev]);
      setMateriaSeleccionada(materia);
    } catch {
      // ignore
    }
  };

  const styleColor = (c: string) => {
    const map: Record<string, string> = {
      emerald: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
      blue: "bg-blue-500/20 text-blue-300 border-blue-500/30",
      violet: "bg-violet-500/20 text-violet-300 border-violet-500/30",
      amber: "bg-amber-500/20 text-amber-300 border-amber-500/30",
      rose: "bg-rose-500/20 text-rose-300 border-rose-500/30",
      cyan: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    };
    return map[c] ?? map.emerald;
  };

  const buildCalendario = () => {
    const first = new Date(calendarioAnio, calendarioMes, 1);
    const last = new Date(calendarioAnio, calendarioMes + 1, 0);
    const start = ((first.getDay() + 6) % 7);
    const days: (Date | null)[] = [];
    for (let i = 0; i < start; i++) days.push(null);
    for (let d = 1; d <= last.getDate(); d++) days.push(new Date(calendarioAnio, calendarioMes, d));
    while (days.length < 42) days.push(null);
    return days;
  };

  const tareasEnFecha = (d: Date) =>
    tareas.filter((t) => t.fechaLimite && t.fechaLimite === d.toISOString().slice(0, 10));

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <GraduationCap className="h-6 w-6 text-pink-400" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-100">
              ESTUDIO
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Materias, time blocking y tareas académicas
            </p>
          </div>
        </div>
        <div className="rounded-4xl border border-white/8 bg-white/3 p-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
            Acciones rápidas
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {onIrATareas && (
              <button
                onClick={onIrATareas}
                className="inline-flex items-center gap-2 rounded-full border border-white/6 bg-white/4 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/6"
              >
                <ListChecks className="h-4 w-4" />
                Agregar Tarea
              </button>
            )}
            <button
              onClick={abrirCrearMateria}
              className="inline-flex items-center gap-2 rounded-full border border-white/6 bg-white/4 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/6"
            >
              <Plus className="h-4 w-4" />
              Agregar Materia
            </button>
            <button
              onClick={abrirCrearSesion}
              className="inline-flex items-center gap-2 rounded-full border border-pink-400/20 bg-pink-500/8 px-3 py-2 text-sm text-pink-200 transition hover:bg-pink-500/12"
            >
              <Plus className="h-4 w-4" />
              Agregar Atajo
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[240px,1fr]">
        <aside className="space-y-4">
          <div className="rounded-4xl border border-white/6 bg-black/20 p-4">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
              Materia seleccionada
            </p>
            <h3 className="mt-2 font-semibold text-zinc-100">
              {materiaSeleccionada ?? "Elegí una materia"}
            </h3>
            {temasDeMateria.length > 0 && (
              <ul className="mt-4 space-y-2">
                {temasDeMateria.map((t, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-zinc-400">
                    <span className="h-1 w-1 rounded-full bg-zinc-500" />
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <div className="space-y-6">
          <section>
            <p className="mb-4 text-[11px] uppercase tracking-[0.28em] text-zinc-600">
              Materias
            </p>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {loading ? (
                <p className="text-sm text-zinc-500">Cargando...</p>
              ) : materias.length === 0 ? (
                <p className="text-sm text-zinc-500">No hay materias. Agregá una.</p>
              ) : (
                materias.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMateriaSeleccionada(m.nombre)}
                    className={`flex min-w-[200px] flex-col rounded-3xl border p-5 text-left transition ${
                      materiaSeleccionada === m.nombre
                        ? "border-pink-400/30 bg-pink-500/10"
                        : "border-white/6 bg-white/[0.03] hover:bg-white/[0.06]"
                    }`}
                  >
                    <h4 className="font-semibold text-zinc-100">{m.nombre}</h4>
                    {m.profesor && (
                      <p className="mt-1 text-sm text-zinc-500">{m.profesor}</p>
                    )}
                    {m.link && (
                      <a
                        href={m.link}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-2 inline-flex items-center gap-1 text-xs text-pink-400 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" /> Link
                      </a>
                    )}
                    <div className="mt-3 flex justify-between">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${styleColor(m.color ?? "emerald")}`}
                      >
                        Activa
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          abrirEditarMateria(m);
                        }}
                        className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    </div>
                  </button>
                ))
              )}
              <button
                onClick={abrirCrearMateria}
                className="flex min-w-[140px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/[0.02] transition hover:bg-white/[0.04]"
              >
                <Plus className="h-8 w-8 text-zinc-500" />
                <span className="mt-2 text-sm text-zinc-500">Nueva</span>
              </button>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[280px,1fr]">
            <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                Pomodoro
              </p>
              <div className="relative mt-4 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-800/80 to-zinc-900/80">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400')] bg-cover bg-center opacity-30" />
                <div className="relative flex flex-col items-center p-8">
                  <p className="mb-2 text-xs uppercase tracking-[0.2em] text-zinc-300">
                    {pomodoroModo === "foco"
                      ? "Foco 25 min"
                      : pomodoroModo === "descanso"
                      ? "Descanso 5 min"
                      : "Descanso largo 15 min"}
                  </p>
                  <span className="text-5xl font-bold tabular-nums text-zinc-100">
                    {`${String(pomodoroMin).padStart(2, "0")}:${String(pomodoroSec).padStart(2, "0")}`}
                  </span>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={() => setPomodoroActivo(!pomodoroActivo)}
                      className="inline-flex items-center gap-2 rounded-full border border-pink-400/20 bg-pink-500/10 px-5 py-2.5 text-sm font-medium text-pink-200 transition hover:bg-pink-500/15"
                    >
                      <Play className="h-4 w-4" />
                      {pomodoroActivo ? "Pausar" : "Start"}
                    </button>
                    <button
                      onClick={resetPomodoro}
                      className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/10"
                    >
                      Reset
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-zinc-400">
                    Ciclos completados: {pomodorosCompletados}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
              <p className="mb-4 text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                Time Blocking – Semana de estudio
              </p>
              <div className="mb-4 rounded-2xl border border-white/8 bg-white/[0.03] p-3">
                <p className="mb-2 text-xs text-zinc-500">
                  Arrastrá una materia y soltala en el horario que quieras
                </p>
                <div className="flex flex-wrap gap-2">
                  {materias.length === 0 ? (
                    <span className="text-xs text-zinc-600">No hay materias cargadas</span>
                  ) : (
                    materias.map((m) => (
                      <button
                        key={`drag-${m.id}`}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          setMateriaDrag(m.nombre);
                          e.dataTransfer.setData("text/plain", m.nombre);
                          e.dataTransfer.effectAllowed = "copy";
                        }}
                        onDragEnd={() => {
                          setMateriaDrag(null);
                          setCeldaActivaDrop(null);
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium ${styleColor(
                          m.color ?? "emerald"
                        )}`}
                        title="Arrastrar al calendario"
                      >
                        {m.nombre}
                      </button>
                    ))
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] text-sm">
                  <thead>
                    <tr>
                      <th className="w-14 py-2 text-left text-zinc-500" />
                      {semana.map((d) => (
                        <th key={d.toISOString()} className="py-2 text-center text-zinc-500">
                          {DIAS_SEMANA[d.getDay() === 0 ? 6 : d.getDay() - 1]}
                          <br />
                          <span className="text-xs">{d.getDate()}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {HORAS.map((hora) => (
                      <tr key={hora}>
                        <td className="py-1 text-zinc-500">{hora}</td>
                        {semana.map((d) => (
                          (() => {
                            const fechaCelda = d.toISOString().slice(0, 10);
                            const keyCelda = `${fechaCelda}-${hora}`;
                            return (
                          <td
                            key={d.toISOString()}
                            className={`border p-1 align-top ${
                              celdaActivaDrop === keyCelda
                                ? "border-pink-400/50 bg-pink-500/10"
                                : "border-white/5"
                            }`}
                            onClick={() =>
                              abrirCrearSesionEnCelda(
                                fechaCelda,
                                hora
                              )
                            }
                            onDragOver={(e) => {
                              if (!materiaDrag) return;
                              e.preventDefault();
                              e.dataTransfer.dropEffect = "copy";
                              setCeldaActivaDrop(keyCelda);
                            }}
                            onDragLeave={() => {
                              if (celdaActivaDrop === keyCelda) {
                                setCeldaActivaDrop(null);
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const materia = e.dataTransfer.getData("text/plain") || materiaDrag;
                              setCeldaActivaDrop(null);
                              setMateriaDrag(null);
                              if (materia) {
                                void crearSesionDesdeDrag(materia, fechaCelda, hora);
                              }
                            }}
                          >
                            {estudios
                              .filter(
                                (e) =>
                                  e.fecha === fechaCelda &&
                                  e.horaInicio?.startsWith(hora.slice(0, 2))
                              )
                              .map((e) => (
                                <div
                                  key={e.id}
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    abrirEditarSesion(e);
                                  }}
                                  className={`cursor-pointer rounded-lg border px-2 py-1 text-xs ${styleColor(
                                    materias.find((m) => m.nombre === e.materia)?.color ?? "emerald"
                                  )}`}
                                >
                                  {e.materia} – {e.tema || "Estudio"}
                                </div>
                              ))}
                          </td>
                            );
                          })()
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <p className="mb-4 text-[11px] uppercase tracking-[0.28em] text-zinc-600">
              Próximas Tareas
            </p>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {tareasProximas.map((t) => (
                <div
                  key={t.id}
                  className="min-w-[220px] rounded-3xl border border-white/6 bg-white/[0.03] p-4"
                >
                  <h4 className="font-medium text-zinc-100 line-clamp-2">
                    {t.title || "Sin título"}
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {t.materia && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">
                        {t.materia}
                      </span>
                    )}
                    {t.prioridad && (
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300">
                        {t.prioridad}
                      </span>
                    )}
                  </div>
                  {t.fechaLimite && (
                    <p className="mt-2 text-xs text-zinc-500">
                      {formatearFecha(t.fechaLimite)}
                    </p>
                  )}
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-pink-400/80"
                      style={{
                        width: `${t.estado === "Realizado" ? 100 : t.estado === "En proceso" ? 50 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
              {onIrATareas && (
                <button
                  onClick={onIrATareas}
                  className="flex min-w-[140px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/[0.02] transition hover:bg-white/[0.04]"
                >
                  <Plus className="h-6 w-6 text-zinc-500" />
                  <span className="mt-2 text-sm text-zinc-500">Nueva tarea</span>
                </button>
              )}
            </div>
          </section>

          <div>
            <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
              <p className="mb-4 text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                Calendario de tareas
              </p>
              <p className="mb-4 text-xs text-zinc-500">
                Las tareas se muestran segun su fecha limite. Para cambiarlas, edita la fecha desde la seccion Tareas.
              </p>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (calendarioMes === 0) {
                        setCalendarioMes(11);
                        setCalendarioAnio(calendarioAnio - 1);
                      } else {
                        setCalendarioMes(calendarioMes - 1);
                      }
                    }}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-zinc-300 hover:bg-white/10"
                  >
                    {"<"}
                  </button>
                  <h3 className="text-base font-semibold text-zinc-100">
                    {MESES[calendarioMes]} {calendarioAnio}
                  </h3>
                  <button
                    onClick={() => {
                      if (calendarioMes === 11) {
                        setCalendarioMes(0);
                        setCalendarioAnio(calendarioAnio + 1);
                      } else {
                        setCalendarioMes(calendarioMes + 1);
                      }
                    }}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-zinc-300 hover:bg-white/10"
                  >
                    {">"}
                  </button>
                </div>
                <button
                  onClick={() => {
                    const now = new Date();
                    setCalendarioMes(now.getMonth());
                    setCalendarioAnio(now.getFullYear());
                  }}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 hover:bg-white/10"
                >
                  Hoy
                </button>
              </div>
              <div className="mb-2 grid grid-cols-7 gap-2 text-center text-xs">
                {DIAS_SEMANA.map((d) => (
                  <div key={d} className="py-1 text-zinc-500">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2 text-xs">
                {buildCalendario().map((d, i) => (
                  <div
                    key={i}
                    className="min-h-[110px] rounded-xl border border-white/6 bg-white/[0.02] p-2"
                  >
                    {d ? (
                      <>
                        <span className={d.getMonth() === calendarioMes ? "text-zinc-200" : "text-zinc-600"}>
                          {d.getDate()}
                        </span>
                        <div className="mt-1 space-y-1">
                          {tareasEnFecha(d).slice(0, 2).map((t) => (
                            <div
                              key={t.id}
                              className={`truncate rounded-md px-1.5 py-1 text-[10px] ${claseEstadoTarea(t.estado)}`}
                            >
                              {t.title}
                            </div>
                          ))}
                          {tareasEnFecha(d).length > 2 && (
                            <div className="text-[10px] text-zinc-500">
                              +{tareasEnFecha(d).length - 2} mas
                            </div>
                          )}
                        </div>
                      </>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {modalMateria && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editMateria ? "Editar materia" : "Nueva materia"}
              </h3>
              <button
                onClick={() => setModalMateria(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Nombre</label>
                <input
                  value={nombreMateria}
                  onChange={(e) => setNombreMateria(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Ej: Marketing"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Profesor</label>
                <input
                  value={profesor}
                  onChange={(e) => setProfesor(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Link</label>
                <input
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Color</label>
                <select
                  value={colorMateria}
                  onChange={(e) => setColorMateria(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                >
                  {COLORES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <label className="flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={crearBloqueMateria}
                    onChange={(e) => setCrearBloqueMateria(e.target.checked)}
                  />
                  Crear primer bloque en el calendario
                </label>
                {crearBloqueMateria && (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-500">Fecha</label>
                      <input
                        type="date"
                        value={fechaBloqueMateria}
                        onChange={(e) => setFechaBloqueMateria(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-500">Hora</label>
                      <input
                        type="time"
                        value={horaBloqueMateria}
                        onChange={(e) => setHoraBloqueMateria(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-500">Duración (min)</label>
                      <input
                        type="number"
                        value={duracionBloqueMateria}
                        onChange={(e) => setDuracionBloqueMateria(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-500">Tema</label>
                      <input
                        value={temaBloqueMateria}
                        onChange={(e) => setTemaBloqueMateria(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                        placeholder="Opcional"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={guardarMateria}
              className="mt-6 w-full rounded-full border border-pink-400/20 bg-pink-500/10 py-2.5 text-sm font-medium text-pink-200"
            >
              Guardar
            </button>
          </div>
        </div>
      )}

      {modalSesion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editSesion ? "Editar sesión" : "Nueva sesión de estudio"}
              </h3>
              <button
                onClick={() => setModalSesion(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Materia</label>
                <select
                  value={materiaSesion}
                  onChange={(e) => setMateriaSesion(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                >
                  {materias.map((m) => (
                    <option key={m.id} value={m.nombre}>
                      {m.nombre}
                    </option>
                  ))}
                  {materias.length === 0 && (
                    <option value="">Agregá una materia primero</option>
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Tema</label>
                <input
                  value={tema}
                  onChange={(e) => setTema(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Ej: Psicología de Consumidor"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Fecha</label>
                  <input
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Hora inicio</label>
                  <input
                    type="time"
                    value={horaInicio}
                    onChange={(e) => setHoraInicio(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Duración (min)</label>
                <input
                  type="number"
                  value={duracionMinutos}
                  onChange={(e) => setDuracionMinutos(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="60"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Notas</label>
                <textarea
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  rows={2}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-2">
              {editSesion && (
                <button
                  onClick={() => void eliminarSesion(editSesion.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-200"
                >
                  <Trash2 className="h-4 w-4" />
                  Eliminar
                </button>
              )}
              <button
                onClick={guardarSesion}
                className="w-full rounded-full border border-pink-400/20 bg-pink-500/10 py-2.5 text-sm font-medium text-pink-200"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      <DocumentosPanel titulo="Documentos de Estudio" modulo="ESTUDIO" />
    </div>
  );
}
