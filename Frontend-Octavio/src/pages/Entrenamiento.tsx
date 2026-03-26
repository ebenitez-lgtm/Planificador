import { useEffect, useMemo, useState } from "react";
import {
  Dumbbell,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  Play,
  CalendarDays,
  Clock3,
  Flame,
  Trophy,
  Heart,
  Target,
  Zap,
  BarChart3,
  Star,
  Pencil,
  Sparkles,
} from "lucide-react";
import {
  api,
  type Entrenamiento,
  type GrupoMuscularConCantidad,
  type Ejercicio,
} from "../api/client";

const DIAS_SEMANA = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const LS_EX_META_KEY = "bankai_entrenamiento_ej_meta_v1";

type Difficulty = "baja" | "media" | "alta";
type ExerciseMeta = {
  restSeconds: number;
  difficulty: Difficulty;
  notes: string;
  isFavorite: boolean;
  lastWeight: number;
  personalRecord: number;
  technique: string;
  videoUrl: string;
};

type Routine = {
  id: string;
  name: string;
  description: string;
  targetMuscles: string[];
  exercises: string[];
  estimatedDuration: number;
  difficulty: Difficulty;
  createdAt: string;
};

const MOCK_ROUTINES: Routine[] = [
  {
    id: "r1",
    name: "Push Power",
    description: "Enfoque en pecho, hombros y triceps.",
    targetMuscles: ["Pecho", "Hombros", "Triceps"],
    exercises: ["Press banca", "Press militar", "Fondos"],
    estimatedDuration: 70,
    difficulty: "alta",
    createdAt: "2026-03-10",
  },
  {
    id: "r2",
    name: "Pull Strength",
    description: "Espalda y biceps con foco en tirones.",
    targetMuscles: ["Espalda", "Biceps"],
    exercises: ["Dominadas", "Remo", "Curl biceps"],
    estimatedDuration: 60,
    difficulty: "media",
    createdAt: "2026-03-11",
  },
  {
    id: "r3",
    name: "Leg Day",
    description: "Piernas y core para volumen + fuerza.",
    targetMuscles: ["Piernas", "Core"],
    exercises: ["Sentadilla", "Prensa", "Plancha"],
    estimatedDuration: 75,
    difficulty: "alta",
    createdAt: "2026-03-12",
  },
];

function formatearFecha(fecha: string) {
  if (!fecha) return "";
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(`${fecha}T00:00:00`));
}

function hoyStr() {
  return new Date().toISOString().slice(0, 10);
}

function defaultExerciseMeta(e: Ejercicio): ExerciseMeta {
  const w = Number(e.pesoActual ?? 0);
  return {
    restSeconds: 90,
    difficulty: "media",
    notes: "",
    isFavorite: false,
    lastWeight: w,
    personalRecord: w,
    technique: "",
    videoUrl: "",
  };
}

function getWeekDates(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset * 7);
  const day = d.getDay();
  const lunes = new Date(d);
  lunes.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(lunes);
    x.setDate(lunes.getDate() + i);
    return x;
  });
}

function getMonthDates(offset: number) {
  const d = new Date();
  d.setMonth(d.getMonth() + offset);
  const year = d.getFullYear();
  const month = d.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const days: Date[] = [];
  for (let i = 1; i <= last.getDate(); i++) days.push(new Date(year, month, i));
  return { days, first, last };
}

function getDifficultyClass(difficulty: Difficulty) {
  if (difficulty === "alta") return "bg-rose-500/20 text-rose-300";
  if (difficulty === "media") return "bg-amber-500/20 text-amber-300";
  return "bg-emerald-500/20 text-emerald-300";
}

function parseExerciseCount(entrenamiento?: Entrenamiento | null) {
  if (!entrenamiento?.ejercicios) return 0;
  return entrenamiento.ejercicios
    .split(/\n|,|;/g)
    .map((x) => x.trim())
    .filter(Boolean).length;
}

