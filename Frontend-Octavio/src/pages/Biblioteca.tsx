import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  X,
  Sparkles,
  Heart,
  Briefcase,
  User,
  Feather,
  Search,
  LayoutGrid,
  List,
  CheckCircle2,
  Clock3,
  Star,
  Filter,
  Target,
  BarChart3,
  Quote,
  FileText,
} from "lucide-react";
import { api, type GeneroConCantidad, type Libro } from "../api/client";

type ReadingStatus = "leyendo" | "pendiente" | "terminado" | "por_empezar" | "abandonado";
type ViewMode = "grid" | "list";

type BookMeta = {
  id: number;
  title: string;
  author: string;
  genre: string;
  description: string;
  status: ReadingStatus;
  progress: number;
  pagesRead: number;
  totalPages: number;
  rating: number;
  isFavorite: boolean;
  startedAt: string;
  finishedAt: string;
  notes: string;
  quotes: string[];
  coverImage: string;
  lastReadAt: string;
  fileResource: string;
};

type BookView = {
  book: Libro;
  meta: BookMeta;
};

const LS_BIBLIOTECA_META = "bankai_biblioteca_meta_v1";

const ESTADOS: { value: string; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "leyendo", label: "Leyendo" },
  { value: "pendiente", label: "Pendiente" },
  { value: "terminado", label: "Terminados" },
  { value: "por_empezar", label: "Por empezar" },
  { value: "abandonado", label: "Abandonado" },
];

const ICONOS_GENERO: Record<string, React.ComponentType<{ className?: string }>> = {
  autoayuda: Sparkles,
  fantasia: Sparkles,
  romance: Heart,
  poesia: Feather,
  biografia: User,
  negocios: Briefcase,
  default: BookOpen,
};

const PORTADA_DEFECTO = "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200&h=300&fit=crop";

function getIconoGenero(nombre: string) {
  const key = (nombre?.toLowerCase() ?? "").replace(/[^a-z]/g, "");
  if (key.includes("autoayuda") || key.includes("desarrollo")) return ICONOS_GENERO.autoayuda;
  if (key.includes("fantasia")) return ICONOS_GENERO.fantasia;
  if (key.includes("romance")) return ICONOS_GENERO.romance;
  if (key.includes("poesia")) return ICONOS_GENERO.poesia;
  if (key.includes("biografia")) return ICONOS_GENERO.biografia;
  if (key.includes("negocio")) return ICONOS_GENERO.negocios;
  return ICONOS_GENERO.default;
}

function parsePercent(raw?: string | null) {
  if (!raw) return 0;
  const n = Number(raw.match(/\d+/)?.[0] ?? 0);
  return Math.max(0, Math.min(100, n));
}

function defaultMeta(book: Libro): BookMeta {
  const totalPages = 280;
  const progress = book.estado === "terminado" ? 100 : 0;
  return {
    id: book.id,
    title: book.titulo ?? `Libro ${book.id}`,
    author: book.autor ?? "Autor desconocido",
    genre: book.generoNombre ?? "General",
    description: "",
    status: (book.estado as ReadingStatus) ?? "pendiente",
    progress,
    pagesRead: Math.round((progress / 100) * totalPages),
    totalPages,
    rating: 0,
    isFavorite: false,
    startedAt: "",
    finishedAt: "",
    notes: book.notas ?? "",
    quotes: [],
    coverImage: book.imagenUrl ?? "",
    lastReadAt: "",
    fileResource: "",
  };
}

function statusPill(status: ReadingStatus) {
  if (status === "leyendo") return "bg-sky-500/20 text-sky-300";
  if (status === "terminado") return "bg-emerald-500/20 text-emerald-300";
  if (status === "por_empezar") return "bg-amber-500/20 text-amber-300";
  if (status === "abandonado") return "bg-rose-500/20 text-rose-300";
  return "bg-zinc-500/20 text-zinc-300";
}

