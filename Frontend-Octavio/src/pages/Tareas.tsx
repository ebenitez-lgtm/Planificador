import { useEffect, useState } from "react";
import {
  ListTodo,
  Plus,
  Home,
  Pencil,
  Trash2,
  X,
  ChevronRight,
  User,
  Sparkles,
} from "lucide-react";
import { api, type Tarea } from "../api/client";

const TIPOS = [
  { value: "Producción", class: "bg-emerald-500/20 text-emerald-300" },
  { value: "Administrativo", class: "bg-blue-500/20 text-blue-300" },
  { value: "Revisión", class: "bg-amber-500/20 text-amber-300" },
  { value: "Reunión", class: "bg-violet-500/20 text-violet-300" },
];

const ESTADOS = [
  { value: "Por hacer", class: "bg-blue-500/20 text-blue-300", dot: "bg-blue-400" },
  { value: "En proceso", class: "bg-amber-500/20 text-amber-300", dot: "bg-amber-400" },
  { value: "Realizado", class: "bg-emerald-500/20 text-emerald-300", dot: "bg-emerald-400" },
];

const PRIORIDADES = [
  { value: "Alta", class: "bg-red-500/20 text-red-300" },
  { value: "Media", class: "bg-amber-500/20 text-amber-300" },
  { value: "Baja", class: "bg-yellow-500/20 text-yellow-300" },
];

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

type FiltroTareas = "todas" | "atrasadas" | "estado" | "calendario" | "completas";