export default function Entrenamiento({ onInicio }: { onInicio?: () => void }) {
  const [entrenamientos, setEntrenamientos] = useState<Entrenamiento[]>([]);
  const [grupos, setGrupos] = useState<GrupoMuscularConCantidad[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [exerciseMeta, setExerciseMeta] = useState<Record<number, ExerciseMeta>>({});
  const [loading, setLoading] = useState(true);
  const [vistaSemana, setVistaSemana] = useState(true);
  const [semanaOffset, setSemanaOffset] = useState(0);
  const [mesOffset, setMesOffset] = useState(0);
  const [selectedMuscleFilter, setSelectedMuscleFilter] = useState<string>("todos");

  const [modalEntrenamiento, setModalEntrenamiento] = useState(false);
  const [modalEjercicio, setModalEjercicio] = useState(false);
  const [editEntrenamiento, setEditEntrenamiento] = useState<Entrenamiento | null>(null);
  const [editEjercicio, setEditEjercicio] = useState<Ejercicio | null>(null);
  const [selectedRoutineId, setSelectedRoutineId] = useState<string | null>(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);

  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState(hoyStr());
  const [duracionMinutos, setDuracionMinutos] = useState("");
  const [gruposMusculares, setGruposMusculares] = useState("");
  const [completado, setCompletado] = useState(false);
  const [ejerciciosTexto, setEjerciciosTexto] = useState("");

  const [nombreEjercicio, setNombreEjercicio] = useState("");
  const [grupoMuscularId, setGrupoMuscularId] = useState("");
  const [series, setSeries] = useState("3");
  const [reps, setReps] = useState("10");
  const [pesoActual, setPesoActual] = useState("");
  const [restSeconds, setRestSeconds] = useState("90");
  const [difficulty, setDifficulty] = useState<Difficulty>("media");
  const [notes, setNotes] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [technique, setTechnique] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const hoy = hoyStr();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_EX_META_KEY);
      if (raw) setExerciseMeta(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_EX_META_KEY, JSON.stringify(exerciseMeta));
  }, [exerciseMeta]);

  const cargarDatos = () => {
    setLoading(true);
    Promise.all([
      api.entrenamientos.list().catch(() => []),
      api.gruposMusculares.listConCantidad().catch(() => []),
      api.ejercicios.list().catch(() => []),
    ]).then(([e, g, ej]) => {
      setEntrenamientos(e);
      setGrupos(g);
      setEjercicios(ej);
      setLoading(false);
    });
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (ejercicios.length === 0) return;
    setExerciseMeta((prev) => {
      const next = { ...prev };
      ejercicios.forEach((e) => {
        if (!next[e.id]) next[e.id] = defaultExerciseMeta(e);
      });
      return next;
    });
  }, [ejercicios]);

  const entrenamientoHoy = useMemo(() => {
    return entrenamientos.find((e) => e.fecha === hoy) ?? null;
  }, [entrenamientos, hoy]);

  const semanaDates = getWeekDates(semanaOffset);
  const { days: mesDays } = getMonthDates(mesOffset);

  const entrenamientosSemanaActual = useMemo(() => {
    const start = new Date();
    const day = start.getDay();
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return entrenamientos.filter((e) => {
      const d = new Date(`${e.fecha}T00:00:00`);
      return d >= start && d <= end;
    });
  }, [entrenamientos]);

  const weeklyVolume = useMemo(() => {
    return entrenamientosSemanaActual.reduce((acc, e) => {
      const dur = Number(e.duracionMinutos ?? 0);
      const exCount = parseExerciseCount(e) || 1;
      return acc + dur * exCount;
    }, 0);
  }, [entrenamientosSemanaActual]);

  const stats = useMemo(() => {
    const diasEntrenados = new Set(entrenamientosSemanaActual.map((e) => e.fecha)).size;
    const totalEjercicios = ejercicios.length;
    const avgDuration = entrenamientos.length
      ? Math.round(
          entrenamientos.reduce((a, x) => a + Number(x.duracionMinutos ?? 0), 0) /
            entrenamientos.length
        )
      : 0;

    const muscleCounter: Record<string, number> = {};
    entrenamientosSemanaActual.forEach((e) => {
      (e.gruposMusculares ?? "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
        .forEach((m) => {
          muscleCounter[m] = (muscleCounter[m] ?? 0) + 1;
        });
    });
    const mostWorked = Object.entries(muscleCounter).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

    const sorted = [...entrenamientos].sort((a, b) => b.fecha.localeCompare(a.fecha));
    let streak = 0;
    let cursor = new Date(hoy);
    for (let i = 0; i < 30; i++) {
      const key = cursor.toISOString().slice(0, 10);
      const has = sorted.some((x) => x.fecha === key && x.completado);
      if (!has) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return {
      weekSessions: entrenamientosSemanaActual.length,
      diasEntrenados,
      totalEjercicios,
      volume: weeklyVolume,
      mostWorked,
      streak,
      avgDuration,
    };
  }, [entrenamientosSemanaActual, ejercicios.length, entrenamientos, weeklyVolume, hoy]);

  const rutinaHoy = useMemo(() => {
    const byDate = MOCK_ROUTINES[new Date().getDay() % MOCK_ROUTINES.length] ?? null;
    return byDate;
  }, []);

  const progresoSesionHoy = useMemo(() => {
    if (!entrenamientoHoy) return 0;
    const total = Math.max(1, parseExerciseCount(entrenamientoHoy));
    const done = entrenamientoHoy.completado ? total : Math.min(total, Math.floor(total / 2));
    return Math.round((done / total) * 100);
  }, [entrenamientoHoy]);

  const fechaRangoSemana =
    semanaDates.length > 0
      ? `${semanaDates[0].getDate()} - ${semanaDates[6].getDate()} ${MESES[semanaDates[0].getMonth()]}`
      : "";

  const registrosVista = vistaSemana ? semanaDates : mesDays;

  const ejerciciosFiltrados = useMemo(() => {
    return ejercicios.filter((e) => {
      if (selectedMuscleFilter === "todos") return true;
      return e.grupoMuscularNombre === selectedMuscleFilter;
    });
  }, [ejercicios, selectedMuscleFilter]);

  const muscleCards = useMemo(() => {
    return grupos.map((g) => {
      const exByGroup = ejercicios.filter((e) => e.grupoMuscularNombre === g.nombre);
      const sessionsByGroup = entrenamientos.filter((e) =>
        (e.gruposMusculares ?? "")
          .split(",")
          .map((x) => x.trim())
          .includes(g.nombre)
      );
      const last = [...sessionsByGroup].sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
      const weeklyFreq = entrenamientosSemanaActual.filter((e) =>
        (e.gruposMusculares ?? "")
          .split(",")
          .map((x) => x.trim())
          .includes(g.nombre)
      ).length;
      const volume = sessionsByGroup.reduce((acc, s) => acc + Number(s.duracionMinutos ?? 0), 0);
      const priority: Difficulty = weeklyFreq <= 1 ? "alta" : weeklyFreq <= 2 ? "media" : "baja";
      return {
        ...g,
        exByGroup,
        lastTrained: last?.fecha ?? "—",
        weeklyFreq,
        volume,
        priority,
      };
    });
  }, [grupos, ejercicios, entrenamientos, entrenamientosSemanaActual]);

  const selectedExercise = ejercicios.find((e) => e.id === selectedExerciseId) ?? null;
  const selectedExerciseMeta = selectedExercise ? exerciseMeta[selectedExercise.id] ?? defaultExerciseMeta(selectedExercise) : null;
  const selectedRoutine = MOCK_ROUTINES.find((r) => r.id === selectedRoutineId) ?? null;

  const smartBlocks = useMemo(() => {
    const ultimaSesion = [...entrenamientos].sort((a, b) => b.fecha.localeCompare(a.fecha))[0] ?? null;
    const favExercises = ejercicios.filter((e) => exerciseMeta[e.id]?.isFavorite).slice(0, 4);
    const prs = ejercicios
      .map((e) => ({ e, pr: exerciseMeta[e.id]?.personalRecord ?? Number(e.pesoActual ?? 0) }))
      .sort((a, b) => b.pr - a.pr)
      .slice(0, 3);
    const lessTrained = muscleCards
      .slice()
      .sort((a, b) => a.weeklyFreq - b.weeklyFreq)
      .slice(0, 3);
    const suggestedRoutine = MOCK_ROUTINES.find((r) =>
      lessTrained.some((m) => r.targetMuscles.includes(m.nombre))
    ) ?? MOCK_ROUTINES[0];

    return { ultimaSesion, favExercises, prs, lessTrained, suggestedRoutine };
  }, [entrenamientos, ejercicios, exerciseMeta, muscleCards]);

  const abrirCrearEntrenamiento = () => {
    setEditEntrenamiento(null);
    setNombre("");
    setFecha(hoy);
    setDuracionMinutos("");
    setGruposMusculares("");
    setCompletado(false);
    setEjerciciosTexto("");
    setModalEntrenamiento(true);
  };

  const abrirEditarEntrenamiento = (e: Entrenamiento) => {
    setEditEntrenamiento(e);
    setNombre(e.nombre ?? "");
    setFecha(e.fecha ?? hoy);
    setDuracionMinutos(e.duracionMinutos?.toString() ?? "");
    setGruposMusculares(e.gruposMusculares ?? "");
    setCompletado(e.completado ?? false);
    setEjerciciosTexto(e.ejercicios ?? "");
    setModalEntrenamiento(true);
  };

  const guardarEntrenamiento = async () => {
    if (!nombre.trim() || !fecha) return;
    try {
      const payload = {
        nombre: nombre.trim(),
        fecha,
        duracionMinutos: duracionMinutos ? parseInt(duracionMinutos, 10) : undefined,
        gruposMusculares: gruposMusculares.trim() || undefined,
        completado,
        ejercicios: ejerciciosTexto.trim() || undefined,
      };
      if (editEntrenamiento) {
        const updated = await api.entrenamientos.update(editEntrenamiento.id, payload);
        setEntrenamientos(entrenamientos.map((e) => (e.id === editEntrenamiento.id ? updated : e)));
      } else {
        const nuevo = await api.entrenamientos.create(payload);
        setEntrenamientos([nuevo, ...entrenamientos]);
      }
      setModalEntrenamiento(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const toggleCompletado = async (e: Entrenamiento) => {
    try {
      const updated = await api.entrenamientos.toggleCompletado(e.id, !e.completado);
      setEntrenamientos(entrenamientos.map((x) => (x.id === e.id ? updated : x)));
    } catch {
      // ignore
    }
  };

  const eliminarEntrenamiento = async (id: number) => {
    if (!window.confirm("¿Eliminar este entrenamiento?")) return;
    try {
      await api.entrenamientos.delete(id);
      setEntrenamientos(entrenamientos.filter((e) => e.id !== id));
      setModalEntrenamiento(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const abrirCrearEjercicio = () => {
    setEditEjercicio(null);
    setNombreEjercicio("");
    setGrupoMuscularId(grupos[0]?.id?.toString() ?? "");
    setSeries("3");
    setReps("10");
    setPesoActual("");
    setRestSeconds("90");
    setDifficulty("media");
    setNotes("");
    setIsFavorite(false);
    setTechnique("");
    setVideoUrl("");
    setModalEjercicio(true);
  };

  const abrirEditarEjercicio = (e: Ejercicio) => {
    const meta = exerciseMeta[e.id] ?? defaultExerciseMeta(e);
    setEditEjercicio(e);
    setNombreEjercicio(e.nombre ?? "");
    setGrupoMuscularId(e.grupoMuscularId?.toString() ?? "");
    setSeries(e.series?.toString() ?? "3");
    setReps(e.reps?.toString() ?? "10");
    setPesoActual(e.pesoActual?.toString() ?? "");
    setRestSeconds(String(meta.restSeconds));
    setDifficulty(meta.difficulty);
    setNotes(meta.notes);
    setIsFavorite(meta.isFavorite);
    setTechnique(meta.technique);
    setVideoUrl(meta.videoUrl);
    setModalEjercicio(true);
  };

  const guardarEjercicio = async () => {
    if (!nombreEjercicio.trim() || !grupoMuscularId) return;
    try {
      const payload = {
        nombre: nombreEjercicio.trim(),
        grupoMuscularId: parseInt(grupoMuscularId, 10),
        series: parseInt(series, 10) || 3,
        reps: parseInt(reps, 10) || 10,
        pesoActual: pesoActual ? parseInt(pesoActual, 10) : undefined,
      };
      if (editEjercicio) {
        const updated = await api.ejercicios.update(editEjercicio.id, payload);
        setEjercicios(ejercicios.map((e) => (e.id === editEjercicio.id ? updated : e)));
        setExerciseMeta((prev) => ({
          ...prev,
          [editEjercicio.id]: {
            ...(prev[editEjercicio.id] ?? defaultExerciseMeta(updated)),
            restSeconds: parseInt(restSeconds, 10) || 90,
            difficulty,
            notes,
            isFavorite,
            lastWeight: Number(editEjercicio.pesoActual ?? 0),
            personalRecord: Math.max(Number(payload.pesoActual ?? 0), prev[editEjercicio.id]?.personalRecord ?? 0),
            technique,
            videoUrl,
          },
        }));
      } else {
        const nuevo = await api.ejercicios.create(payload);
        setEjercicios([nuevo, ...ejercicios]);
        setExerciseMeta((prev) => ({
          ...prev,
          [nuevo.id]: {
            restSeconds: parseInt(restSeconds, 10) || 90,
            difficulty,
            notes,
            isFavorite,
            lastWeight: Number(payload.pesoActual ?? 0),
            personalRecord: Number(payload.pesoActual ?? 0),
            technique,
            videoUrl,
          },
        }));
      }
      setModalEjercicio(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const eliminarEjercicio = async (id: number) => {
    if (!window.confirm("¿Eliminar este ejercicio?")) return;
    try {
      await api.ejercicios.delete(id);
      setEjercicios(ejercicios.filter((e) => e.id !== id));
      setExerciseMeta((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setModalEjercicio(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(40,25,15,0.5),transparent)] py-10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200)",
          }}
        />
        <div className="relative space-y-4 px-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10">
              <Dumbbell className="h-6 w-6 text-rose-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-100">GIMNASIO</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Dashboard de entrenamiento para planificar rutinas, progreso y sesiones.
              </p>
            </div>
            {onInicio && (
              <button
                onClick={onInicio}
                className="ml-auto flex items-center gap-2 rounded-2xl border border-white/6 px-4 py-2 text-sm text-zinc-400 hover:bg-white/5"
              >
                <ChevronLeft className="h-4 w-4" />
                Volver
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-7">
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Semana</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.weekSessions}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Dias entrenados</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.diasEntrenados}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Ejercicios</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.totalEjercicios}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Volumen total</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.volume}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Musculo top</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.mostWorked}</p>
            </div>
            <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-3">
              <p className="text-[10px] uppercase text-zinc-400">Racha</p>
              <p className="text-xl font-semibold text-rose-200">{stats.streak} dias</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Duracion prom.</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.avgDuration} min</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px,1fr,360px]">
        <aside className="space-y-6">
          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Entrenamiento de hoy</p>
            {rutinaHoy ? (
              <div className="mt-4 space-y-3 rounded-2xl border border-white/6 bg-white/3 p-4">
                <h3 className="font-semibold text-zinc-100">{rutinaHoy.name}</h3>
                <p className="text-xs text-zinc-500">{rutinaHoy.description}</p>
                <div className="flex flex-wrap gap-1">
                  {rutinaHoy.targetMuscles.map((m) => (
                    <span key={m} className="rounded-full bg-rose-500/20 px-2 py-0.5 text-xs text-rose-300">{m}</span>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-zinc-400">
                  <span>Ejercicios: {rutinaHoy.exercises.length}</span>
                  <span>Duracion: {rutinaHoy.estimatedDuration} min</span>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-zinc-500">
                    <span>Progreso sesion</span>
                    <span>{progresoSesionHoy}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-rose-400/80" style={{ width: `${progresoSesionHoy}%` }} />
                  </div>
                </div>
                <button
                  onClick={abrirCrearEntrenamiento}
                  className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-sm text-rose-200 hover:bg-rose-500/25"
                >
                  <Play className="h-4 w-4" />
                  Iniciar entrenamiento
                </button>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-sm text-zinc-500">
                Sin rutina para hoy.
                <button onClick={abrirCrearEntrenamiento} className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-zinc-300 hover:bg-white/5">
                  <Plus className="h-4 w-4" /> Crear rutina
                </button>
              </div>
            )}
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">Bloques inteligentes</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <p className="inline-flex items-center gap-1 text-zinc-400"><CalendarDays className="h-4 w-4" /> Ultima sesion</p>
                <p className="mt-1">{smartBlocks.ultimaSesion ? `${smartBlocks.ultimaSesion.nombre} · ${smartBlocks.ultimaSesion.fecha}` : "—"}</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <p className="inline-flex items-center gap-1 text-zinc-400"><Heart className="h-4 w-4" /> Favoritos</p>
                <p className="mt-1">{smartBlocks.favExercises.map((e) => e.nombre).join(", ") || "—"}</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <p className="inline-flex items-center gap-1 text-zinc-400"><Trophy className="h-4 w-4" /> Records personales</p>
                <p className="mt-1">{smartBlocks.prs.map((x) => `${x.e.nombre} (${x.pr}kg)`).join(" · ") || "—"}</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <p className="inline-flex items-center gap-1 text-zinc-400"><BarChart3 className="h-4 w-4" /> Musculos menos entrenados</p>
                <p className="mt-1">{smartBlocks.lessTrained.map((m) => m.nombre).join(", ") || "—"}</p>
              </div>
              <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-3 text-zinc-200">
                <p className="inline-flex items-center gap-1 text-rose-200"><Sparkles className="h-4 w-4" /> Sugerencia de rutina</p>
                <p className="mt-1">{smartBlocks.suggestedRoutine?.name ?? "—"}</p>
              </div>
            </div>
          </section>
        </aside>

        <main className="space-y-6">
          <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Registro de entrenamientos</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setVistaSemana(true)}
                  className={`rounded-2xl border px-3 py-1.5 text-sm ${
                    vistaSemana ? "border-rose-500/30 bg-rose-500/10 text-rose-400" : "border-white/6 text-zinc-500"
                  }`}
                >
                  Semana
                </button>
                <button
                  onClick={() => setVistaSemana(false)}
                  className={`rounded-2xl border px-3 py-1.5 text-sm ${
                    !vistaSemana ? "border-rose-500/30 bg-rose-500/10 text-rose-400" : "border-white/6 text-zinc-500"
                  }`}
                >
                  Mes
                </button>
                <button
                  onClick={abrirCrearEntrenamiento}
                  className="ml-2 flex items-center gap-2 rounded-2xl bg-rose-500/20 px-4 py-2 text-sm text-rose-400 hover:bg-rose-500/30"
                >
                  <Plus className="h-4 w-4" /> Nuevo
                </button>
              </div>
            </div>

            <div className="mb-4 flex items-center gap-2">
              <button
                onClick={() => (vistaSemana ? setSemanaOffset((s) => s - 1) : setMesOffset((m) => m - 1))}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[190px] text-center text-sm text-zinc-300">
                {vistaSemana
                  ? fechaRangoSemana
                  : (() => {
                      const d = new Date();
                      d.setMonth(d.getMonth() + mesOffset);
                      return `${MESES[d.getMonth()]} ${d.getFullYear()}`;
                    })()}
              </span>
              <button
                onClick={() => (vistaSemana ? setSemanaOffset((s) => s + 1) : setMesOffset((m) => m + 1))}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {registrosVista.map((d) => {
                const key = d.toISOString().slice(0, 10);
                const items = entrenamientos.filter((e) => e.fecha === key);
                return (
                  <div key={key} className="rounded-2xl border border-white/6 bg-white/3 p-4">
                    <p className="text-xs text-zinc-500">{DIAS_SEMANA[d.getDay()]} {d.getDate()}</p>
                    <div className="mt-2 space-y-2">
                      {items.length === 0 ? (
                        <p className="text-sm text-zinc-600">Sin entrenamiento</p>
                      ) : (
                        items.map((e) => {
                          const exCount = parseExerciseCount(e);
                          const vol = Number(e.duracionMinutos ?? 0) * Math.max(1, exCount);
                          return (
                            <div
                              key={e.id}
                              onClick={() => abrirEditarEntrenamiento(e)}
                              className="cursor-pointer rounded-xl border border-white/6 bg-black/20 p-2 hover:border-rose-500/20"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-medium text-zinc-200">{e.nombre}</p>
                                <span className={`rounded-full px-2 py-0.5 text-[10px] ${e.completado ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-500/20 text-zinc-300"}`}>
                                  {e.completado ? "Completado" : "Pendiente"}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-zinc-500">{e.gruposMusculares || "—"}</p>
                              <div className="mt-1 grid grid-cols-3 text-[10px] text-zinc-500">
                                <span>{e.duracionMinutos ?? 0} min</span>
                                <span>{exCount} ejercicios</span>
                                <span>Vol {vol}</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Grupos musculares</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {muscleCards.map((m) => (
                <article key={m.id} className="rounded-3xl border border-white/6 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-zinc-200">{m.nombre}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] ${getDifficultyClass(m.priority)}`}>{m.priority}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-zinc-500">
                    <span>Ejercicios: {m.cantidadEjercicios}</span>
                    <span>Freq semanal: {m.weeklyFreq}</span>
                    <span>Ultima vez: {m.lastTrained === "—" ? "—" : formatearFecha(m.lastTrained)}</span>
                    <span>Volumen: {m.volume}</span>
                  </div>
                  <button
                    onClick={() => setSelectedMuscleFilter(m.nombre)}
                    className="mt-3 rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/5"
                  >
                    Ver ejercicios
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Lista de ejercicios</h2>
              <div className="flex items-center gap-2">
                <select
                  value={selectedMuscleFilter}
                  onChange={(e) => setSelectedMuscleFilter(e.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100"
                >
                  <option value="todos">Todos los grupos</option>
                  {grupos.map((g) => (
                    <option key={g.id} value={g.nombre}>{g.nombre}</option>
                  ))}
                </select>
                <button
                  onClick={abrirCrearEjercicio}
                  className="flex items-center gap-2 rounded-2xl bg-rose-500/20 px-4 py-2 text-sm text-rose-400 hover:bg-rose-500/30"
                >
                  <Plus className="h-4 w-4" /> Nuevo
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {loading ? (
                <p className="col-span-full text-sm text-zinc-500">Cargando...</p>
              ) : (
                ejerciciosFiltrados.map((e) => {
                  const meta = exerciseMeta[e.id] ?? defaultExerciseMeta(e);
                  const currentWeight = Number(e.pesoActual ?? 0);
                  const diff = currentWeight - Number(meta.lastWeight ?? 0);
                  return (
                    <article
                      key={e.id}
                      onClick={() => {
                        setSelectedExerciseId(e.id);
                        setSelectedRoutineId(null);
                      }}
                      className={`cursor-pointer rounded-2xl border p-4 transition ${
                        selectedExerciseId === e.id
                          ? "border-rose-500/30 bg-rose-500/10"
                          : "border-white/6 bg-black/20 hover:border-rose-500/20"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-zinc-200">{e.nombre}</p>
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation();
                            setExerciseMeta((prev) => ({
                              ...prev,
                              [e.id]: { ...meta, isFavorite: !meta.isFavorite },
                            }));
                          }}
                          className="rounded-full p-1 text-zinc-400 hover:bg-white/5"
                        >
                          <Star className={`h-4 w-4 ${meta.isFavorite ? "fill-amber-300 text-amber-300" : ""}`} />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-zinc-500">{e.grupoMuscularNombre || "Sin grupo"}</p>
                      <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-zinc-400">
                        <span>{e.series ?? 3} x {e.reps ?? 10}</span>
                        <span>{e.pesoActual ?? "—"} kg</span>
                        <span>Descanso: {meta.restSeconds}s</span>
                        <span className={getDifficultyClass(meta.difficulty) + " rounded-full px-2 py-0.5 w-fit"}>{meta.difficulty}</span>
                      </div>
                      <p className="mt-2 text-[11px] text-zinc-500">Comparacion: {diff > 0 ? `+${diff}` : diff} kg vs ultimo</p>
                      <div className="mt-2 flex gap-1">
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation();
                            abrirEditarEjercicio(e);
                          }}
                          className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </main>

        <aside className="space-y-6">
          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">Panel de detalle</p>
            {selectedExercise && selectedExerciseMeta ? (
              <div className="mt-3 space-y-3">
                <h3 className="text-lg font-semibold text-zinc-100">{selectedExercise.nombre}</h3>
                <p className="text-xs text-zinc-500">Grupo: {selectedExercise.grupoMuscularNombre || "—"}</p>
                <div className="grid grid-cols-2 gap-2 text-sm text-zinc-300">
                  <span>Series/reps: {selectedExercise.series ?? 3} x {selectedExercise.reps ?? 10}</span>
                  <span>Peso recomendado: {selectedExercise.pesoActual ?? 0} kg</span>
                  <span>Ultimo peso: {selectedExerciseMeta.lastWeight} kg</span>
                  <span>Record personal: {selectedExerciseMeta.personalRecord} kg</span>
                  <span>Descanso: {selectedExerciseMeta.restSeconds}s</span>
                  <span>Dificultad: {selectedExerciseMeta.difficulty}</span>
                </div>
                <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-sm text-zinc-300">
                  <p>Tecnica: <span className="text-zinc-400">{selectedExerciseMeta.technique || "—"}</span></p>
                  <p className="mt-1">Notas: <span className="text-zinc-400">{selectedExerciseMeta.notes || "—"}</span></p>
                  <p className="mt-1">Recurso: <span className="text-zinc-400">{selectedExerciseMeta.videoUrl || "—"}</span></p>
                </div>
              </div>
            ) : selectedRoutine ? (
              <div className="mt-3 space-y-2 text-sm text-zinc-300">
                <h3 className="text-lg font-semibold text-zinc-100">{selectedRoutine.name}</h3>
                <p>{selectedRoutine.description}</p>
                <p>Musculos: {selectedRoutine.targetMuscles.join(", ")}</p>
                <p>Duracion: {selectedRoutine.estimatedDuration} min</p>
                <p>Dificultad: {selectedRoutine.difficulty}</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-zinc-500">Selecciona un ejercicio o rutina.</p>
            )}
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">Rutinas sugeridas</p>
            <div className="mt-3 space-y-2">
              {MOCK_ROUTINES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setSelectedRoutineId(r.id);
                    setSelectedExerciseId(null);
                  }}
                  className={`w-full rounded-2xl border p-3 text-left ${
                    selectedRoutineId === r.id
                      ? "border-rose-500/30 bg-rose-500/10"
                      : "border-white/6 bg-white/3"
                  }`}
                >
                  <p className="font-medium text-zinc-200">{r.name}</p>
                  <p className="text-xs text-zinc-500">{r.targetMuscles.join(" · ")}</p>
                  <p className="mt-1 text-xs text-zinc-500">{r.estimatedDuration} min</p>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {modalEntrenamiento && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editEntrenamiento ? "Editar entrenamiento" : "Nuevo entrenamiento"}
              </h3>
              <button onClick={() => setModalEntrenamiento(false)} className="rounded-full p-2 text-zinc-500 hover:bg-white/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Nombre / Tipo</label>
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Ej: Fuerza - Pecho y Triceps"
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
                  <label className="mb-1 block text-sm text-zinc-400">Duracion (min)</label>
                  <input
                    type="number"
                    value={duracionMinutos}
                    onChange={(e) => setDuracionMinutos(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                    placeholder="45"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Grupos musculares</label>
                <input
                  value={gruposMusculares}
                  onChange={(e) => setGruposMusculares(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Pecho, Triceps"
                />
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={completado}
                  onChange={(e) => setCompletado(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-zinc-400">Completado</span>
              </label>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Ejercicios (notas)</label>
                <textarea
                  value={ejerciciosTexto}
                  onChange={(e) => setEjerciciosTexto(e.target.value)}
                  rows={2}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Opcional"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              {editEntrenamiento && (
                <button
                  onClick={() => eliminarEntrenamiento(editEntrenamiento.id)}
                  className="rounded-2xl border border-red-500/20 px-3 py-2.5 text-sm text-red-400"
                >
                  Eliminar
                </button>
              )}
              <button
                onClick={guardarEntrenamiento}
                className="flex-1 rounded-2xl bg-rose-500/20 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/30"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalEjercicio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editEjercicio ? "Editar ejercicio" : "Nuevo ejercicio"}
              </h3>
              <button onClick={() => setModalEjercicio(false)} className="rounded-full p-2 text-zinc-500 hover:bg-white/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Nombre</label>
                <input
                  value={nombreEjercicio}
                  onChange={(e) => setNombreEjercicio(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Grupo muscular</label>
                <select
                  value={grupoMuscularId}
                  onChange={(e) => setGrupoMuscularId(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                >
                  {grupos.map((g) => (
                    <option key={g.id} value={g.id}>{g.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Series</label>
                  <input type="number" value={series} onChange={(e) => setSeries(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Reps</label>
                  <input type="number" value={reps} onChange={(e) => setReps(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Peso (kg)</label>
                  <input type="number" value={pesoActual} onChange={(e) => setPesoActual(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Descanso (s)</label>
                  <input type="number" value={restSeconds} onChange={(e) => setRestSeconds(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Dificultad</label>
                  <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none">
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-zinc-300">
                <input type="checkbox" checked={isFavorite} onChange={(e) => setIsFavorite(e.target.checked)} /> Favorito
              </label>
              <input value={technique} onChange={(e) => setTechnique(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 outline-none" placeholder="Tecnica / forma" />
              <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 outline-none" placeholder="Video / recurso" />
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 outline-none" placeholder="Notas" />
            </div>
            <div className="mt-6 flex gap-3">
              {editEjercicio && (
                <button onClick={() => eliminarEjercicio(editEjercicio.id)} className="rounded-2xl border border-red-500/20 px-3 py-2.5 text-sm text-red-400">Eliminar</button>
              )}
              <button onClick={guardarEjercicio} className="flex-1 rounded-2xl bg-rose-500/20 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/30">Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
