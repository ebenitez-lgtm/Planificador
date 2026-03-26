import { useEffect, useState, useMemo } from "react";
import {
  UtensilsCrossed,
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  Home,
  Star,
  ShoppingCart,
  List,
} from "lucide-react";
import { api, type PlanComida } from "../api/client";

const TIPOS = [
  { value: "desayuno", label: "Desayuno" },
  { value: "almuerzo", label: "Almuerzo" },
  { value: "merienda", label: "Merienda" },
  { value: "cena", label: "Cena" },
  { value: "colacion", label: "Colación" },
];

const DIAS_SEMANA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const IMAGEN_DEFECTO = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop";

function getInicioSemana(d: Date) {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const lunes = new Date(d);
  lunes.setDate(d.getDate() + diff);
  return lunes;
}

function fechaToDiaSemana(fecha: string) {
  if (!fecha) return "";
  const d = new Date(`${fecha}T12:00:00`);
  const day = d.getDay();
  return day === 0 ? DIAS_SEMANA[6] : DIAS_SEMANA[day - 1];
}

function labelTipo(tipo: string) {
  return TIPOS.find((t) => t.value === tipo)?.label ?? tipo;
}

export default function PlanesComida({
  onInicio,
}: {
  onInicio?: () => void;
}) {
  const [items, setItems] = useState<PlanComida[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<PlanComida | null>(null);
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [listaComprasAbierta, setListaComprasAbierta] = useState(false);
  const [semanaOffset, setSemanaOffset] = useState(0);

  const [fecha, setFecha] = useState("");
  const [tipo, setTipo] = useState("almuerzo");
  const [descripcion, setDescripcion] = useState("");
  const [calorias, setCalorias] = useState("");
  const [notas, setNotas] = useState("");
  const [imagenUrl, setImagenUrl] = useState("");
  const [puntuacion, setPuntuacion] = useState(4);

  const cargarDatos = () => {
    api.planesComida
      .list()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const itemsFiltrados = useMemo(() => {
    if (filtroTipo === "todos") return items;
    return items.filter((i) => i.tipo === filtroTipo);
  }, [items, filtroTipo]);

  const getSemanaDates = () => {
    const hoy = new Date();
    const lunes = getInicioSemana(hoy);
    lunes.setDate(lunes.getDate() + semanaOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(lunes);
      d.setDate(lunes.getDate() + i);
      return d;
    });
  };

  const semanaDates = getSemanaDates();

  const comidasPorDiaYTipo = useMemo(() => {
    const map: Record<string, Record<string, PlanComida[]>> = {};
    const fechas = getSemanaDates();
    fechas.forEach((d) => {
      const key = d.toISOString().slice(0, 10);
      map[key] = { desayuno: [], almuerzo: [], merienda: [], cena: [], colacion: [] };
    });
    items.forEach((item) => {
      const key = item.fecha;
      if (map[key]) {
        const t = item.tipo === "colacion" ? "colacion" : item.tipo;
        if (map[key][t]) map[key][t].push(item);
      }
    });
    return map;
  }, [items, semanaOffset]);

  const abrirCrear = (fechaPredefinida?: string) => {
    setEditItem(null);
    setFecha(fechaPredefinida ?? new Date().toISOString().slice(0, 10));
    setTipo("almuerzo");
    setDescripcion("");
    setCalorias("");
    setNotas("");
    setImagenUrl("");
    setPuntuacion(4);
    setModalOpen(true);
  };

  const abrirEditar = (p: PlanComida) => {
    setEditItem(p);
    setFecha(p.fecha);
    setTipo(p.tipo);
    setDescripcion(p.descripcion);
    setCalorias(p.calorias?.toString() ?? "");
    setNotas(p.notas ?? "");
    setImagenUrl(p.imagenUrl ?? "");
    setPuntuacion(p.puntuacion ?? 4);
    setModalOpen(true);
  };

  const guardar = async () => {
    if (!fecha || !descripcion.trim()) return;
    try {
      const cal = calorias ? parseInt(calorias, 10) : undefined;
      const payload = {
        fecha,
        tipo,
        descripcion: descripcion.trim(),
        calorias: cal,
        notas: notas.trim() || undefined,
        imagenUrl: imagenUrl.trim() || undefined,
        puntuacion,
      };
      if (editItem) {
        const updated = await api.planesComida.update(editItem.id, payload);
        setItems(items.map((i) => (i.id === editItem.id ? updated : i)));
      } else {
        const nuevo = await api.planesComida.create(payload);
        setItems([nuevo, ...items]);
      }
      setModalOpen(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm("¿Eliminar esta receta?")) return;
    try {
      await api.planesComida.delete(id);
      setItems(items.filter((i) => i.id !== id));
      setModalOpen(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const tagsFromNotas = (n: string | null | undefined) =>
    (n ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

  const rangoSemana =
    semanaDates.length > 0
      ? `${semanaDates[0].getDate()}/${semanaDates[0].getMonth() + 1} - ${semanaDates[6].getDate()}/${semanaDates[6].getMonth() + 1}`
      : "";

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(60,35,20,0.5),transparent)] py-10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200)",
          }}
        />
        <div className="relative flex flex-col gap-4 px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10">
              <UtensilsCrossed className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-100">
                COMIDAS Y COMPRAS
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Planificá tu menú semanal y lista de compras
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {onInicio && (
              <button
                onClick={onInicio}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/6 bg-white/3 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/5"
              >
                <Home className="h-4 w-4" />
                Inicio
              </button>
            )}
            <button className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-400 transition hover:bg-amber-500/20">
              <Plus className="h-4 w-4" />
              Producto
            </button>
            <button className="inline-flex items-center gap-2 rounded-2xl border border-white/6 bg-white/3 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/5">
              <List className="h-4 w-4" />
              Nueva Lista
            </button>
            <button
              onClick={abrirCrear}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-500/20 px-4 py-2 text-sm font-medium text-amber-400 transition hover:bg-amber-500/30"
            >
              <Plus className="h-4 w-4" />
              Nueva Receta
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr,280px]">
        <main className="space-y-6">
          <section>
            <button
              onClick={() => setListaComprasAbierta(!listaComprasAbierta)}
              className="flex w-full items-center justify-between rounded-2xl border border-white/6 bg-black/20 px-4 py-3 text-left"
            >
              <span className="flex items-center gap-2 text-sm font-medium text-zinc-300">
                <ShoppingCart className="h-4 w-4" />
                Lista de Compras
              </span>
              <ChevronLeft
                className={`h-4 w-4 transition ${listaComprasAbierta ? "-rotate-90" : ""}`}
              />
            </button>
            {listaComprasAbierta && (
              <div className="mt-2 rounded-2xl border border-white/6 bg-black/20 p-4">
                <p className="text-sm text-zinc-500">Agregá productos desde las recetas.</p>
              </div>
            )}
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {["todos", "desayuno", "almuerzo", "merienda", "cena"].map((t) => (
                <button
                  key={t}
                  onClick={() => setFiltroTipo(t)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    filtroTipo === t
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                      : "border-white/6 text-zinc-500 hover:bg-white/5"
                  }`}
                >
                  {t === "todos" ? "Todos" : labelTipo(t)}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {loading ? (
                <p className="col-span-full text-sm text-zinc-500">Cargando...</p>
              ) : (
                itemsFiltrados.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => abrirEditar(item)}
                    className="group cursor-pointer overflow-hidden rounded-2xl border border-white/6 bg-black/20 transition hover:border-amber-500/20"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={item.imagenUrl || IMAGEN_DEFECTO}
                        alt=""
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-zinc-100 line-clamp-1">
                        {item.descripcion}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${
                            item.tipo === "desayuno"
                              ? "bg-orange-500/20 text-orange-400"
                              : item.tipo === "almuerzo"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : item.tipo === "merienda"
                                  ? "bg-amber-500/20 text-amber-400"
                                  : item.tipo === "cena"
                                    ? "bg-blue-500/20 text-blue-400"
                                    : "bg-zinc-500/20 text-zinc-400"
                          }`}
                        >
                          {labelTipo(item.tipo)}
                        </span>
                        {tagsFromNotas(item.notas).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-zinc-600/30 px-2 py-0.5 text-xs text-zinc-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
                        <span>{fechaToDiaSemana(item.fecha) || "Sin asignar"}</span>
                        <span className="flex items-center gap-0.5">
                          {(item.puntuacion ?? 4) >= 1 && (
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          )}
                          {(item.puntuacion ?? 4) >= 2 && (
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          )}
                          {(item.puntuacion ?? 4) >= 3 && (
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          )}
                          {(item.puntuacion ?? 4) >= 4 && (
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          )}
                          {(item.puntuacion ?? 4) >= 5 && (
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          )}
                          {item.calorias && ` · ${item.calorias} kcal`}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
              <button
                onClick={abrirCrear}
                className="flex min-h-[180px] items-center justify-center rounded-2xl border border-dashed border-white/10 text-zinc-500 transition hover:border-amber-500/20 hover:bg-amber-500/5 hover:text-amber-400"
              >
                <span className="flex flex-col items-center gap-2">
                  <Plus className="h-8 w-8" />
                  Nueva página
                </span>
              </button>
            </div>
          </section>
        </main>

        <aside className="space-y-4">
          <div className="rounded-4xl border border-white/6 bg-black/20 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium uppercase tracking-wider text-zinc-500">
                Planner Semanal
              </h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSemanaOffset((s) => s - 1)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[100px] text-center text-xs text-zinc-400">
                  {rangoSemana}
                </span>
                <button
                  onClick={() => setSemanaOffset((s) => s + 1)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5"
                >
                  <ChevronLeft className="h-4 w-4 rotate-180" />
                </button>
              </div>
            </div>
            <div className="space-y-2 overflow-x-auto">
              {semanaDates.map((d) => {
                const key = d.toISOString().slice(0, 10);
                const slots = comidasPorDiaYTipo[key] ?? {};
                return (
                  <div
                    key={key}
                    className="rounded-2xl border border-white/6 bg-white/3 p-3"
                  >
                    <p className="mb-2 text-xs font-medium text-zinc-400">
                      {DIAS_SEMANA[d.getDay() === 0 ? 6 : d.getDay() - 1]}
                    </p>
                    <div className="space-y-1.5">
                      {(["desayuno", "almuerzo", "merienda", "cena"] as const).map(
                        (t) =>
                          slots[t]?.length ? (
                            <div
                              key={t}
                              className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-xs ${
                                t === "desayuno"
                                  ? "bg-orange-500/10 text-orange-300"
                                  : t === "almuerzo"
                                    ? "bg-emerald-500/10 text-emerald-300"
                                    : t === "merienda"
                                      ? "bg-amber-500/10 text-amber-300"
                                      : "bg-blue-500/10 text-blue-300"
                              }`}
                            >
                              <span className="truncate">
                                {slots[t][0]?.descripcion}
                              </span>
                              {slots[t][0]?.calorias && (
                                <span className="shrink-0">{slots[t][0].calorias}</span>
                              )}
                            </div>
                          ) : (
                            <div
                              key={t}
                              className="rounded-lg border border-dashed border-white/10 px-2 py-1.5 text-xs text-zinc-600"
                            >
                              {labelTipo(t)}
                            </div>
                          )
                      )}
                    </div>
                    <button
                      onClick={() => abrirCrear(key)}
                      className="mt-2 w-full rounded-lg border border-dashed border-white/10 py-1 text-[10px] text-zinc-600 hover:border-amber-500/20 hover:text-amber-400"
                    >
                      + Nueva página
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editItem ? "Editar receta" : "Nueva receta"}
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
                <label className="mb-1 block text-sm text-zinc-400">
                  Nombre del plato
                </label>
                <input
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-amber-400/30"
                  placeholder="Ej: Sopa de verduras casera"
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
                  <label className="mb-1 block text-sm text-zinc-400">Tipo</label>
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  >
                    {TIPOS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">
                  Etiquetas (separadas por coma)
                </label>
                <input
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Saludable, Horno, Proteico"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Calorías</label>
                  <input
                    type="number"
                    value={calorias}
                    onChange={(e) => setCalorias(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                    placeholder="450"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Puntuación (1-5)</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setPuntuacion(n)}
                        className="rounded p-1"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            n <= puntuacion ? "fill-amber-400 text-amber-400" : "text-zinc-600"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">
                  URL de imagen (opcional)
                </label>
                <input
                  value={imagenUrl}
                  onChange={(e) => setImagenUrl(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              {editItem && (
                <button
                  onClick={() => eliminar(editItem.id)}
                  className="rounded-2xl border border-red-500/20 py-2.5 text-sm text-red-400"
                >
                  Eliminar
                </button>
              )}
              <button
                onClick={guardar}
                className="flex-1 rounded-2xl bg-amber-500/20 py-2.5 text-sm font-medium text-amber-400 transition hover:bg-amber-500/30"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