function formatearFechaLimite(fecha: string | null | undefined) {
  if (!fecha) return "Sin fecha";
  const d = new Date(fecha);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

function diasFaltantes(fecha: string | null | undefined) {
  if (!fecha) return { text: "Sin fecha", dot: "" };
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const limite = new Date(fecha);
  limite.setHours(0, 0, 0, 0);
  const diff = Math.ceil((limite.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { text: "Atrasada", dot: "bg-red-400" };
  if (diff === 0) return { text: "Vence hoy", dot: "bg-amber-400" };
  return { text: `Faltan ${diff} días`, dot: "bg-emerald-400" };
}

export default function Tareas({
  onInicio,
}: {
  onInicio?: () => void;
}) {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Tarea | null>(null);
  const [filtro, setFiltro] = useState<FiltroTareas>("todas");

  const [title, setTitle] = useState("");
  const [tipo, setTipo] = useState("Producción");
  const [estado, setEstado] = useState("Por hacer");
  const [prioridad, setPrioridad] = useState("Media");
  const [fechaLimite, setFechaLimite] = useState("");
  const [plataforma, setPlataforma] = useState("");
  const [cliente, setCliente] = useState("");
  const [campania, setCampania] = useState("");
  const [materia, setMateria] = useState("");

  useEffect(() => {
    api.tareas
      .list()
      .then(setTareas)
      .catch(() => setTareas([]))
      .finally(() => setLoading(false));
  }, []);

  const tareasFiltradas = (() => {
    let list = tareas;
    if (filtro === "completas") list = list.filter((t) => t.completed);
    if (filtro === "atrasadas") {
      list = list.filter((t) => {
        if (!t.fechaLimite) return false;
        return new Date(t.fechaLimite) < new Date() && !t.completed;
      });
    }
    return list;
  })();

  const abrirCrear = () => {
    setEditItem(null);
    setTitle("");
    setTipo("Producción");
    setEstado("Por hacer");
    setPrioridad("Media");
    setFechaLimite("");
    setPlataforma("");
    setCliente("");
    setCampania("");
    setMateria("");
    setModalOpen(true);
  };

  const abrirEditar = (t: Tarea) => {
    setEditItem(t);
    setTitle(t.title ?? "");
    setTipo(t.tipo ?? "Producción");
    setEstado(t.estado ?? "Por hacer");
    setPrioridad(t.prioridad ?? "Media");
    setFechaLimite(t.fechaLimite ?? "");
    setPlataforma(t.plataforma ?? "");
    setCliente(t.cliente ?? "");
    setCampania(t.campania ?? "");
    setMateria(t.materia ?? "");
    setModalOpen(true);
  };

  const guardar = async () => {
    if (!title.trim()) return;
    try {
      const payload = {
        title: title.trim(),
        tipo,
        estado,
        prioridad,
        fechaLimite: fechaLimite || undefined,
        plataforma: plataforma || undefined,
        cliente: cliente || undefined,
        campania: campania || undefined,
        materia: materia.trim() || undefined,
        completed: estado === "Realizado",
      };
      if (editItem) {
        const updated = await api.tareas.update(editItem.id, payload);
        setTareas(tareas.map((t) => (t.id === editItem.id ? updated : t)));
      } else {
        const nuevo = await api.tareas.create(payload);
        setTareas([nuevo, ...tareas]);
      }
      setModalOpen(false);
    } catch {
      // ignore
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm("¿Eliminar esta tarea?")) return;
    try {
      await api.tareas.delete(id);
      setTareas(tareas.filter((t) => t.id !== id));
      setModalOpen(false);
    } catch {
      // ignore
    }
  };

  const styleTipo = (v: string | null | undefined) =>
    TIPOS.find((t) => t.value === v)?.class ?? "bg-zinc-500/20 text-zinc-400";
  const styleEstado = (v: string | null | undefined) =>
    ESTADOS.find((e) => e.value === v) ?? { class: "bg-zinc-500/20 text-zinc-400", dot: "bg-zinc-400" };
  const stylePrioridad = (v: string | null | undefined) =>
    PRIORIDADES.find((p) => p.value === v)?.class ?? "bg-zinc-500/20 text-zinc-400";

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(40,30,30,0.5),transparent)] py-10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200)",
          }}
        />
        <div className="relative flex flex-col gap-4 px-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-500/30 bg-pink-500/10">
              <ListTodo className="h-6 w-6 text-pink-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-100">
                TAREAS
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Lista de tareas con tipo, estado y prioridad
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {onInicio && (
              <button
                onClick={onInicio}
                className="inline-flex items-center gap-2 rounded-full border border-white/6 bg-white/3 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/5"
              >
                <Home className="h-4 w-4" />
                Inicio
              </button>
            )}
            <button
              onClick={abrirCrear}
              className="inline-flex items-center gap-2 rounded-full border border-pink-400/20 bg-pink-500/8 px-4 py-2 text-sm font-medium text-pink-200 transition hover:bg-pink-500/12"
            >
              <Plus className="h-4 w-4" />
              Nueva Tarea
            </button>
          </div>
        </div>
      </header>

      <section>
        <p className="mb-4 text-sm text-zinc-500">Lista de Tareas</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {(["todas", "atrasadas", "estado", "calendario", "completas"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                filtro === f
                  ? "border-pink-400/20 bg-pink-500/8 text-pink-200"
                  : "border-white/6 bg-white/3 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
              }`}
            >
              {f === "todas" ? "Todas" : f === "atrasadas" ? "Atrasadas" : f === "completas" ? "Completas" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-3xl border border-white/6 bg-black/20">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-white/6">
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Tareas</th>
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Tipo</th>
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Estado</th>
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Prioridad</th>
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Fecha límite</th>
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Días faltantes</th>
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Plataforma</th>
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Cliente</th>
                <th className="px-4 py-4 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">Campaña</th>
                <th className="w-20 px-4 py-4" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-sm text-zinc-500">
                    Cargando...
                  </td>
                </tr>
              ) : tareasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-sm text-zinc-500">
                    No hay tareas. Creá una para empezar.
                  </td>
                </tr>
              ) : (
                tareasFiltradas.map((t) => {
                  const est = styleEstado(t.estado);
                  const dias = diasFaltantes(t.fechaLimite);
                  return (
                    <tr
                      key={t.id}
                      className="border-b border-white/5 transition hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <button
                          onClick={() => abrirEditar(t)}
                          className="flex items-center gap-2 text-left"
                        >
                          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500" />
                          <span className="line-clamp-1 text-zinc-100">
                            {t.title || "Sin título"}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs ${styleTipo(t.tipo)}`}>
                          {t.tipo || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${est.class}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${est.dot}`} />
                          {t.estado || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs ${stylePrioridad(t.prioridad)}`}>
                          {t.prioridad || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-400">
                        {formatearFechaLimite(t.fechaLimite)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-sm ${dias.dot ? `text-zinc-300` : "text-zinc-500"}`}>
                          {dias.dot && <span className={`h-1.5 w-1.5 rounded-full ${dias.dot}`} />}
                          {dias.text}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-400">
                        {t.plataforma || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2 text-sm text-zinc-400">
                          <User className="h-3.5 w-3.5" />
                          {t.cliente || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2 text-sm text-zinc-400">
                          <Sparkles className="h-3.5 w-3.5" />
                          {t.campania ? `${t.campania.slice(0, 25)}${(t.campania?.length ?? 0) > 25 ? "…" : ""}` : "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => abrirEditar(t)}
                            className="rounded-full p-2 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => eliminar(t.id)}
                            className="rounded-full p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editItem ? "Editar tarea" : "Nueva tarea"}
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
                  placeholder="Ej: Reunión de seguimiento..."
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Tipo</label>
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  >
                    {TIPOS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Estado</label>
                  <select
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  >
                    {ESTADOS.map((e) => (
                      <option key={e.value} value={e.value}>
                        {e.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Prioridad</label>
                  <select
                    value={prioridad}
                    onChange={(e) => setPrioridad(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  >
                    {PRIORIDADES.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Fecha límite</label>
                <input
                  type="date"
                  value={fechaLimite}
                  onChange={(e) => setFechaLimite(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Plataforma</label>
                  <input
                    value={plataforma}
                    onChange={(e) => setPlataforma(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                    placeholder="TikTok, LinkedIn..."
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Cliente</label>
                  <input
                    value={cliente}
                    onChange={(e) => setCliente(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                    placeholder="Ej: Marcos López"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Campaña</label>
                <input
                  value={campania}
                  onChange={(e) => setCampania(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Ej: Campaña: captación de..."
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Materia (estudio)</label>
                <input
                  value={materia}
                  onChange={(e) => setMateria(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Ej: Marketing (para vincular con Estudio)"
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