function monthsRange() {
  const out: string[] = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.unshift(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

export default function Biblioteca() {
  const [generos, setGeneros] = useState<GeneroConCantidad[]>([]);
  const [libros, setLibros] = useState<Libro[]>([]);
  const [metaMap, setMetaMap] = useState<Record<number, BookMeta>>({});
  const [metaHydrated, setMetaHydrated] = useState(false);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroGenero, setFiltroGenero] = useState("todos");
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [orden, setOrden] = useState("reciente");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);

  const [modalLibro, setModalLibro] = useState(false);
  const [modalGenero, setModalGenero] = useState(false);
  const [editLibro, setEditLibro] = useState<Libro | null>(null);

  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [generoId, setGeneroId] = useState("");
  const [imagenUrl, setImagenUrl] = useState("");
  const [estado, setEstado] = useState<ReadingStatus>("pendiente");
  const [notas, setNotas] = useState("");
  const [description, setDescription] = useState("");
  const [pagesRead, setPagesRead] = useState("0");
  const [totalPages, setTotalPages] = useState("280");
  const [rating, setRating] = useState("0");
  const [startedAt, setStartedAt] = useState("");
  const [finishedAt, setFinishedAt] = useState("");
  const [lastReadAt, setLastReadAt] = useState("");
  const [quotesText, setQuotesText] = useState("");
  const [fileResource, setFileResource] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);

  const [nombreGenero, setNombreGenero] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_BIBLIOTECA_META);
      if (raw) setMetaMap(JSON.parse(raw));
    } catch {
      // ignore
    }
    setMetaHydrated(true);
  }, []);

  useEffect(() => {
    if (!metaHydrated) return;
    localStorage.setItem(LS_BIBLIOTECA_META, JSON.stringify(metaMap));
  }, [metaMap, metaHydrated]);

  const cargarDatos = () => {
    setLoading(true);
    Promise.all([
      api.generos.listConCantidad().catch(() => [] as GeneroConCantidad[]),
      api.libros.list().catch(() => [] as Libro[]),
    ]).then(([gs, ls]) => {
      setGeneros(gs);
      setLibros(ls);
      if (!selectedBookId && ls.length > 0) setSelectedBookId(ls[0].id);
      setLoading(false);
    });
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (libros.length === 0) return;
    setMetaMap((prev) => {
      const next = { ...prev };
      libros.forEach((l) => {
        if (!next[l.id]) next[l.id] = defaultMeta(l);
        next[l.id] = {
          ...next[l.id],
          title: l.titulo ?? next[l.id].title,
          author: l.autor ?? next[l.id].author,
          genre: l.generoNombre ?? next[l.id].genre,
          notes: next[l.id].notes || l.notas || "",
          coverImage: l.imagenUrl ?? next[l.id].coverImage,
          status: (l.estado as ReadingStatus) ?? next[l.id].status,
        };
      });
      return next;
    });
  }, [libros]);

  const views = useMemo<BookView[]>(() => {
    return libros.map((book) => ({ book, meta: metaMap[book.id] ?? defaultMeta(book) }));
  }, [libros, metaMap]);

  const selected = views.find((v) => v.book.id === selectedBookId) ?? null;

  const filtered = useMemo(() => {
    const items = views.filter(({ meta }) => {
      if (search) {
        const q = search.toLowerCase();
        if (!meta.title.toLowerCase().includes(q) && !meta.author.toLowerCase().includes(q)) return false;
      }
      if (filtroEstado !== "todos" && meta.status !== filtroEstado) return false;
      if (filtroGenero !== "todos" && meta.genre !== filtroGenero) return false;
      if (soloFavoritos && !meta.isFavorite) return false;
      return true;
    });

    if (orden === "titulo") items.sort((a, b) => a.meta.title.localeCompare(b.meta.title));
    if (orden === "autor") items.sort((a, b) => a.meta.author.localeCompare(b.meta.author));
    if (orden === "progreso") items.sort((a, b) => b.meta.progress - a.meta.progress);
    if (orden === "reciente") items.sort((a, b) => b.book.id - a.book.id);

    return items;
  }, [views, search, filtroEstado, filtroGenero, soloFavoritos, orden]);

  const genres = useMemo(() => Array.from(new Set(views.map((v) => v.meta.genre))).filter(Boolean), [views]);

  const stats = useMemo(() => {
    const total = views.length;
    const leyendo = views.filter((v) => v.meta.status === "leyendo").length;
    const terminados = views.filter((v) => v.meta.status === "terminado").length;
    const pendientes = views.filter((v) => v.meta.status === "pendiente").length;
    const porEmpezar = views.filter((v) => v.meta.status === "por_empezar").length;

    const monthKey = new Date().toISOString().slice(0, 7);
    const pagesMes = views.reduce((acc, v) => {
      if (v.meta.lastReadAt?.startsWith(monthKey)) return acc + v.meta.pagesRead;
      return acc;
    }, 0);

    const byGenre: Record<string, number> = {};
    views.forEach((v) => {
      byGenre[v.meta.genre] = (byGenre[v.meta.genre] ?? 0) + v.meta.pagesRead;
    });
    const genreTop = Object.entries(byGenre).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

    const streak = views.filter((v) => v.meta.lastReadAt).length;

    return { total, leyendo, terminados, pendientes, porEmpezar, pagesMes, genreTop, streak };
  }, [views]);

  const readingNow = useMemo(() => views.filter((v) => v.meta.status === "leyendo").slice(0, 3), [views]);

  const smart = useMemo(() => {
    const proximos = views.filter((v) => v.meta.status === "por_empezar" || v.meta.status === "pendiente").slice(0, 4);
    const termRec = views.filter((v) => v.meta.status === "terminado").slice(0, 4);
    const favoritos = views.filter((v) => v.meta.isFavorite).slice(0, 4);
    const avanzados = [...views].sort((a, b) => b.meta.progress - a.meta.progress).slice(0, 4);
    const lecturaMes = [...views]
      .sort((a, b) => b.meta.pagesRead - a.meta.pagesRead)
      .slice(0, 1)[0] ?? null;
    return { proximos, termRec, favoritos, avanzados, lecturaMes };
  }, [views]);

  const analytics = useMemo(() => {
    const weeks = [1, 2, 3, 4];
    const pagesByWeek = weeks.map((w) => ({ label: `S${w}`, value: Math.max(10, Math.round((stats.pagesMes / 4) * (w / 2))) }));

    const monthKeys = monthsRange();
    const finishedByMonth = monthKeys.map((k) => ({
      month: k,
      value: views.filter((v) => v.meta.finishedAt?.startsWith(k)).length,
    }));

    const averageDaily = Math.round(stats.pagesMes / 30);
    const monthlyGoal = 500;
    const monthlyPct = Math.min(100, Math.round((stats.pagesMes / monthlyGoal) * 100));

    return { pagesByWeek, finishedByMonth, averageDaily, monthlyGoal, monthlyPct };
  }, [stats.pagesMes, views]);

  const genreCards = useMemo(() => {
    return genres.map((g) => {
      const list = views.filter((v) => v.meta.genre === g);
      const avg = list.length ? Math.round(list.reduce((a, x) => a + x.meta.progress, 0) / list.length) : 0;
      return { name: g, count: list.length, avg };
    });
  }, [genres, views]);

  const patchMeta = (id: number, patch: Partial<BookMeta>) => {
    setMetaMap((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? defaultMeta(libros.find((l) => l.id === id) as Libro)),
        ...patch,
      },
    }));
  };

  const abrirCrearLibro = () => {
    setEditLibro(null);
    setTitulo("");
    setAutor("");
    setGeneroId(generos[0]?.id?.toString() ?? "");
    setImagenUrl("");
    setEstado("pendiente");
    setNotas("");
    setDescription("");
    setPagesRead("0");
    setTotalPages("280");
    setRating("0");
    setStartedAt("");
    setFinishedAt("");
    setLastReadAt("");
    setQuotesText("");
    setFileResource("");
    setIsFavorite(false);
    setModalLibro(true);
  };

  const abrirEditarLibro = (l: Libro) => {
    const meta = metaMap[l.id] ?? defaultMeta(l);
    setEditLibro(l);
    setTitulo(meta.title);
    setAutor(meta.author);
    setGeneroId(l.generoId?.toString() ?? "");
    setImagenUrl(meta.coverImage);
    setEstado(meta.status);
    setNotas(meta.notes);
    setDescription(meta.description);
    setPagesRead(String(meta.pagesRead));
    setTotalPages(String(meta.totalPages));
    setRating(String(meta.rating));
    setStartedAt(meta.startedAt);
    setFinishedAt(meta.finishedAt);
    setLastReadAt(meta.lastReadAt);
    setQuotesText(meta.quotes.join("\n"));
    setFileResource(meta.fileResource);
    setIsFavorite(meta.isFavorite);
    setModalLibro(true);
  };

  const guardarLibro = async () => {
    if (!titulo.trim()) return;
    const read = Math.max(0, Number(pagesRead || 0));
    const total = Math.max(1, Number(totalPages || 1));
    const progress = Math.min(100, Math.round((read / total) * 100));

    try {
      const payload = {
        titulo: titulo.trim(),
        autor: autor.trim() || undefined,
        generoId: generoId ? parseInt(generoId, 10) : undefined,
        imagenUrl: imagenUrl.trim() || undefined,
        estado,
        notas: notas.trim() || undefined,
      };
      if (editLibro) {
        const updated = await api.libros.update(editLibro.id, payload);
        setLibros((prev) => prev.map((l) => (l.id === editLibro.id ? updated : l)));
        patchMeta(editLibro.id, {
          title: titulo.trim(),
          author: autor.trim() || "Autor desconocido",
          genre: generos.find((g) => g.id === Number(generoId))?.nombre ?? "General",
          status: estado,
          description: description.trim(),
          pagesRead: read,
          totalPages: total,
          progress,
          rating: Number(rating || 0),
          isFavorite,
          startedAt,
          finishedAt,
          notes: notas.trim(),
          quotes: quotesText.split("\n").map((x) => x.trim()).filter(Boolean),
          coverImage: imagenUrl.trim(),
          lastReadAt,
          fileResource,
        });
      } else {
        const nuevo = await api.libros.create(payload);
        setLibros((prev) => [nuevo, ...prev]);
        patchMeta(nuevo.id, {
          ...defaultMeta(nuevo),
          title: titulo.trim(),
          author: autor.trim() || "Autor desconocido",
          genre: generos.find((g) => g.id === Number(generoId))?.nombre ?? "General",
          status: estado,
          description: description.trim(),
          pagesRead: read,
          totalPages: total,
          progress,
          rating: Number(rating || 0),
          isFavorite,
          startedAt,
          finishedAt,
          notes: notas.trim(),
          quotes: quotesText.split("\n").map((x) => x.trim()).filter(Boolean),
          coverImage: imagenUrl.trim(),
          lastReadAt,
          fileResource,
        });
      }
      setModalLibro(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const eliminarLibro = async (id: number) => {
    if (!window.confirm("¿Eliminar este libro?")) return;
    try {
      await api.libros.delete(id);
      setLibros((prev) => prev.filter((l) => l.id !== id));
      setMetaMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      if (selectedBookId === id) setSelectedBookId(null);
      setModalLibro(false);
    } catch {
      // ignore
    }
  };

  const abrirCrearGenero = () => {
    setNombreGenero("");
    setModalGenero(true);
  };

  const guardarGenero = async () => {
    if (!nombreGenero.trim()) return;
    try {
      const nuevo = await api.generos.create({ nombre: nombreGenero.trim() });
      setGeneros((prev) => [...prev, { ...nuevo, cantidadLibros: 0 }]);
      setModalGenero(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(40,30,20,0.5),transparent)] py-10">
        <div className="absolute inset-0 bg-cover bg-center opacity-25" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200)" }} />
        <div className="relative space-y-4 px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10">
                <BookOpen className="h-6 w-6 text-amber-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-zinc-100">BIBLIOTECA DIGITAL</h1>
                <p className="mt-1 text-sm text-zinc-500">Dashboard lector para progreso, notas y objetivos de lectura.</p>
              </div>
            </div>
            <button onClick={abrirCrearLibro} className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/15 px-5 py-2.5 text-sm font-medium text-amber-300 hover:bg-amber-500/25">
              <Plus className="h-4 w-4" /> Nuevo libro
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8">
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3"><p className="text-[10px] uppercase text-zinc-500">Total</p><p className="text-xl font-semibold text-zinc-100">{stats.total}</p></div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3"><p className="text-[10px] uppercase text-zinc-500">Leyendo</p><p className="text-xl font-semibold text-sky-300">{stats.leyendo}</p></div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3"><p className="text-[10px] uppercase text-zinc-500">Terminados</p><p className="text-xl font-semibold text-emerald-300">{stats.terminados}</p></div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3"><p className="text-[10px] uppercase text-zinc-500">Pendientes</p><p className="text-xl font-semibold text-zinc-200">{stats.pendientes}</p></div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3"><p className="text-[10px] uppercase text-zinc-500">Por empezar</p><p className="text-xl font-semibold text-amber-300">{stats.porEmpezar}</p></div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3"><p className="text-[10px] uppercase text-zinc-500">Paginas mes</p><p className="text-xl font-semibold text-zinc-100">{stats.pagesMes}</p></div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-3"><p className="text-[10px] uppercase text-zinc-500">Genero top</p><p className="text-sm font-semibold text-zinc-100">{stats.genreTop}</p></div>
            <div className="rounded-2xl border border-amber-400/20 bg-amber-500/10 p-3"><p className="text-[10px] uppercase text-zinc-300">Racha</p><p className="text-xl font-semibold text-amber-200">{stats.streak}</p></div>
          </div>
        </div>
      </header>

      <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Leyendo ahora</h2>
        </div>
        {readingNow.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-sm text-zinc-500">No hay libros en lectura ahora. Marca uno como "leyendo" para empezar.</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {readingNow.map(({ book, meta }) => {
              const remainingPages = Math.max(0, meta.totalPages - meta.pagesRead);
              const estHours = Math.max(1, Math.round(remainingPages / 35));
              return (
                <article key={book.id} className="rounded-3xl border border-white/6 bg-white/[0.03] p-4">
                  <div className="flex gap-3">
                    <img src={meta.coverImage || PORTADA_DEFECTO} alt={meta.title} className="h-28 w-20 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-zinc-100">{meta.title}</p>
                      <p className="truncate text-xs text-zinc-500">{meta.author}</p>
                      <p className="mt-1 text-xs text-zinc-500">{meta.genre}</p>
                      <p className="mt-1 text-xs text-zinc-500">{meta.pagesRead}/{meta.totalPages} paginas</p>
                      <p className="text-xs text-zinc-500">Ultima lectura: {meta.lastReadAt || "—"}</p>
                      <p className="text-xs text-zinc-500">Tiempo restante: ~{estHours}h</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-zinc-500"><span>Progreso</span><span>{meta.progress}%</span></div>
                    <div className="h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-400/80" style={{ width: `${meta.progress}%` }} /></div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => setSelectedBookId(book.id)} className="flex-1 rounded-xl border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:bg-white/5">Continuar</button>
                    <button onClick={() => abrirEditarLibro(book)} className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 hover:bg-amber-500/20">Editar progreso</button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-4xl border border-white/6 bg-black/20 p-4 md:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por titulo o autor..." className="w-full rounded-2xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-3 text-sm text-zinc-100 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:flex">
            <select value={filtroGenero} onChange={(e) => setFiltroGenero(e.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200">
              <option value="todos">Genero</option>
              {genres.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200">
              {ESTADOS.map((e) => <option key={e.value} value={e.value}>{e.label}</option>)}
            </select>
            <select value={orden} onChange={(e) => setOrden(e.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200">
              <option value="reciente">Reciente</option>
              <option value="titulo">Titulo</option>
              <option value="autor">Autor</option>
              <option value="progreso">Progreso</option>
            </select>
            <button onClick={() => setSoloFavoritos((v) => !v)} className={`rounded-2xl border px-3 py-2 text-sm ${soloFavoritos ? "border-amber-400/30 bg-amber-500/15 text-amber-200" : "border-white/10 bg-white/5 text-zinc-300"}`}>
              <Filter className="mr-1 inline h-3.5 w-3.5" /> Favoritos
            </button>
          </div>
          <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
            <button onClick={() => setViewMode("grid")} className={`rounded-full px-2 py-1 ${viewMode === "grid" ? "bg-amber-500/20 text-amber-200" : "text-zinc-400"}`}><LayoutGrid className="h-4 w-4" /></button>
            <button onClick={() => setViewMode("list")} className={`rounded-full px-2 py-1 ${viewMode === "list" ? "bg-amber-500/20 text-amber-200" : "text-zinc-400"}`}><List className="h-4 w-4" /></button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.55fr,0.95fr]">
        <div className="space-y-6">
          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Generos</h3>
              <button onClick={abrirCrearGenero} className="rounded-xl border border-dashed border-white/10 px-3 py-1.5 text-xs text-zinc-400 hover:bg-white/5"><Plus className="mr-1 inline h-3.5 w-3.5" /> Agregar genero</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {genreCards.map((g) => {
                const Icon = getIconoGenero(g.name);
                return (
                  <article key={g.name} className="rounded-2xl border border-white/6 bg-white/[0.03] p-4">
                    <div className="flex items-center gap-2"><Icon className="h-4 w-4 text-amber-300" /><p className="font-medium text-zinc-200">{g.name}</p></div>
                    <p className="mt-2 text-xs text-zinc-500">Libros: {g.count}</p>
                    <p className="text-xs text-zinc-500">Progreso promedio: {g.avg}%</p>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium uppercase tracking-wider text-zinc-500">Libros</h3>
            </div>
            {loading ? (
              <p className="text-sm text-zinc-500">Cargando...</p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-zinc-500">No hay libros para estos filtros.</p>
            ) : (
              <div className={viewMode === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" : "space-y-2"}>
                {filtered.map(({ book, meta }) => (
                  <article key={book.id} className={`rounded-3xl border transition ${selectedBookId === book.id ? "border-amber-500/30 bg-amber-500/10" : "border-white/6 bg-white/[0.03]"}`}>
                    <div onClick={() => setSelectedBookId(book.id)} className={viewMode === "grid" ? "cursor-pointer" : "flex cursor-pointer items-center gap-3 p-3"}>
                      <img src={meta.coverImage || PORTADA_DEFECTO} alt={meta.title} className={viewMode === "grid" ? "aspect-[2/3] w-full rounded-t-3xl object-cover" : "h-20 w-14 rounded-xl object-cover"} />
                      <div className={viewMode === "grid" ? "p-3" : "min-w-0 flex-1"}>
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-2 text-sm font-semibold text-zinc-100">{meta.title}</p>
                          <button onClick={(e) => { e.stopPropagation(); patchMeta(book.id, { isFavorite: !meta.isFavorite }); }} className="rounded-full p-1 text-zinc-500 hover:bg-white/5">
                            <Star className={`h-4 w-4 ${meta.isFavorite ? "fill-amber-300 text-amber-300" : ""}`} />
                          </button>
                        </div>
                        <p className="text-xs text-zinc-500">{meta.author}</p>
                        <p className="text-xs text-zinc-500">{meta.genre}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                          <span className={`rounded-full px-2 py-0.5 ${statusPill(meta.status)}`}>{meta.status}</span>
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-zinc-300">{meta.progress}%</span>
                        </div>
                        <p className="mt-1 text-[11px] text-zinc-500">{meta.pagesRead}/{meta.totalPages} paginas</p>
                        <p className="text-[11px] text-zinc-500">Valoracion: {meta.rating}/5</p>
                      </div>
                    </div>
                    <div className="flex gap-1 p-2 pt-0">
                      <button onClick={() => abrirEditarLibro(book)} className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5"><Pencil className="h-3.5 w-3.5" /></button>
                      <button onClick={() => eliminarLibro(book.id)} className="rounded-full p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
                      <button onClick={() => patchMeta(book.id, { status: "terminado", progress: 100, finishedAt: new Date().toISOString().slice(0, 10), pagesRead: meta.totalPages })} className="rounded-full p-1.5 text-zinc-500 hover:bg-emerald-500/10 hover:text-emerald-300"><CheckCircle2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">Detalle del libro</p>
            {!selected ? (
              <p className="mt-3 text-sm text-zinc-500">Selecciona un libro para ver detalle.</p>
            ) : (
              <div className="mt-3 space-y-3">
                <img src={selected.meta.coverImage || PORTADA_DEFECTO} alt={selected.meta.title} className="h-52 w-full rounded-3xl object-cover" />
                <h3 className="text-xl font-semibold text-zinc-100">{selected.meta.title}</h3>
                <p className="text-sm text-zinc-500">{selected.meta.author}</p>
                <p className="text-sm text-zinc-400">{selected.meta.description || "Sin sinopsis"}</p>
                <div className="grid grid-cols-2 gap-2 text-sm text-zinc-300">
                  <div>Genero: <span className="text-zinc-400">{selected.meta.genre}</span></div>
                  <div>Estado: <span className="text-zinc-400">{selected.meta.status}</span></div>
                  <div>Progreso: <span className="text-zinc-400">{selected.meta.progress}%</span></div>
                  <div>Paginas: <span className="text-zinc-400">{selected.meta.pagesRead}/{selected.meta.totalPages}</span></div>
                  <div>Inicio: <span className="text-zinc-400">{selected.meta.startedAt || "—"}</span></div>
                  <div>Finalizacion: <span className="text-zinc-400">{selected.meta.finishedAt || "—"}</span></div>
                  <div>Valoracion: <span className="text-zinc-400">{selected.meta.rating}/5</span></div>
                  <div>Ultimo leido: <span className="text-zinc-400">{selected.meta.lastReadAt || "—"}</span></div>
                </div>
                <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-sm text-zinc-300">
                  <p className="inline-flex items-center gap-1"><FileText className="h-4 w-4 text-zinc-400" /> Notas: <span className="text-zinc-400">{selected.meta.notes || "Sin notas"}</span></p>
                  <p className="mt-2 inline-flex items-start gap-1"><Quote className="mt-0.5 h-4 w-4 text-zinc-400" /> Citas: <span className="text-zinc-400">{selected.meta.quotes.join(" · ") || "Sin citas"}</span></p>
                  <p className="mt-2 inline-flex items-center gap-1"><Clock3 className="h-4 w-4 text-zinc-400" /> Tiempo restante: <span className="text-zinc-400">~{Math.max(1, Math.round((selected.meta.totalPages - selected.meta.pagesRead) / 35))}h</span></p>
                  <p className="mt-2 inline-flex items-center gap-1"><Target className="h-4 w-4 text-zinc-400" /> Recurso: <span className="text-zinc-400">{selected.meta.fileResource || "—"}</span></p>
                </div>
                <button onClick={() => abrirEditarLibro(selected.book)} className="w-full rounded-xl border border-amber-500/20 bg-amber-500/10 py-2 text-sm text-amber-200 hover:bg-amber-500/20">Editar detalle</button>
              </div>
            )}
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">Secciones inteligentes</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-zinc-300">Leyendo ahora: {readingNow.map((x) => x.meta.title).join(", ") || "—"}</div>
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-zinc-300">Proximos a leer: {smart.proximos.map((x) => x.meta.title).join(", ") || "—"}</div>
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-zinc-300">Terminados recientemente: {smart.termRec.map((x) => x.meta.title).join(", ") || "—"}</div>
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-zinc-300">Favoritos: {smart.favoritos.map((x) => x.meta.title).join(", ") || "—"}</div>
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-3 text-zinc-300">Mas avanzados: {smart.avanzados.map((x) => x.meta.title).join(", ") || "—"}</div>
              <div className="rounded-2xl border border-amber-400/20 bg-amber-500/10 p-3 text-zinc-200">Lectura del mes: {smart.lecturaMes?.meta.title || "—"}</div>
            </div>
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">Seguimiento lector</p>
            <div className="mt-3 space-y-3 text-xs text-zinc-400">
              <div>
                <p className="mb-1 inline-flex items-center gap-1"><BarChart3 className="h-4 w-4" /> Paginas por semana</p>
                <div className="flex h-16 items-end gap-1">
                  {analytics.pagesByWeek.map((p) => <div key={p.label} className="flex-1 rounded-t bg-amber-500/40" style={{ height: `${Math.min(100, p.value)}%` }} title={`${p.label}: ${p.value}`} />)}
                </div>
              </div>
              <p>Libros terminados por mes: {analytics.finishedByMonth.map((m) => `${m.month.slice(5)}:${m.value}`).join(" | ")}</p>
              <p>Racha de lectura: {stats.streak} dias</p>
              <p>Promedio diario: {analytics.averageDaily} paginas</p>
              <p>Objetivo mensual: {analytics.monthlyGoal} paginas</p>
              <p>Cumplimiento mensual: {analytics.monthlyPct}%</p>
              <div className="h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-400/80" style={{ width: `${analytics.monthlyPct}%` }} /></div>
            </div>
          </section>
        </div>
      </section>

      {modalLibro && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">{editLibro ? "Editar libro" : "Nuevo libro"}</h3>
              <button onClick={() => setModalLibro(false)} className="rounded-full p-2 text-zinc-500 hover:bg-white/5"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input value={titulo} onChange={(e) => setTitulo(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Titulo" />
                <input value={autor} onChange={(e) => setAutor(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Autor" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <select value={generoId} onChange={(e) => setGeneroId(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none">
                  <option value="">Sin genero</option>
                  {generos.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                </select>
                <select value={estado} onChange={(e) => setEstado(e.target.value as ReadingStatus)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none">
                  {ESTADOS.filter((e) => e.value !== "todos").map((e) => <option key={e.value} value={e.value}>{e.label}</option>)}
                </select>
                <input type="number" min={0} max={5} step={1} value={rating} onChange={(e) => setRating(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Valoracion 0-5" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input type="number" min={0} value={pagesRead} onChange={(e) => setPagesRead(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Paginas leidas" />
                <input type="number" min={1} value={totalPages} onChange={(e) => setTotalPages(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Paginas totales" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <input type="date" value={startedAt} onChange={(e) => setStartedAt(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" />
                <input type="date" value={finishedAt} onChange={(e) => setFinishedAt(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" />
                <input type="date" value={lastReadAt} onChange={(e) => setLastReadAt(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" />
              </div>
              <input value={imagenUrl} onChange={(e) => setImagenUrl(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="URL portada" />
              <input value={fileResource} onChange={(e) => setFileResource(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Recurso/archivo vinculado" />
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Sinopsis" />
              <textarea value={notas} onChange={(e) => setNotas(e.target.value)} rows={2} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Notas" />
              <textarea value={quotesText} onChange={(e) => setQuotesText(e.target.value)} rows={2} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Citas destacadas (una por linea)" />
              <label className="inline-flex items-center gap-2 text-sm text-zinc-300"><input type="checkbox" checked={isFavorite} onChange={(e) => setIsFavorite(e.target.checked)} /> Favorito</label>
            </div>
            <div className="mt-6 flex gap-3">
              {editLibro && <button onClick={() => eliminarLibro(editLibro.id)} className="rounded-2xl border border-red-500/20 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10">Eliminar</button>}
              <button onClick={guardarLibro} className="flex-1 rounded-2xl bg-amber-500/20 py-2.5 text-sm font-medium text-amber-300 hover:bg-amber-500/30">Guardar</button>
            </div>
          </div>
        </div>
      )}

      {modalGenero && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">Nuevo genero</h3>
              <button onClick={() => setModalGenero(false)} className="rounded-full p-2 text-zinc-500 hover:bg-white/5"><X className="h-5 w-5" /></button>
            </div>
            <input value={nombreGenero} onChange={(e) => setNombreGenero(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none" placeholder="Ej: Fantasia oscura" />
            <div className="mt-6 flex gap-3">
              <button onClick={() => setModalGenero(false)} className="flex-1 rounded-2xl border border-white/10 py-2.5 text-sm text-zinc-400">Cancelar</button>
              <button onClick={guardarGenero} className="flex-1 rounded-2xl bg-amber-500/20 py-2.5 text-sm font-medium text-amber-300 hover:bg-amber-500/30">Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
