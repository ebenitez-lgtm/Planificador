import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  MapPin,
  Eye,
  ArrowLeft,
  Plane,
  Hotel,
  Wallet,
  Gift,
  House,
  CalendarRange,
  Clock3,
  MapPinned,
  ListChecks,
  Settings2,
  ClipboardList,
  CheckSquare2,
  Clock,
  Calendar,
} from "lucide-react";
import { api, type Trip, type TripSummary } from "../api/client";

const ESTADOS = [
  { value: "Preparando", label: "Preparando", icon: Settings2 },
  { value: "Planeado", label: "Planeados", icon: ClipboardList },
  { value: "Visitado", label: "Visitados", icon: CheckSquare2 },
];

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const IMAGEN_POR_DEFECTO = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop";
const PLAN_MARKER = "##PLAN_VIAJE##";

type TripPlan = {
  lugares: string;
  estadia: string;
  vuelo: string;
  presupuesto: string;
  regalos: string;
  alquiler: string;
  itinerario: { fecha: string; actividad: string; lugar: string }[];
  links: { titulo: string; url: string }[];
};

const PLAN_VACIO: TripPlan = {
  lugares: "",
  estadia: "",
  vuelo: "",
  presupuesto: "",
  regalos: "",
  alquiler: "",
  itinerario: [],
  links: [],
};

function parseNotasViaje(notasRaw?: string | null): { notasTexto: string; plan: TripPlan } {
  const notas = (notasRaw ?? "").trim();
  if (!notas.startsWith(PLAN_MARKER)) {
    return { notasTexto: notas, plan: { ...PLAN_VACIO } };
  }
  const payload = notas.slice(PLAN_MARKER.length).trim();
  const idx = payload.indexOf("\n\n");
  const jsonPart = idx >= 0 ? payload.slice(0, idx) : payload;
  const notasTexto = idx >= 0 ? payload.slice(idx + 2) : "";
  try {
    const parsed = JSON.parse(jsonPart) as Partial<TripPlan>;
    return {
      notasTexto,
      plan: {
        lugares: parsed.lugares ?? "",
        estadia: parsed.estadia ?? "",
        vuelo: parsed.vuelo ?? "",
        presupuesto: parsed.presupuesto ?? "",
        regalos: parsed.regalos ?? "",
        alquiler: parsed.alquiler ?? "",
        itinerario: Array.isArray(parsed.itinerario)
          ? parsed.itinerario.map((item) => ({
              fecha: typeof item?.fecha === "string" ? item.fecha : "",
              actividad: typeof item?.actividad === "string" ? item.actividad : "",
              lugar: typeof item?.lugar === "string" ? item.lugar : "",
            }))
          : [],
        links: Array.isArray(parsed.links)
          ? parsed.links.map((item) => ({
              titulo: typeof item?.titulo === "string" ? item.titulo : "",
              url: typeof item?.url === "string" ? item.url : "",
            }))
          : [],
      },
    };
  } catch {
    return { notasTexto: notas, plan: { ...PLAN_VACIO } };
  }
}

function buildNotasViaje(notasTexto: string, plan: TripPlan): string | undefined {
  const hasPlan = Object.values(plan).some((v) => v.trim().length > 0);
  const hasNotas = notasTexto.trim().length > 0;
  if (!hasPlan && !hasNotas) return undefined;
  if (!hasPlan) return notasTexto.trim();
  const json = JSON.stringify(plan);
  return `${PLAN_MARKER}\n${json}${hasNotas ? `\n\n${notasTexto.trim()}` : ""}`;
}

