import { useEffect, useMemo, useState } from "react";
import {
  Flame,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  ListTodo,
  Clock3,
  Target,
  Trophy,
  BarChart3,
  Link2,
  Sparkles,
  CalendarDays,
  Layers3,
} from "lucide-react";
import { api, type Habito, type HabitoResumen } from "../api/client";

const DIAS_SEMANA = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const LS_HABIT_META_KEY = "bankai_habitos_meta_v1";
const LS_HABIT_TRACKING_KEY = "bankai_habitos_tracking_v1";

type HabitDifficulty = "baja" | "media" | "alta";

type HabitCategory =
  | "Salud"
  | "Estudio"
  | "Trabajo"
  | "Productividad"
  | "Espiritualidad"
  | "Entrenamiento"
  | "Descanso"
  | "Personal";

type HabitMeta = {
  category: HabitCategory;
  targetTime: string;
  difficulty: HabitDifficulty;
  bestStreak: number;
  completionRate: number;
  notes: string;
  icon: string;
  color: string;
  createdAt: string;
  linkedArea: string;
  priority: number;
};

type HabitTracking = Record<string, Record<number, boolean>>;

type HabitTemplate = {
  name: string;
  category: HabitCategory;
  frequency: string;
  targetTime: string;
  difficulty: HabitDifficulty;
  notes: string;
  linkedArea: string;
};

const CATEGORIES: HabitCategory[] = [
  "Salud",
  "Estudio",
  "Trabajo",
  "Productividad",
  "Espiritualidad",
  "Entrenamiento",
  "Descanso",
  "Personal",
];

const TEMPLATES: HabitTemplate[] = [
  {
    name: "Rutina matutina",
    category: "Productividad",
    frequency: "diario",
    targetTime: "07:00",
    difficulty: "media",
    notes: "15 min planificacion + organizar prioridades.",
    linkedArea: "Tareas",
  },
  {
    name: "Tomar agua",
    category: "Salud",
    frequency: "diario",
    targetTime: "10:00",
    difficulty: "baja",
    notes: "Objetivo: 2L por dia.",
    linkedArea: "Bienestar",
  },
  {
    name: "Leer 20 minutos",
    category: "Estudio",
    frequency: "diario",
    targetTime: "21:00",
    difficulty: "baja",
    notes: "Lectura de crecimiento personal o tecnica.",
    linkedArea: "Objetivos",
  },
  {
    name: "Entrenar",
    category: "Entrenamiento",
    frequency: "diario",
    targetTime: "19:00",
    difficulty: "alta",
    notes: "Sesion de fuerza o movilidad.",
    linkedArea: "Gimnasio",
  },
  {
    name: "Estudiar 1 hora",
    category: "Estudio",
    frequency: "diario",
    targetTime: "18:00",
    difficulty: "alta",
    notes: "Bloque enfocado de estudio profundo.",
    linkedArea: "Tareas academicas",
  },
  {
    name: "Dormir temprano",
    category: "Descanso",
    frequency: "diario",
    targetTime: "23:00",
    difficulty: "media",
    notes: "Reducir pantalla 30 min antes.",
    linkedArea: "Salud",
  },
  {
    name: "Devocional / meditacion",
    category: "Espiritualidad",
    frequency: "diario",
    targetTime: "08:00",
    difficulty: "media",
    notes: "10-15 min de reflexion.",
    linkedArea: "Personal",
  },
];

function hoyStr() {
  return new Date().toISOString().slice(0, 10);
}

function getRangeAvg(map: Record<string, number>, start: Date, end: Date) {
  const copyStart = new Date(start);
  const points: number[] = [];
  for (let d = copyStart; d <= end; d.setDate(d.getDate() + 1)) {
    points.push(map[d.toISOString().slice(0, 10)] ?? 0);
  }
  if (points.length === 0) return 0;
  return Math.round(points.reduce((a, x) => a + x, 0) / points.length);
}

