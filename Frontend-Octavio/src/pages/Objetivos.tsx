import { useEffect, useMemo, useState } from "react";
import { Target, Plus, Pencil, Trash2, X } from "lucide-react";
import { api, type Objetivo } from "../api/client";

const AREAS = [
  { id: "Salud", color: "bg-emerald-500", gradient: "from-emerald-600/40 to-emerald-900/20" },
  { id: "Personal", color: "bg-violet-500", gradient: "from-violet-600/40 to-violet-900/20" },
  { id: "Profesional", color: "bg-blue-500", gradient: "from-blue-600/40 to-blue-900/20" },
  { id: "Estudio", color: "bg-amber-500", gradient: "from-amber-600/40 to-amber-900/20" },
  { id: "Finanzas", color: "bg-teal-500", gradient: "from-teal-600/40 to-teal-900/20" },
  { id: "Ocio", color: "bg-pink-500", gradient: "from-pink-600/40 to-pink-900/20" },
  { id: "Relaciones", color: "bg-rose-500", gradient: "from-rose-600/40 to-rose-900/20" },
  { id: "Viajes", color: "bg-cyan-500", gradient: "from-cyan-600/40 to-cyan-900/20" },
];

type FiltroEstado = "incompletas" | "completas" | "todas";

function getTimeframeLabel(targetDate: string | null | undefined) {
  if (!targetDate) return "Sin fecha";
  const d = new Date(targetDate);
  const month = d.getMonth() + 1;
  const year = d.getFullYear();
  if (month <= 3) return `Q1 ${year}`;
  if (month <= 6) return `Q2 ${year}`;
  if (month <= 9) return `Q3 ${year}`;
  return `Q4 ${year}`;
}