export default function Viajes({ onInicio }: { onInicio?: () => void }) {
  const [viajes, setViajes] = useState<Trip[]>([]);
  const [resumen, setResumen] = useState<TripSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string | null>(null);
  const [vistaCronograma, setVistaCronograma] = useState(true);
  const [mesVista, setMesVista] = useState(new Date().getMonth());
  const [anioVista, setAnioVista] = useState(new Date().getFullYear());
  const [modalOpen, setModalOpen] = useState(false);
  const [editTrip, setEditTrip] = useState<Trip | null>(null);
  const [tripDashboard, setTripDashboard] = useState<Trip | null>(null);

  const [titulo, setTitulo] = useState("");
  const [destino, setDestino] = useState("");
  const [pais, setPais] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [estado, setEstado] = useState("Preparando");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [notas, setNotas] = useState("");
  const [plan, setPlan] = useState<TripPlan>({ ...PLAN_VACIO });

  const cargarDatos = () => {
    api.viajes
      .list(filtroEstado ?? undefined)
      .then(setViajes)
      .catch(() => setViajes([]));
    api.viajes
      .resumen()
      .then(setResumen)
      .catch(() => setResumen(null));
  };

  useEffect(() => {
    setLoading(true);
    api.viajes
      .list(filtroEstado ?? undefined)
      .then(setViajes)
      .catch(() => setViajes([]));
    api.viajes
      .resumen()
      .then(setResumen)
      .catch(() => setResumen(null));
  }, [filtroEstado]);

  useEffect(() => {
    setLoading(false);
  }, [viajes]);

  const viajesFiltrados = viajes;

  const abrirCrear = () => {
    setEditTrip(null);
    setTitulo("");
    setDestino("");
    setPais("");
    setCiudad("");
    setEstado("Preparando");
    setFechaInicio("");
    setFechaFin("");
    setImageUrl("");
    setNotas("");
    setPlan({ ...PLAN_VACIO });
    setModalOpen(true);
  };

  const abrirEditar = (t: Trip) => {
    setEditTrip(t);
    setTitulo(t.titulo ?? "");
    setDestino(t.destino ?? "");
    setPais(t.pais ?? "");
    setCiudad(t.ciudad ?? "");
    setEstado(t.estado ?? "Preparando");
    setFechaInicio(t.fechaInicio ?? "");
    setFechaFin(t.fechaFin ?? "");
    setImageUrl(t.imageUrl ?? "");
    const parsedNotas = parseNotasViaje(t.notas);
    setNotas(parsedNotas.notasTexto);
    setPlan(parsedNotas.plan);
    setModalOpen(true);
  };

  const guardar = async () => {
    if (!titulo.trim()) return;
    try {
      const payload = {
        titulo: titulo.trim(),
        destino: destino.trim() || undefined,
        pais: pais.trim() || undefined,
        ciudad: ciudad.trim() || undefined,
        estado,
        fechaInicio: fechaInicio || undefined,
        fechaFin: fechaFin || undefined,
        imageUrl: imageUrl.trim() || undefined,
        notas: buildNotasViaje(notas, plan),
      };
      if (editTrip) {
        const updated = await api.viajes.update(editTrip.id, payload);
        setViajes(viajes.map((v) => (v.id === editTrip.id ? updated : v)));
      } else {
        const nuevo = await api.viajes.create(payload);
        setViajes([nuevo, ...viajes]);
      }
      setModalOpen(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm("¿Eliminar este viaje?")) return;
    try {
      await api.viajes.delete(id);
      setViajes(viajes.filter((v) => v.id !== id));
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const diasDelMes = useMemo(() => {
    const d = new Date(anioVista, mesVista + 1, 0);
    return d.getDate();
  }, [mesVista, anioVista]);

  const viajesEnMes = useMemo(() => {
    return viajes.filter((v) => {
      const ini = v.fechaInicio ? new Date(`${v.fechaInicio}T00:00:00`) : null;
      const fin = v.fechaFin ? new Date(`${v.fechaFin}T00:00:00`) : ini;
      if (!ini) return false;
      const mesIni = new Date(anioVista, mesVista, 1);
      const mesFin = new Date(anioVista, mesVista + 1, 0);
      return ini <= mesFin && (!fin || fin >= mesIni);
    });
  }, [viajes, mesVista, anioVista]);

  const nombreDisplay = (t: Trip) => t.destino || t.ciudad || t.titulo || "Sin nombre";
  const abrirDashboardViaje = (t: Trip) => {
    setTripDashboard(t);
    const parsedNotas = parseNotasViaje(t.notas);
    setPlan(parsedNotas.plan);
    setNotas(parsedNotas.notasTexto);
  };

  const guardarDashboardViaje = async () => {
    if (!tripDashboard) return;
    try {
      const updated = await api.viajes.update(tripDashboard.id, {
        notas: buildNotasViaje(notas, plan),
      });
      setViajes(viajes.map((v) => (v.id === tripDashboard.id ? updated : v)));
      setTripDashboard(updated);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(16,32,48,0.6),transparent)] py-12">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200)",
          }}
        />
        <div className="relative flex flex-col gap-4 px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10">
              <MapPin className="h-8 w-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-100 md:text-4xl">
                Planificador de Viajes
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Destinos, cronograma y resumen
              </p>
            </div>
          </div>
          <button
            onClick={abrirCrear}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500/20 px-5 py-2.5 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500/30"
          >
            <MapPin className="h-4 w-4" />
            Agregar Destino
          </button>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-2 px-6">
          <button
            onClick={() => setFiltroEstado(null)}
            className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm transition ${
              filtroEstado === null
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-white/6 bg-black/20 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
            }`}
          >
            Todos
          </button>
          {ESTADOS.map((e) => {
            const Icon = e.icon;
            const active = filtroEstado === e.value;
            return (
              <button
                key={e.value}
                onClick={() => setFiltroEstado(e.value)}
                className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm transition ${
                  active
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-white/6 bg-black/20 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
                }`}
              >
                <Icon className="h-4 w-4" />
                {e.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[260px,1fr]">
        <aside className="space-y-6">
          <div className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Resumen de Viajes
            </p>
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-3 rounded-2xl border border-white/6 bg-white/3 px-4 py-3">
                <span className="text-xl">✈️</span>
                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    Viajes realizados
                  </p>
                  <p className="text-2xl font-semibold text-zinc-100">
                    {resumen?.viajesRealizados ?? 0}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/6 bg-white/3 px-4 py-3">
                <span className="text-xl">🌍</span>
                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    Países visitados
                  </p>
                  <p className="text-2xl font-semibold text-zinc-100">
                    {resumen?.paisesVisitados ?? 0}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/6 bg-white/3 px-4 py-3">
                <span className="text-xl">🏙️</span>
                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    Ciudades visitadas
                  </p>
                  <p className="text-2xl font-semibold text-zinc-100">
                    {resumen?.ciudadesVisitadas ?? 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className="space-y-6">
          <section>
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-zinc-500">
              Destinos
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {loading ? (
                <p className="col-span-full py-8 text-center text-zinc-500">
                  Cargando...
                </p>
              ) : (
                viajesFiltrados.map((t) => (
                  <div
                    key={t.id}
                    className="group relative overflow-hidden rounded-4xl border border-white/6 bg-black/20 transition hover:border-white/10"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img
                        src={t.imageUrl || IMAGEN_POR_DEFECTO}
                        alt=""
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute right-3 top-3 z-10 flex gap-2">
                        <button
                          onClick={() => abrirDashboardViaje(t)}
                          className="rounded-full border border-white/20 bg-black/60 p-2 text-zinc-100 shadow-sm backdrop-blur hover:bg-white/15"
                          title="Abrir dashboard del viaje"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => abrirEditar(t)}
                          className="rounded-full border border-white/20 bg-black/60 p-2 text-zinc-100 shadow-sm backdrop-blur hover:bg-white/15"
                          title="Editar viaje"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => eliminar(t.id)}
                          className="rounded-full border border-white/20 bg-black/60 p-2 text-zinc-100 shadow-sm backdrop-blur hover:bg-red-500/25 hover:text-red-200"
                          title="Eliminar viaje"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between p-4">
                        <span className="flex items-center gap-2 text-sm font-medium text-zinc-100">
                          <MapPin className="h-4 w-4 text-blue-400" />
                          {nombreDisplay(t)}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            t.estado === "Visitado"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : t.estado === "Planeado"
                              ? "bg-blue-500/20 text-blue-400"
                              : "bg-amber-500/20 text-amber-400"
                          }`}
                        >
                          {t.estado ?? "Preparando"}
                        </span>
                      </div>
                    </div>
                    <div className="p-2" />
                  </div>
                ))
              )}
              <button
                onClick={abrirCrear}
                className="flex min-h-[160px] flex-col items-center justify-center rounded-4xl border border-dashed border-white/10 bg-white/[0.02] py-8 text-zinc-500 transition hover:border-white/20 hover:bg-white/5 hover:text-zinc-300"
              >
                <Plus className="h-8 w-8" />
                <span className="mt-2 text-sm">Nueva página</span>
              </button>
            </div>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setVistaCronograma(true)}
                  className={`flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm ${
                    vistaCronograma
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border-white/6 text-zinc-500 hover:bg-white/5"
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  Cronograma
                </button>
                <button
                  onClick={() => setVistaCronograma(false)}
                  className={`flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm ${
                    !vistaCronograma
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border-white/6 text-zinc-500 hover:bg-white/5"
                  }`}
                >
                  <Calendar className="h-4 w-4" />
                  Calendario
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (mesVista === 0) {
                      setMesVista(11);
                      setAnioVista(anioVista - 1);
                    } else setMesVista(mesVista - 1);
                  }}
                  className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
                >
                  ←
                </button>
                <span className="min-w-[140px] text-center text-sm text-zinc-300">
                  {MESES[mesVista]} de {anioVista}
                </span>
                <button
                  onClick={() => {
                    if (mesVista === 11) {
                      setMesVista(0);
                      setAnioVista(anioVista + 1);
                    } else setMesVista(mesVista + 1);
                  }}
                  className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
                >
                  →
                </button>
              </div>
            </div>

            {vistaCronograma ? (
              <div className="overflow-x-auto rounded-4xl border border-white/6 bg-black/20 p-4">
                <div className="mb-4 flex gap-2">
                  {Array.from({ length: diasDelMes }, (_, i) => i + 1).map(
                    (d) => (
                      <div
                        key={d}
                        className="w-8 shrink-0 text-center text-xs text-zinc-500"
                      >
                        {d}
                      </div>
                    )
                  )}
                </div>
                <div className="space-y-3">
                  {viajesEnMes.slice(0, 5).map((v) => {
                    const ini = v.fechaInicio
                      ? new Date(`${v.fechaInicio}T00:00:00`)
                      : null;
                    const fin = v.fechaFin
                      ? new Date(`${v.fechaFin}T00:00:00`)
                      : ini;
                    if (!ini) return null;
                    const inicioMes = new Date(anioVista, mesVista, 1);
                    const start =
                      Math.max(0, (ini.getTime() - inicioMes.getTime()) / 86400000) *
                      32;
                    const end = fin
                      ? Math.min(
                          diasDelMes,
                          (fin.getTime() - inicioMes.getTime()) / 86400000 + 1
                        ) * 32
                      : start + 32;
                    const dias = fin && ini ? Math.ceil((fin.getTime() - ini.getTime()) / 86400000) + 1 : 1;
                    return (
                      <div
                        key={v.id}
                        className="flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2"
                        style={{
                          marginLeft: start,
                          width: Math.max(120, end - start),
                        }}
                      >
                        <MapPin className="h-4 w-4 shrink-0 text-emerald-400" />
                        <span className="truncate text-sm font-medium text-zinc-200">
                          {nombreDisplay(v)}
                        </span>
                        <span className="shrink-0 text-xs text-zinc-500">
                          ⏰ {dias} días
                        </span>
                      </div>
                    );
                  })}
                  {viajesEnMes.length === 0 && (
                    <p className="py-8 text-center text-sm text-zinc-500">
                      Sin viajes en este mes
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
                <div className="grid grid-cols-7 gap-1 text-center text-xs text-zinc-500">
                  {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map(
                    (d) => (
                      <div key={d} className="py-2">
                        {d}
                      </div>
                    )
                  )}
                  {Array.from(
                    {
                      length:
                        new Date(anioVista, mesVista, 1).getDay() +
                        diasDelMes +
                        (6 -
                          new Date(anioVista, mesVista, diasDelMes).getDay()),
                    },
                    (_, i) => {
                      const day =
                        i - new Date(anioVista, mesVista, 1).getDay() + 1;
                      const inMonth = day >= 1 && day <= diasDelMes;
                      const viaje = viajes.find(
                        (v) =>
                          v.fechaInicio &&
                          new Date(v.fechaInicio).getDate() === day &&
                          new Date(v.fechaInicio).getMonth() === mesVista
                      );
                      return (
                        <div
                          key={i}
                          className={`min-h-[48px] rounded-lg border p-2 ${
                            inMonth
                              ? "border-white/6 bg-white/3"
                              : "border-transparent"
                          }`}
                        >
                          {inMonth && (
                            <>
                              <span className="text-zinc-300">{day}</span>
                              {viaje && (
                                <p className="mt-1 truncate text-[10px] text-emerald-400">
                                  {nombreDisplay(viaje)}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editTrip ? "Editar destino" : "Nuevo destino"}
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
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-blue-400/30"
                  placeholder="Ej: Viaje a Nueva York"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Destino / Ciudad</label>
                <input
                  value={destino || ciudad}
                  onChange={(e) => {
                    const v = e.target.value;
                    setDestino(v);
                    setCiudad(v);
                  }}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Ej: Nueva York"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">País</label>
                <input
                  value={pais}
                  onChange={(e) => setPais(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Ej: Estados Unidos"
                />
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
                      {e.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Fecha inicio</label>
                  <input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Fecha fin</label>
                  <input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">URL de imagen</label>
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Notas</label>
                <textarea
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  rows={2}
                  placeholder="Opcional"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="flex-1 rounded-2xl border border-white/10 py-2.5 text-sm text-zinc-400"
              >
                Cancelar
              </button>
              <button
                onClick={guardar}
                className="flex-1 rounded-2xl bg-emerald-500/20 py-2.5 text-sm font-medium text-emerald-400 hover:bg-emerald-500/30"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {tripDashboard && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm">
          <div className="mx-auto w-full max-w-6xl p-4 md:p-8">
            <div className="rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl md:p-8">
              <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Dashboard de viaje</p>
                  <h3 className="mt-2 text-2xl font-semibold text-zinc-100">
                    {nombreDisplay(tripDashboard)}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-500">
                    Planificación precisa: fechas, lugares, estadía, vuelo, tiempo y presupuesto.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setTripDashboard(null)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-sm text-zinc-400 hover:bg-white/5"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Volver
                  </button>
                  <button
                    onClick={guardarDashboardViaje}
                    className="rounded-2xl bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-400 hover:bg-emerald-500/30"
                  >
                    Guardar planificación
                  </button>
                </div>
              </div>

              <div className="mb-6 grid gap-4 md:grid-cols-3">
                <div className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <CalendarRange className="h-4 w-4 text-blue-400" />
                    Fechas
                  </div>
                  <p className="mt-2 text-sm text-zinc-400">
                    {tripDashboard.fechaInicio || "Sin inicio"} → {tripDashboard.fechaFin || "Sin fin"}
                  </p>
                </div>
                <div className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <MapPinned className="h-4 w-4 text-blue-400" />
                    Destino base
                  </div>
                  <p className="mt-2 text-sm text-zinc-400">
                    {tripDashboard.destino || tripDashboard.ciudad || "Sin definir"}
                  </p>
                </div>
                <div className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Clock3 className="h-4 w-4 text-blue-400" />
                    Estado
                  </div>
                  <p className="mt-2 text-sm text-zinc-400">{tripDashboard.estado || "Preparando"}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-white/6 bg-black/20 p-4 md:col-span-2">
                  <div className="mb-3 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-zinc-300">
                      <MapPinned className="h-4 w-4 text-cyan-400" />
                      Links utiles
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setPlan({
                          ...plan,
                          links: [...plan.links, { titulo: "", url: "" }],
                        })
                      }
                      className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/5"
                    >
                      + Agregar link
                    </button>
                  </div>

                  <div className="space-y-2">
                    {plan.links.length === 0 ? (
                      <p className="text-sm text-zinc-500">
                        Agrega enlaces de reservas, mapas, actividades, tickets o lo que quieran.
                      </p>
                    ) : (
                      plan.links.map((item, idx) => (
                        <div
                          key={`${idx}-${item.titulo}-${item.url}`}
                          className="grid grid-cols-1 gap-2 rounded-2xl border border-white/8 bg-white/[0.02] p-3 md:grid-cols-[1fr,1.4fr,auto]"
                        >
                          <input
                            value={item.titulo}
                            onChange={(e) =>
                              setPlan({
                                ...plan,
                                links: plan.links.map((it, i) =>
                                  i === idx ? { ...it, titulo: e.target.value } : it
                                ),
                              })
                            }
                            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                            placeholder="Titulo (ej: Hotel, Vuelo, Mapa)"
                          />
                          <input
                            value={item.url}
                            onChange={(e) =>
                              setPlan({
                                ...plan,
                                links: plan.links.map((it, i) =>
                                  i === idx ? { ...it, url: e.target.value } : it
                                ),
                              })
                            }
                            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                            placeholder="https://..."
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPlan({
                                ...plan,
                                links: plan.links.filter((_, i) => i !== idx),
                              })
                            }
                            className="rounded-xl border border-white/10 px-3 py-2 text-sm text-zinc-400 hover:bg-red-500/20 hover:text-red-200"
                            title="Eliminar link"
                          >
                            Quitar
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/6 bg-black/20 p-4 md:col-span-2">
                  <div className="mb-3 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-zinc-300">
                      <ListChecks className="h-4 w-4 text-blue-400" />
                      Itinerario por día
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setPlan({
                          ...plan,
                          itinerario: [
                            ...plan.itinerario,
                            {
                              fecha: tripDashboard.fechaInicio ?? "",
                              actividad: "",
                              lugar: "",
                            },
                          ],
                        })
                      }
                      className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/5"
                    >
                      + Agregar día
                    </button>
                  </div>

                  <div className="space-y-2">
                    {plan.itinerario.length === 0 ? (
                      <p className="text-sm text-zinc-500">
                        Ejemplo: “21/07 vamos al centro cívico” y “22/07 excursión al cerro”.
                      </p>
                    ) : (
                      plan.itinerario.map((item, idx) => (
                        <div
                          key={`${idx}-${item.fecha}-${item.actividad}`}
                          className="grid grid-cols-1 gap-2 rounded-2xl border border-white/8 bg-white/[0.02] p-3 md:grid-cols-[170px,1fr,1fr,auto]"
                        >
                          <input
                            type="date"
                            value={item.fecha}
                            onChange={(e) =>
                              setPlan({
                                ...plan,
                                itinerario: plan.itinerario.map((it, i) =>
                                  i === idx ? { ...it, fecha: e.target.value } : it
                                ),
                              })
                            }
                            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                          />
                          <input
                            value={item.actividad}
                            onChange={(e) =>
                              setPlan({
                                ...plan,
                                itinerario: plan.itinerario.map((it, i) =>
                                  i === idx ? { ...it, actividad: e.target.value } : it
                                ),
                              })
                            }
                            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                            placeholder="Qué van a hacer"
                          />
                          <input
                            value={item.lugar}
                            onChange={(e) =>
                              setPlan({
                                ...plan,
                                itinerario: plan.itinerario.map((it, i) =>
                                  i === idx ? { ...it, lugar: e.target.value } : it
                                ),
                              })
                            }
                            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                            placeholder="Dónde"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPlan({
                                ...plan,
                                itinerario: plan.itinerario.filter((_, i) => i !== idx),
                              })
                            }
                            className="rounded-xl border border-white/10 px-3 py-2 text-sm text-zinc-400 hover:bg-red-500/20 hover:text-red-200"
                            title="Eliminar día"
                          >
                            Quitar
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <label className="mb-2 flex items-center gap-2 text-sm text-zinc-300">
                    <MapPin className="h-4 w-4 text-blue-400" />
                    Lugares a visitar
                  </label>
                  <textarea
                    value={plan.lugares}
                    onChange={(e) => setPlan({ ...plan, lugares: e.target.value })}
                    rows={3}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                    placeholder="Ej: Cerro Catedral, Circuito Chico..."
                  />
                </div>

                <div className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <label className="mb-2 flex items-center gap-2 text-sm text-zinc-300">
                    <Hotel className="h-4 w-4 text-violet-400" />
                    Estadía
                  </label>
                  <input
                    value={plan.estadia}
                    onChange={(e) => setPlan({ ...plan, estadia: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                    placeholder="Ej: Hotel X, 5 noches"
                  />
                </div>

                <div className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <label className="mb-2 flex items-center gap-2 text-sm text-zinc-300">
                    <Plane className="h-4 w-4 text-cyan-400" />
                    Vuelo / transporte
                  </label>
                  <input
                    value={plan.vuelo}
                    onChange={(e) => setPlan({ ...plan, vuelo: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                    placeholder="Ej: AR1234, ida y vuelta"
                  />
                </div>

                <div className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <label className="mb-2 flex items-center gap-2 text-sm text-zinc-300">
                    <Wallet className="h-4 w-4 text-emerald-400" />
                    Presupuesto
                  </label>
                  <input
                    value={plan.presupuesto}
                    onChange={(e) => setPlan({ ...plan, presupuesto: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                    placeholder="Ej: ARS 1.500.000 total"
                  />
                </div>

                <div className="rounded-3xl border border-white/6 bg-black/20 p-4">
                  <label className="mb-2 flex items-center gap-2 text-sm text-zinc-300">
                    <Gift className="h-4 w-4 text-pink-400" />
                    Regalos / compras
                  </label>
                  <input
                    value={plan.regalos}
                    onChange={(e) => setPlan({ ...plan, regalos: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                    placeholder="Ej: Souvenirs para familia"
                  />
                </div>

                <div className="rounded-3xl border border-white/6 bg-black/20 p-4 md:col-span-2">
                  <label className="mb-2 flex items-center gap-2 text-sm text-zinc-300">
                    <House className="h-4 w-4 text-zinc-300" />
                    Alquiler / movilidad local
                  </label>
                  <input
                    value={plan.alquiler}
                    onChange={(e) => setPlan({ ...plan, alquiler: e.target.value })}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                    placeholder="Ej: Auto por 4 días / departamento en centro"
                  />
                </div>
              </div>

              <div className="mt-4 rounded-3xl border border-white/6 bg-black/20 p-4">
                <label className="mb-2 block text-sm text-zinc-300">Notas generales del viaje</label>
                <textarea
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  rows={3}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none"
                  placeholder="Checklist, ideas, pendientes..."
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