function getDifficultyPill(value: HabitDifficulty) {
  if (value === "alta") return "bg-rose-500/20 text-rose-300";
  if (value === "media") return "bg-amber-500/20 text-amber-300";
  return "bg-emerald-500/20 text-emerald-300";
}

function defaultMeta(habit: Habito, idx: number): HabitMeta {
  const colorCycle = ["amber", "orange", "rose", "violet", "emerald", "cyan"];
  return {
    category: CATEGORIES[idx % CATEGORIES.length],
    targetTime: habit.recordatorioHora ?? "08:00",
    difficulty: "media",
    bestStreak: Number(habit.streakActual ?? 0),
    completionRate: 0,
    notes: habit.descripcion ?? "",
    icon: "flame",
    color: colorCycle[idx % colorCycle.length],
    createdAt: hoyStr(),
    linkedArea: "Tareas",
    priority: 2,
  };
}

export default function Habitos({ onIrATareas }: { onIrATareas?: () => void }) {
  const [habitos, setHabitos] = useState<Habito[]>([]);
  const [completados, setCompletados] = useState<Record<string, boolean>>({});
  const [porcentajes, setPorcentajes] = useState<Record<string, number>>({});
  const [resumen, setResumen] = useState<HabitoResumen | null>(null);
  const [habitMetaMap, setHabitMetaMap] = useState<Record<number, HabitMeta>>({});
  const [trackingMap, setTrackingMap] = useState<HabitTracking>({});
  const [metaHydrated, setMetaHydrated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Habito | null>(null);
  const [vistaMes, setVistaMes] = useState(true);
  const [mesVista, setMesVista] = useState(new Date().getMonth());
  const [anioVista, setAnioVista] = useState(new Date().getFullYear());
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [frecuencia, setFrecuencia] = useState("diario");
  const [category, setCategory] = useState<HabitCategory>("Productividad");
  const [targetTime, setTargetTime] = useState("08:00");
  const [difficulty, setDifficulty] = useState<HabitDifficulty>("media");
  const [notes, setNotes] = useState("");
  const [linkedArea, setLinkedArea] = useState("Tareas");

  const hoy = hoyStr();

  useEffect(() => {
    try {
      const rawMeta = localStorage.getItem(LS_HABIT_META_KEY);
      const rawTracking = localStorage.getItem(LS_HABIT_TRACKING_KEY);
      if (rawMeta) setHabitMetaMap(JSON.parse(rawMeta));
      if (rawTracking) setTrackingMap(JSON.parse(rawTracking));
    } catch {
      // ignore
    }
    setMetaHydrated(true);
  }, []);

  useEffect(() => {
    if (!metaHydrated) return;
    localStorage.setItem(LS_HABIT_META_KEY, JSON.stringify(habitMetaMap));
  }, [habitMetaMap, metaHydrated]);

  useEffect(() => {
    if (!metaHydrated) return;
    localStorage.setItem(LS_HABIT_TRACKING_KEY, JSON.stringify(trackingMap));
  }, [trackingMap, metaHydrated]);

  const cargarDatos = () => {
    setLoading(true);
    Promise.all([
      api.habitos.list().catch(() => [] as Habito[]),
      api.habitos.completados(hoy).catch(() => ({} as Record<string, boolean>)),
      api.habitos.resumen().catch(() => null as HabitoResumen | null),
    ]).then(([list, map, res]) => {
      setHabitos(list);
      setCompletados(map);
      setResumen(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    const inicio = new Date(anioVista, mesVista, 1);
    const fin = new Date(anioVista, mesVista + 1, 0);
    const desde = inicio.toISOString().slice(0, 10);
    const hasta = fin.toISOString().slice(0, 10);
    api.habitos.porcentajes(desde, hasta).then(setPorcentajes).catch(() => setPorcentajes({}));
  }, [mesVista, anioVista]);

  useEffect(() => {
    if (habitos.length === 0) return;
    setHabitMetaMap((prev) => {
      const next = { ...prev };
      habitos.forEach((h, idx) => {
        if (!next[h.id]) next[h.id] = defaultMeta(h, idx);
        next[h.id] = {
          ...next[h.id],
          notes: next[h.id].notes || h.descripcion || "",
          bestStreak: Math.max(next[h.id].bestStreak ?? 0, Number(h.streakActual ?? 0)),
        };
      });
      return next;
    });
  }, [habitos]);

  const toggle = async (id: number) => {
    try {
      await api.habitos.toggle(id, hoy);
      const [map, res] = await Promise.all([api.habitos.completados(hoy), api.habitos.resumen()]);
      setCompletados(map);
      setResumen(res);
      setTrackingMap((prev) => ({
        ...prev,
        [hoy]: {
          ...(prev[hoy] ?? {}),
          [id]: Boolean(map[String(id)]),
        },
      }));
      api.habitos
        .porcentajes(
          new Date(anioVista, mesVista, 1).toISOString().slice(0, 10),
          new Date(anioVista, mesVista + 1, 0).toISOString().slice(0, 10)
        )
        .then(setPorcentajes);
    } catch {
      // ignore
    }
  };

  const completarTodo = async () => {
    try {
      await api.habitos.completarTodo(hoy);
      const map = await api.habitos.completados(hoy);
      setCompletados(map);
      api.habitos.resumen().then(setResumen);
      setTrackingMap((prev) => ({
        ...prev,
        [hoy]: habitos.reduce<Record<number, boolean>>((acc, h) => {
          acc[h.id] = true;
          return acc;
        }, {}),
      }));
      api.habitos
        .porcentajes(
          new Date(anioVista, mesVista, 1).toISOString().slice(0, 10),
          new Date(anioVista, mesVista + 1, 0).toISOString().slice(0, 10)
        )
        .then(setPorcentajes);
    } catch {
      // ignore
    }
  };

  const abrirCrear = () => {
    setEditItem(null);
    setNombre("");
    setDescripcion("");
    setFrecuencia("diario");
    setCategory("Productividad");
    setTargetTime("08:00");
    setDifficulty("media");
    setNotes("");
    setLinkedArea("Tareas");
    setModalOpen(true);
  };

  const abrirEditar = (h: Habito) => {
    const meta = habitMetaMap[h.id] ?? defaultMeta(h, 0);
    setEditItem(h);
    setNombre(h.nombre);
    setDescripcion(h.descripcion ?? "");
    setFrecuencia(h.frecuencia ?? "diario");
    setCategory(meta.category);
    setTargetTime(meta.targetTime);
    setDifficulty(meta.difficulty);
    setNotes(meta.notes);
    setLinkedArea(meta.linkedArea);
    setModalOpen(true);
  };

  const guardar = async () => {
    if (!nombre.trim()) return;
    try {
      if (editItem) {
        const updated = await api.habitos.update(editItem.id, {
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || undefined,
          frecuencia,
          color: habitMetaMap[editItem.id]?.color ?? "amber",
        });
        setHabitos(habitos.map((h) => (h.id === editItem.id ? updated : h)));
        setHabitMetaMap((prev) => ({
          ...prev,
          [editItem.id]: {
            ...(prev[editItem.id] ?? defaultMeta(updated, 0)),
            category,
            targetTime,
            difficulty,
            notes,
            linkedArea,
            completionRate: prev[editItem.id]?.completionRate ?? 0,
            bestStreak: Math.max(prev[editItem.id]?.bestStreak ?? 0, Number(updated.streakActual ?? 0)),
          },
        }));
      } else {
        const nuevo = await api.habitos.create({
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || undefined,
          frecuencia,
          color: "amber",
        });
        setHabitos([nuevo, ...habitos]);
        setHabitMetaMap((prev) => ({
          ...prev,
          [nuevo.id]: {
            ...defaultMeta(nuevo, habitos.length),
            category,
            targetTime,
            difficulty,
            notes,
            linkedArea,
          },
        }));
      }
      setModalOpen(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm("¿Eliminar este habito?")) return;
    try {
      await api.habitos.delete(id);
      setHabitos(habitos.filter((h) => h.id !== id));
      setHabitMetaMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setModalOpen(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const aplicarTemplate = async (template: HabitTemplate) => {
    try {
      const nuevo = await api.habitos.create({
        nombre: template.name,
        descripcion: template.notes,
        frecuencia: template.frequency,
        color: "amber",
      });
      setHabitos((prev) => [nuevo, ...prev]);
      setHabitMetaMap((prev) => ({
        ...prev,
        [nuevo.id]: {
          ...defaultMeta(nuevo, 0),
          category: template.category,
          targetTime: template.targetTime,
          difficulty: template.difficulty,
          notes: template.notes,
          linkedArea: template.linkedArea,
        },
      }));
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const habitsToday = useMemo(() => {
    return habitos
      .filter((h) => selectedCategory === "Todas" || (habitMetaMap[h.id]?.category ?? "Personal") === selectedCategory)
      .map((h) => {
        const meta = habitMetaMap[h.id] ?? defaultMeta(h, 0);
        return {
          habit: h,
          meta,
          completed: Boolean(completados[String(h.id)]),
          streak: Number(h.streakActual ?? 0),
        };
      })
      .sort((a, b) => Number(b.completed) - Number(a.completed));
  }, [habitos, completados, habitMetaMap, selectedCategory]);

  const completedTodayCount = habitsToday.filter((h) => h.completed).length;
  const completionTodayPct = habitsToday.length
    ? Math.round((completedTodayCount / habitsToday.length) * 100)
    : 0;

  const chartData = useMemo(() => {
    const inicio = new Date(anioVista, mesVista, 1);
    const fin = new Date(anioVista, mesVista + 1, 0);
    const points: { fecha: string; pct: number }[] = [];
    for (let d = new Date(inicio); d <= fin; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      points.push({ fecha: key, pct: porcentajes[key] ?? 0 });
    }
    return points;
  }, [porcentajes, mesVista, anioVista]);

  const stats = useMemo(() => {
    const bestStreak = Math.max(0, ...habitos.map((h) => Number(habitMetaMap[h.id]?.bestStreak ?? h.streakActual ?? 0)));

    const weekStart = new Date();
    const day = weekStart.getDay();
    weekStart.setDate(weekStart.getDate() - (day === 0 ? 6 : day - 1));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const monthStart = new Date(anioVista, mesVista, 1);
    const monthEnd = new Date(anioVista, mesVista + 1, 0);

    const weekly = getRangeAvg(porcentajes, weekStart, weekEnd);
    const monthly = getRangeAvg(porcentajes, monthStart, monthEnd);

    return {
      activos: habitos.length,
      completadosHoy: completedTodayCount,
      cumplimientoHoy: completionTodayPct,
      rachaActual: resumen?.streakActual ?? 0,
      mejorRacha: bestStreak,
      consistenciaSemanal: weekly,
      consistenciaMensual: monthly,
    };
  }, [habitos, completedTodayCount, completionTodayPct, resumen, porcentajes, anioVista, mesVista, habitMetaMap]);

  const groupedCategories = useMemo(() => {
    const groups: Record<string, { total: number; completed: number }> = {};
    habitsToday.forEach(({ meta, completed }) => {
      const key = meta.category;
      if (!groups[key]) groups[key] = { total: 0, completed: 0 };
      groups[key].total += 1;
      if (completed) groups[key].completed += 1;
    });
    return Object.entries(groups).map(([name, values]) => ({
      name,
      ...values,
      progress: values.total ? Math.round((values.completed / values.total) * 100) : 0,
    }));
  }, [habitsToday]);

  const analytics = useMemo(() => {
    const avg = chartData.length
      ? Math.round(chartData.reduce((a, x) => a + x.pct, 0) / chartData.length)
      : 0;

    const consistencyByHabit = habitos.map((h) => {
      const days = Object.keys(trackingMap);
      const done = days.filter((d) => trackingMap[d]?.[h.id]).length;
      const rate = days.length ? Math.round((done / days.length) * 100) : 0;
      return { h, rate };
    });

    const bestHabit = consistencyByHabit.sort((a, b) => b.rate - a.rate)[0] ?? null;
    const weakHabit = consistencyByHabit.sort((a, b) => a.rate - b.rate)[0] ?? null;

    return {
      promedio: avg,
      mejorSemana: resumen?.mejorSemana ?? "—",
      mejorDia: resumen?.mejorDia ?? "—",
      masConsistente: bestHabit?.h.nombre ?? "—",
      masFlojo: weakHabit?.h.nombre ?? "—",
      progresoGeneral: stats.cumplimientoHoy,
    };
  }, [chartData, habitos, trackingMap, resumen, stats.cumplimientoHoy]);

  const diasDelMes = new Date(anioVista, mesVista + 1, 0).getDate();
  const primerDia = new Date(anioVista, mesVista, 1).getDay();

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(80,40,20,0.4),transparent)] py-10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage: "url(https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200)",
          }}
        />
        <div className="relative space-y-4 px-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/10">
              <Flame className="h-6 w-6 text-orange-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-100">HABITOS</h1>
              <p className="mt-1 text-sm text-zinc-500">Habit tracker premium para consistencia diaria y progreso real.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-7">
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Habitos activos</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.activos}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Completados hoy</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.completadosHoy}</p>
            </div>
            <div className="rounded-2xl border border-orange-500/20 bg-orange-500/10 p-3">
              <p className="text-[10px] uppercase text-zinc-400">Cumplimiento hoy</p>
              <p className="text-xl font-semibold text-orange-200">{stats.cumplimientoHoy}%</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Racha actual</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.rachaActual}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Mejor racha</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.mejorRacha}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Consistencia semanal</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.consistenciaSemanal}%</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
              <p className="text-[10px] uppercase text-zinc-500">Consistencia mensual</p>
              <p className="text-xl font-semibold text-zinc-100">{stats.consistenciaMensual}%</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr,1fr]">
        <main className="space-y-6">
          <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Habitos del dia</h2>
              <div className="flex gap-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200"
                >
                  <option value="Todas">Todas las categorias</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <button
                  onClick={completarTodo}
                  className="rounded-2xl border border-white/6 bg-white/3 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5"
                >
                  Completar todo
                </button>
                <button
                  onClick={abrirCrear}
                  className="rounded-2xl border border-orange-500/20 bg-orange-500/10 px-3 py-2 text-sm text-orange-300 hover:bg-orange-500/20"
                >
                  <Plus className="mr-1 inline h-4 w-4" /> Nuevo
                </button>
              </div>
            </div>

            {loading ? (
              <p className="text-sm text-zinc-500">Cargando...</p>
            ) : habitsToday.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-5 text-sm text-zinc-500">
                No hay habitos cargados para hoy.
                <button
                  onClick={abrirCrear}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-zinc-300 hover:bg-white/5"
                >
                  <Plus className="h-4 w-4" /> Crear primer habito
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {habitsToday.map(({ habit, meta, completed }) => (
                  <article
                    key={habit.id}
                    className={`rounded-2xl border p-3 ${
                      completed
                        ? "border-emerald-500/20 bg-emerald-500/10"
                        : "border-white/6 bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggle(habit.id)}
                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          completed ? "bg-emerald-500 text-white" : "border border-white/30"
                        }`}
                      >
                        {completed && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-zinc-100">{habit.nombre}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                          <span className="rounded-full bg-white/5 px-2 py-0.5">{meta.category}</span>
                          <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {meta.targetTime}</span>
                          <span className={`rounded-full px-2 py-0.5 ${getDifficultyPill(meta.difficulty)}`}>{meta.difficulty}</span>
                          <span>Progreso: {completed ? 100 : 0}%</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => abrirEditar(habit)} className="rounded-full p-2 text-zinc-400 hover:bg-white/5" title="Editar">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => eliminar(habit.id)} className="rounded-full p-2 text-zinc-400 hover:bg-red-500/10 hover:text-red-300" title="Eliminar">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Organizacion por categorias</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {groupedCategories.length === 0 ? (
                <p className="col-span-full text-sm text-zinc-500">Sin categorias para mostrar.</p>
              ) : (
                groupedCategories.map((c) => (
                  <article key={c.name} className="rounded-2xl border border-white/6 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-zinc-200">{c.name}</p>
                      <span className="text-xs text-zinc-500">{c.completed}/{c.total}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-orange-400/80" style={{ width: `${c.progress}%` }} />
                    </div>
                    <p className="mt-2 text-xs text-zinc-500">Progreso: {c.progress}%</p>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Tarjetas de habito</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {habitsToday.map(({ habit, meta, completed }) => (
                <article key={habit.id} className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <p className="font-semibold text-zinc-100">{habit.nombre}</p>
                  <p className="mt-1 text-xs text-zinc-500">{meta.category} · {habit.frecuencia ?? "diario"}</p>
                  <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-zinc-400">
                    <span>Racha actual: {habit.streakActual ?? 0}</span>
                    <span>Mejor racha: {meta.bestStreak}</span>
                    <span>Cumplimiento: {meta.completionRate || completionTodayPct}%</span>
                    <span>Hora objetivo: {meta.targetTime}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${completed ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-500/20 text-zinc-300"}`}>
                      {completed ? "Completado hoy" : "Pendiente hoy"}
                    </span>
                    <div className="flex gap-1">
                      <button onClick={() => abrirEditar(habit)} className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5"><Pencil className="h-3.5 w-3.5" /></button>
                      <button onClick={() => toggle(habit.id)} className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5"><Check className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>

        <aside className="space-y-6">
          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Resumen / analitica</p>
            <div className="mt-4 space-y-2 text-sm text-zinc-300">
              <p className="inline-flex items-center gap-2"><Flame className="h-4 w-4 text-orange-300" /> Racha actual: {stats.rachaActual}</p>
              <p className="inline-flex items-center gap-2"><Trophy className="h-4 w-4 text-amber-300" /> Mejor semana: {analytics.mejorSemana}</p>
              <p className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-zinc-400" /> Mejor dia: {analytics.mejorDia}</p>
              <p className="inline-flex items-center gap-2"><BarChart3 className="h-4 w-4 text-zinc-400" /> Promedio de cumplimiento: {analytics.promedio}%</p>
              <p className="inline-flex items-center gap-2"><Target className="h-4 w-4 text-emerald-300" /> Mas consistente: {analytics.masConsistente}</p>
              <p className="inline-flex items-center gap-2"><Layers3 className="h-4 w-4 text-rose-300" /> Mas flojo: {analytics.masFlojo}</p>
              <p className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-orange-300" /> Progreso general: {analytics.progresoGeneral}%</p>
            </div>
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Grafico de avance</p>
              <div className="flex gap-1">
                <button onClick={() => setMesVista((m) => (m === 0 ? 11 : m - 1))} className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5">‹</button>
                <button onClick={() => setMesVista((m) => (m === 11 ? 0 : m + 1))} className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5">›</button>
              </div>
            </div>
            <p className="text-xs text-zinc-500">{MESES[mesVista]} {anioVista}</p>
            <div className="mt-3 h-28">
              <div className="flex h-full items-end gap-1">
                {chartData.map((p) => (
                  <div
                    key={p.fecha}
                    className="flex-1 rounded-t bg-orange-500/40 hover:bg-orange-500/60"
                    style={{ height: `${Math.max(4, p.pct)}%` }}
                    title={`${p.fecha}: ${p.pct}%`}
                  />
                ))}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs text-zinc-500">Heatmap mensual</p>
              <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[10px]">
                {DIAS_SEMANA.map((d) => (
                  <span key={d} className="text-zinc-600">{d}</span>
                ))}
                {Array.from({ length: primerDia + diasDelMes }, (_, i) => {
                  const dia = i - primerDia + 1;
                  const inMonth = dia >= 1 && dia <= diasDelMes;
                  const d = new Date(anioVista, mesVista, dia);
                  const key = d.toISOString().slice(0, 10);
                  const pct = inMonth ? porcentajes[key] ?? 0 : 0;
                  let bg = "bg-white/5";
                  if (pct >= 80) bg = "bg-emerald-500/60";
                  else if (pct >= 50) bg = "bg-orange-500/50";
                  else if (pct > 0) bg = "bg-rose-500/40";
                  return (
                    <div key={i} className={`h-6 rounded ${inMonth ? bg : "bg-transparent"}`} title={inMonth ? `${dia}: ${pct}%` : ""} />
                  );
                })}
              </div>
            </div>
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Tareas y proyectos vinculados</p>
            <div className="mt-3 space-y-2 text-sm">
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-zinc-300">
                <p className="inline-flex items-center gap-2"><Link2 className="h-4 w-4 text-orange-300" /> Estudiar → Tareas academicas</p>
                <p className="mt-1 text-xs text-zinc-500">Sincroniza habitos de estudio con tareas de la semana.</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-zinc-300">
                <p className="inline-flex items-center gap-2"><Link2 className="h-4 w-4 text-orange-300" /> Entrenar → Gimnasio</p>
                <p className="mt-1 text-xs text-zinc-500">Conecta la disciplina diaria con tus sesiones registradas.</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-zinc-300">
                <p className="inline-flex items-center gap-2"><Link2 className="h-4 w-4 text-orange-300" /> Jugar / Leer → Objetivos personales</p>
                <p className="mt-1 text-xs text-zinc-500">Da seguimiento real al avance de tus objetivos.</p>
              </div>
            </div>
            {onIrATareas && (
              <button
                onClick={onIrATareas}
                className="mt-3 flex w-full items-center gap-2 rounded-2xl border border-white/6 bg-white/3 px-4 py-3 text-sm text-zinc-300 hover:bg-white/5"
              >
                <ListTodo className="h-4 w-4" /> Ir a tareas
              </button>
            )}
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Templates rapidos</p>
            <div className="mt-3 space-y-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  onClick={() => void aplicarTemplate(tpl)}
                  className="flex w-full items-center justify-between rounded-2xl border border-white/6 bg-white/[0.03] px-3 py-2 text-left text-sm text-zinc-300 hover:bg-white/5"
                >
                  <span>{tpl.name}</span>
                  <span className="text-xs text-zinc-500">{tpl.category}</span>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">{editItem ? "Editar habito" : "Nuevo habito"}</h3>
              <button onClick={() => setModalOpen(false)} className="rounded-full p-2 text-zinc-500 hover:bg-white/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Nombre</label>
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-orange-400/30"
                  placeholder="Ej: Meditar 10 min"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Descripcion</label>
                <textarea
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  rows={2}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Opcional"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Frecuencia</label>
                  <select value={frecuencia} onChange={(e) => setFrecuencia(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none">
                    <option value="diario">Diario</option>
                    <option value="semanal">Semanal</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Categoria</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as HabitCategory)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Hora objetivo</label>
                  <input type="time" value={targetTime} onChange={(e) => setTargetTime(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Dificultad</label>
                  <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as HabitDifficulty)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none">
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>
              </div>
              <input
                value={linkedArea}
                onChange={(e) => setLinkedArea(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 outline-none"
                placeholder="Area vinculada (Tareas, Gimnasio, Videojuegos...)"
              />
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 outline-none"
                placeholder="Notas / tecnica"
              />
            </div>
            <div className="mt-6 flex gap-3">
              {editItem && (
                <button onClick={() => eliminar(editItem.id)} className="rounded-2xl border border-red-500/20 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10">
                  <Trash2 className="mr-1 inline h-4 w-4" /> Eliminar
                </button>
              )}
              <button onClick={guardar} className="flex-1 rounded-2xl border border-orange-500/20 bg-orange-500/10 py-2.5 text-sm font-medium text-orange-400 transition hover:bg-orange-500/20">
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