export default function Objetivos() {
  const [objetivos, setObjetivos] = useState<Objetivo[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Objetivo | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("todas");
  const [areaSeleccionada, setAreaSeleccionada] = useState<string | null>(null);
  const [vistaCronograma, setVistaCronograma] = useState<"mes" | "trimestre" | "semestre" | "año">("trimestre");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("Salud");
  const [progress, setProgress] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [targetDate, setTargetDate] = useState("");

  useEffect(() => {
    api.objetivos
      .list()
      .then(setObjetivos)
      .catch(() => setObjetivos([]))
      .finally(() => setLoading(false));
  }, []);

  const objetivosFiltrados = useMemo(() => {
    let list = objetivos;
    if (filtroEstado === "completas") {
      list = list.filter((o) => (o.progress ?? 0) >= 100);
    } else if (filtroEstado === "incompletas") {
      list = list.filter((o) => (o.progress ?? 0) < 100);
    }
    if (areaSeleccionada) {
      list = list.filter((o) => (o.area ?? "") === areaSeleccionada);
    }
    return list;
  }, [objetivos, filtroEstado, areaSeleccionada]);

  const areasConStats = useMemo(() => {
    return AREAS.map((a) => {
      const goalsInArea = objetivos.filter((o) => (o.area ?? "") === a.id);
      const total = goalsInArea.length;
      const avgProgress =
        total > 0
          ? Math.round(
              goalsInArea.reduce((s, g) => s + (g.progress ?? 0), 0) / total
            )
          : 0;
      return { ...a, total, avgProgress };
    });
  }, [objetivos]);

  const objetivosConFechas = useMemo(
    () => objetivos.filter((o) => o.startDate || o.targetDate),
    [objetivos]
  );

  const hoy = new Date();
  const diasEnAnio = 365;
  const diaDelAnio = Math.floor(
    (hoy.getTime() - new Date(hoy.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  const posicionHoy = (diaDelAnio / diasEnAnio) * 100;

  const abrirCrear = () => {
    setEditItem(null);
    setTitle("");
    setDescription("");
    setArea("Salud");
    setProgress(0);
    setStartDate("");
    setTargetDate("");
    setModalOpen(true);
  };

  const abrirEditar = (o: Objetivo) => {
    setEditItem(o);
    setTitle(o.title ?? "");
    setDescription(o.description ?? "");
    setArea(o.area ?? "Salud");
    setProgress(o.progress ?? 0);
    setStartDate(o.startDate ?? "");
    setTargetDate(o.targetDate ?? "");
    setModalOpen(true);
  };

  const guardar = async () => {
    if (!title.trim()) return;
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        area: area || undefined,
        progress,
        startDate: startDate || undefined,
        targetDate: targetDate || undefined,
        status: progress >= 100 ? "COMPLETADO" : progress > 0 ? "EN_PROGRESO" : "PENDIENTE",
      };
      if (editItem) {
        const updated = await api.objetivos.update(editItem.id, payload);
        setObjetivos(objetivos.map((o) => (o.id === editItem.id ? updated : o)));
      } else {
        const nuevo = await api.objetivos.create(payload);
        setObjetivos([nuevo, ...objetivos]);
      }
      setModalOpen(false);
    } catch {
      // ignore
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm("¿Eliminar este objetivo?")) return;
    try {
      await api.objetivos.delete(id);
      setObjetivos(objetivos.filter((o) => o.id !== id));
      setModalOpen(false);
    } catch {
      // ignore
    }
  };

  const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(40,25,45,0.5),transparent)] py-10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200)",
          }}
        />
        <div className="relative flex flex-col gap-4 px-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10">
              <Target className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-100">
                OBJETIVOS
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Metas por área con seguimiento y cronograma
              </p>
            </div>
          </div>
          <div className="rounded-4xl border border-white/8 bg-white/3 p-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
            Acciones rápidas
          </p>
          <button
            onClick={abrirCrear}
            className="mt-2 flex items-center gap-2 rounded-full border border-pink-400/20 bg-pink-500/8 px-4 py-2 text-sm font-medium text-pink-200 transition hover:bg-pink-500/12"
          >
            <Plus className="h-4 w-4" />
            Agregar objetivo
          </button>
        </div>
        </div>
      </header>

      {/* Áreas - tarjetas con imagen */}
      <section>
        <p className="mb-4 text-[11px] uppercase tracking-[0.28em] text-zinc-600">
          Áreas
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
          {areasConStats.map((a) => (
            <button
              key={a.id}
              onClick={() => setAreaSeleccionada(areaSeleccionada === a.id ? null : a.id)}
              className={`group relative overflow-hidden rounded-3xl border text-left transition ${
                areaSeleccionada === a.id
                  ? "border-pink-400/40 ring-1 ring-pink-400/20"
                  : "border-white/6 hover:border-white/12"
              }`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${a.gradient} opacity-80`}
              />
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.4)_0%,rgba(0,0,0,0.7)_70%,rgba(0,0,0,0.95)_100%)]" />
              <div className="relative p-4">
                <div className="h-24 rounded-2xl bg-white/5" />
                <h3 className="mt-4 font-semibold text-zinc-100">{a.id}</h3>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-white/90 transition-all"
                    style={{ width: `${a.avgProgress}%` }}
                  />
                </div>
                <p className="mt-2 flex items-center gap-2 text-sm text-zinc-400">
                  <Target className="h-3.5 w-3.5" />
                  {a.total} objetivo{a.total !== 1 ? "s" : ""}
                </p>
              </div>
            </button>
          ))}
          <button
            onClick={abrirCrear}
            className="flex min-h-[180px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/[0.02] transition hover:bg-white/[0.04]"
          >
            <Plus className="h-8 w-8 text-zinc-500" />
            <span className="mt-2 text-sm text-zinc-500">Agregar atajo</span>
          </button>
        </div>
      </section>

      {/* Objetivos específicos - lista horizontal tipo cards */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-zinc-100">
            Objetivos
            {areaSeleccionada && ` · ${areaSeleccionada}`}
          </h2>
          <div className="flex gap-2">
            {(["incompletas", "completas", "todas"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFiltroEstado(f)}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  filtroEstado === f
                    ? "border-pink-400/20 bg-pink-500/8 text-pink-200"
                    : "border-white/6 bg-white/3 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
                }`}
              >
                {f === "incompletas" ? "Sin completar" : f === "completas" ? "Completas" : "Todas"}
              </button>
            ))}
          </div>
        </div>

        <div className="-mx-2 flex gap-4 overflow-x-auto pb-2">
          {loading ? (
            <p className="px-4 py-8 text-sm text-zinc-500">Cargando...</p>
          ) : objetivosFiltrados.length === 0 ? (
            <p className="flex flex-1 items-center justify-center rounded-3xl border border-white/6 bg-white/3 px-8 py-12 text-sm text-zinc-500">
              No hay objetivos. Agregá uno para empezar.
            </p>
          ) : (
            objetivosFiltrados.map((o) => {
              const areaInfo = AREAS.find((a) => a.id === (o.area ?? ""));
              const completado = (o.progress ?? 0) >= 100;
              return (
                <button
                  key={o.id}
                  onClick={() => abrirEditar(o)}
                  className="group flex min-w-[280px] shrink-0 flex-col rounded-3xl border border-white/6 bg-white/[0.03] p-4 text-left transition hover:border-white/10 hover:bg-white/[0.06]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`mt-1 h-3 w-3 shrink-0 rounded-full ${
                        completado ? "bg-emerald-400" : "bg-zinc-500"
                      }`}
                    />
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400">
                      {o.area ?? "—"}
                    </span>
                  </div>
                  <h3 className="mt-3 line-clamp-2 font-medium text-zinc-100">
                    {o.title || "Sin título"}
                  </h3>
                  <p className="mt-2 text-xs text-zinc-500">
                    {getTimeframeLabel(o.targetDate)} · {o.progress ?? 0}%
                  </p>
                    <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all ${areaInfo?.color ?? "bg-pink-400"} opacity-80`}
                        style={{ width: `${Math.min(o.progress ?? 0, 100)}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Cronograma / Gantt */}
      <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-zinc-100">Cronograma</h2>
          <div className="flex gap-2">
            {(["mes", "trimestre", "semestre", "año"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setVistaCronograma(v)}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  vistaCronograma === v
                    ? "border-pink-400/20 bg-pink-500/8 text-pink-200"
                    : "border-white/6 bg-white/3 text-zinc-500 hover:bg-white/5"
                }`}
              >
                {v === "mes" ? "Mes" : v === "trimestre" ? "Trimestre" : v === "semestre" ? "Semestre" : "Año"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-0 overflow-x-auto">
          {/* Sidebar con categorías */}
          <div className="w-44 shrink-0 border-r border-white/6 pr-4">
            {objetivosConFechas.slice(0, 12).map((o) => {
              const areaInfo = AREAS.find((a) => a.id === (o.area ?? ""));
              return (
                <div
                  key={o.id}
                  className="flex items-center gap-2 py-2.5"
                >
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-sm ${areaInfo?.color ?? "bg-zinc-500"}`}
                  />
                  <span className="truncate text-sm text-zinc-400">
                    {o.area && `${o.area}: `}
                    {(o.title ?? "").slice(0, 18)}…
                  </span>
                </div>
              );
            })}
            {objetivosConFechas.length === 0 && (
              <p className="py-4 text-sm text-zinc-500">Sin datos</p>
            )}
          </div>

          {/* Timeline */}
          <div className="relative min-w-[600px] flex-1">
            <div className="mb-3 grid grid-cols-12 gap-1 text-center text-xs text-zinc-500">
              {meses.map((m) => (
                <div key={m}>{m}</div>
              ))}
            </div>
            <div className="relative space-y-2">
              {/* Línea roja "hoy" */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-10 w-0.5 bg-red-500/80"
                style={{ left: `${posicionHoy}%` }}
              >
                <div className="absolute -left-1.5 -top-1 h-3 w-3 rounded-full bg-red-500" />
              </div>

              {objetivosConFechas.slice(0, 12).map((o) => {
                const areaInfo = AREAS.find((a) => a.id === (o.area ?? ""));
                const start = o.startDate ? new Date(o.startDate) : new Date(hoy.getFullYear(), 0, 1);
                const end = o.targetDate ? new Date(o.targetDate) : new Date(hoy.getFullYear(), 11, 31);
                const startPct = (start.getTime() - new Date(hoy.getFullYear(), 0, 1).getTime()) / (365 * 24 * 60 * 60 * 1000) * 100;
                const endPct = (end.getTime() - new Date(hoy.getFullYear(), 0, 1).getTime()) / (365 * 24 * 60 * 60 * 1000) * 100;
                const width = Math.max(5, Math.min(endPct - startPct, 95));
                const left = Math.max(0, Math.min(startPct, 95));
                return (
                  <div
                    key={o.id}
                    className="relative flex h-9 items-center"
                    onClick={() => abrirEditar(o)}
                  >
                    <div
                      className="absolute inset-y-1 flex cursor-pointer items-center overflow-hidden rounded-lg border border-white/10 transition hover:border-white/20"
                      style={{
                        left: `${left}%`,
                        width: `${width}%`,
                      }}
                    >
                      <div
                        className={`h-full w-full rounded-lg ${areaInfo?.color ?? "bg-zinc-500"} opacity-30`}
                      />
                      <div
                        className={`absolute inset-y-0 left-0 rounded-lg ${areaInfo?.color ?? "bg-zinc-500"} opacity-70`}
                        style={{ width: `${Math.min(o.progress ?? 0, 100)}%` }}
                      />
                      <span className="absolute inset-0 flex items-center px-3 text-xs font-medium text-white drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]">
                        {(o.title ?? "").slice(0, 22)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            {objetivosConFechas.length === 0 && (
              <p className="py-12 text-center text-sm text-zinc-500">
                Agregá fechas de inicio y fin a tus objetivos para ver el cronograma.
              </p>
            )}
          </div>
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editItem ? "Editar objetivo" : "Nuevo objetivo"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Título</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-pink-400/30"
                  placeholder="Ej: Hacer ejercicio 3 veces por semana"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Área</label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-pink-400/30"
                >
                  {AREAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">
                  Progreso ({progress}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={progress}
                  onChange={(e) => setProgress(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Inicio</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-pink-400/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Meta</label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-pink-400/30"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Descripción</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-pink-400/30"
                  placeholder="Opcional"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={guardar}
                className="flex-1 rounded-full border border-pink-400/20 bg-pink-500/10 py-2.5 text-sm font-medium text-pink-200 transition hover:bg-pink-500/15"
              >
                Guardar
              </button>
              {editItem && (
                <button
                  onClick={() => eliminar(editItem.id)}
                  className="rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2.5 text-sm text-red-200"
                >
                  Eliminar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
