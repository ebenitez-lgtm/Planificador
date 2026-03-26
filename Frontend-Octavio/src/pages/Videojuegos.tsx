import { useEffect, useMemo, useState } from "react";
import {
  Gamepad2,
  Plus,
  Pencil,
  Trash2,
  Trophy,
  X,
  Search,
  CheckCircle2,
  Star,
  StarOff,
  Hourglass,
  List,
  LayoutGrid,
  Filter,
  Monitor,
  Smartphone,
  Cpu,
  Target,
  Clock3,
  Medal,
  Sparkles,
} from "lucide-react";
import { api, type Game, type Achievement } from "../api/client";

type GameStatus = "pendiente" | "jugando" | "completado" | "pausado" | "abandonado";
type GamePriority = "baja" | "media" | "alta";
type ViewMode = "grid" | "list";

type GameMeta = {
  id: number;
  title: string;
  description: string;
  platform: string;
  genre: string;
  status: GameStatus;
  progress: number;
  hoursPlayed: number;
  priority: GamePriority;
  hasEmulator: boolean;
  emulatorName: string;
  hasApk: boolean;
  apkName: string;
  notes: string;
  isFavorite: boolean;
  addedAt: string;
  coverImage: string;
  objectives: string[];
  nextGoal: string;
};

type GameView = {
  game: Game;
  meta: GameMeta;
  achievementsUnlocked: number;
  achievementsTotal: number;
};

const LS_META_KEY = "bankai_videojuegos_meta_v1";
const LS_STEAM_ID_KEY = "bankai_steam_id64_v1";
const STATUS_OPTIONS: { value: GameStatus; label: string }[] = [
  { value: "pendiente", label: "Pendiente" },
  { value: "jugando", label: "Jugando" },
  { value: "completado", label: "Completado" },
  { value: "pausado", label: "Pausado" },
  { value: "abandonado", label: "Abandonado" },
];
const PRIORITY_OPTIONS: { value: GamePriority; label: string }[] = [
  { value: "baja", label: "Baja" },
  { value: "media", label: "Media" },
  { value: "alta", label: "Alta" },
];
const PLATFORM_ORDER = [
  "PC",
  "PS2",
  "PS3",
  "PS4",
  "PSP",
  "Switch",
  "Xbox",
  "Android / APK",
  "Emuladores",
  "Otros",
];

const PLATFORM_CATALOG = [
  "PC",
  "Steam Deck",
  "Nintendo Entertainment System (NES)",
  "Super Nintendo (SNES)",
  "Nintendo 64",
  "Nintendo GameCube",
  "Nintendo Wii",
  "Nintendo Wii U",
  "Nintendo Switch",
  "Nintendo Switch 2",
  "Game Boy",
  "Game Boy Color",
  "Game Boy Advance",
  "Nintendo DS",
  "Nintendo 3DS",
  "PlayStation 1 (PS1)",
  "PlayStation 2 (PS2)",
  "PlayStation 3 (PS3)",
  "PlayStation 4 (PS4)",
  "PlayStation 5 (PS5)",
  "PlayStation Portable (PSP)",
  "PlayStation Vita",
  "Xbox",
  "Xbox 360",
  "Xbox One",
  "Xbox Series X/S",
  "Sega Master System",
  "Sega Mega Drive / Genesis",
  "Sega Saturn",
  "Sega Dreamcast",
  "Neo Geo",
  "Atari 2600",
  "Atari 5200",
  "Atari 7800",
  "Atari Jaguar",
  "Commodore 64",
  "MSX",
  "Arcade",
  "Android / APK",
  "iOS",
  "Web / Browser",
  "Cloud Gaming",
  "Emuladores",
  "RetroArch",
  "Dolphin",
  "PCSX2",
  "RPCS3",
  "PPSSPP",
  "Citra",
  "Yuzu",
  "Ryujinx",
  "MAME",
  "Otro",
];

function normalizePlatform(input?: string | null) {
  const p = (input ?? "").toLowerCase();
  if (!p) return "Otros";
  if (p.includes("pc")) return "PC";
  if (p.includes("ps2")) return "PS2";
  if (p.includes("ps3")) return "PS3";
  if (p.includes("ps4")) return "PS4";
  if (p.includes("psp")) return "PSP";
  if (p.includes("switch")) return "Switch";
  if (p.includes("xbox")) return "Xbox";
  if (p.includes("android") || p.includes("apk")) return "Android / APK";
  if (p.includes("emulador")) return "Emuladores";
  return input ?? "Otros";
}

function platformIcon(platform: string) {
  if (platform === "PC") return <Monitor className="h-4 w-4 text-sky-300" />;
  if (platform === "Android / APK") return <Smartphone className="h-4 w-4 text-emerald-300" />;
  if (platform === "Emuladores") return <Cpu className="h-4 w-4 text-violet-300" />;
  return <Gamepad2 className="h-4 w-4 text-zinc-300" />;
}

function statusPill(status: GameStatus) {
  if (status === "jugando") return "bg-sky-500/20 text-sky-300";
  if (status === "completado") return "bg-emerald-500/20 text-emerald-300";
  if (status === "pausado") return "bg-amber-500/20 text-amber-300";
  if (status === "abandonado") return "bg-rose-500/20 text-rose-300";
  return "bg-zinc-500/20 text-zinc-300";
}

function priorityPill(priority: GamePriority) {
  if (priority === "alta") return "bg-fuchsia-500/20 text-fuchsia-300";
  if (priority === "media") return "bg-violet-500/20 text-violet-300";
  return "bg-zinc-500/20 text-zinc-300";
}

function parseProgress(raw?: string | null) {
  if (!raw) return 0;
  const match = raw.match(/(\d+)\s*%/);
  const n = match ? Number(match[0]) : 0;
  return Math.max(0, Math.min(100, n));
}

function toHours(minutes?: number | null) {
  if (!minutes || minutes <= 0) return 0;
  return Math.round((minutes / 60) * 10) / 10;
}

function steamCoverUrl(game: Game) {
  if (!game.steamAppId) return "";
  return `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.steamAppId}/header.jpg`;
}

function parseSteamId64(input: string) {
  const raw = input.trim();
  if (!raw) return "";

  // Caso 1: pega directamente el steamId64.
  if (/^\d{17}$/.test(raw)) return raw;

  // Caso 2: pega URL tipo https://steamcommunity.com/profiles/7656.../
  const profilesMatch = raw.match(/steamcommunity\.com\/profiles\/(\d{17})/i);
  if (profilesMatch?.[1]) return profilesMatch[1];

  return "";
}

function defaultMeta(game: Game): GameMeta {
  const platform = normalizePlatform(game.platform);
  const isApk = platform === "Android / APK";
  const isEmu = platform === "Emuladores";
  return {
    id: game.id,
    title: game.name ?? `Juego ${game.id}`,
    description: "",
    platform,
    genre: "Accion",
    status: "pendiente",
    progress: parseProgress(game.currentProgress),
    hoursPlayed: toHours(game.totalPlaytimeMinutes),
    priority: "media",
    hasEmulator: isEmu,
    emulatorName: isEmu ? "RetroArch" : "",
    hasApk: isApk,
    apkName: isApk ? `${game.name ?? "Juego"}.apk` : "",
    notes: "",
    isFavorite: false,
    addedAt: new Date().toISOString().slice(0, 10),
    coverImage: "",
    objectives: ["Terminar historia principal"],
    nextGoal: "Completar el siguiente capitulo",
  };
}

export default function Videojuegos() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGameId, setSelectedGameId] = useState<number | null>(null);
  const [achievementsByGame, setAchievementsByGame] = useState<Record<number, Achievement[]>>({});
  const [metaMap, setMetaMap] = useState<Record<number, GameMeta>>({});
  const [metaHydrated, setMetaHydrated] = useState(false);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [genreFilter, setGenreFilter] = useState("todos");
  const [priorityFilter, setPriorityFilter] = useState("todos");
  const [onlyResources, setOnlyResources] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [steamIdInput, setSteamIdInput] = useState("");
  const [importingSteam, setImportingSteam] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [hiddenSteamCovers, setHiddenSteamCovers] = useState<Record<number, boolean>>({});
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState("PC");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("Accion");
  const [status, setStatus] = useState<GameStatus>("pendiente");
  const [progress, setProgress] = useState("0");
  const [hoursPlayed, setHoursPlayed] = useState("0");
  const [priority, setPriority] = useState<GamePriority>("media");
  const [hasEmulator, setHasEmulator] = useState(false);
  const [emulatorName, setEmulatorName] = useState("");
  const [hasApk, setHasApk] = useState(false);
  const [apkName, setApkName] = useState("");
  const [notes, setNotes] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [coverImage, setCoverImage] = useState("");
  const [objectivesText, setObjectivesText] = useState("");
  const [nextGoal, setNextGoal] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_META_KEY);
      if (raw) setMetaMap(JSON.parse(raw));
    } catch {
      // ignore
    }
    setMetaHydrated(true);
  }, []);

  useEffect(() => {
    if (!metaHydrated) return;
    localStorage.setItem(LS_META_KEY, JSON.stringify(metaMap));
  }, [metaMap, metaHydrated]);

  useEffect(() => {
    const storedSteamId = localStorage.getItem(LS_STEAM_ID_KEY);
    if (storedSteamId) setSteamIdInput(storedSteamId);
  }, []);

  useEffect(() => {
    api.videojuegos
      .listGames()
      .then((list) => {
        setGames(list);
        if (!selectedGameId && list.length > 0) setSelectedGameId(list[0].id);
      })
      .catch(() => setGames([]))
      .finally(() => setLoading(false));
  }, [selectedGameId]);

  const reloadGames = async () => {
    const list = await api.videojuegos.listGames();
    setGames(list);
    if (!selectedGameId && list.length > 0) setSelectedGameId(list[0].id);
  };

  const importarSteam = async () => {
    const steamId = parseSteamId64(steamIdInput);
    if (!steamId) {
      alert("Ingresá un SteamID64 válido o una URL de perfil tipo /profiles/...");
      return;
    }
    try {
      setImportingSteam(true);
      await api.videojuegos.importSteam(steamId, true);
      localStorage.setItem(LS_STEAM_ID_KEY, steamId);
      await reloadGames();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "No se pudo importar desde Steam";
      alert(msg);
    } finally {
      setImportingSteam(false);
    }
  };

  useEffect(() => {
    if (games.length === 0) return;
    Promise.all(
      games.map((g) =>
        api.videojuegos
          .listAchievements(g.id)
          .then((a) => [g.id, a] as const)
          .catch(() => [g.id, []] as const)
      )
    ).then((entries) => {
      const next: Record<number, Achievement[]> = {};
      entries.forEach(([id, list]) => {
        next[id] = list;
      });
      setAchievementsByGame(next);
    });
  }, [games]);

  useEffect(() => {
    if (games.length === 0) return;
    setMetaMap((prev) => {
      const next = { ...prev };
      games.forEach((g) => {
        if (!next[g.id]) next[g.id] = defaultMeta(g);
        else {
          next[g.id] = {
            ...next[g.id],
            title: g.name ?? next[g.id].title,
            platform: normalizePlatform(g.platform ?? next[g.id].platform),
            progress: parseProgress(g.currentProgress) || next[g.id].progress,
            hoursPlayed:
              g.totalPlaytimeMinutes != null
                ? toHours(g.totalPlaytimeMinutes)
                : next[g.id].hoursPlayed,
          };
        }
      });
      return next;
    });
  }, [games]);

  const allGameViews = useMemo<GameView[]>(() => {
    return games.map((game) => {
      const meta = metaMap[game.id] ?? defaultMeta(game);
      const achievements = achievementsByGame[game.id] ?? [];
      const unlockedFromDb = game.achievementsCompleted ?? 0;
      const totalFromDb = game.achievementsTotal ?? 0;
      const unlocked = achievements.length > 0 ? achievements.filter((a) => a.completed).length : unlockedFromDb;
      const total = achievements.length > 0 ? achievements.length : totalFromDb;
      return {
        game,
        meta,
        achievementsUnlocked: unlocked,
        achievementsTotal: total,
      };
    });
  }, [games, metaMap, achievementsByGame]);

  const selected = allGameViews.find((g) => g.game.id === selectedGameId) ?? null;

  const filteredGames = useMemo(() => {
    return allGameViews.filter(({ meta }) => {
      if (
        search &&
        !meta.title.toLowerCase().includes(search.toLowerCase()) &&
        !meta.genre.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      if (platformFilter !== "todos" && meta.platform !== platformFilter) return false;
      if (statusFilter !== "todos" && meta.status !== statusFilter) return false;
      if (genreFilter !== "todos" && meta.genre !== genreFilter) return false;
      if (priorityFilter !== "todos" && meta.priority !== priorityFilter) return false;
      if (onlyResources && !meta.hasApk && !meta.hasEmulator) return false;
      return true;
    });
  }, [allGameViews, search, platformFilter, statusFilter, genreFilter, priorityFilter, onlyResources]);

  const groupedByPlatform = useMemo(() => {
    const map: Record<string, GameView[]> = {};
    filteredGames.forEach((g) => {
      const p = g.meta.platform || "Otros";
      if (!map[p]) map[p] = [];
      map[p].push(g);
    });
    const ordered = PLATFORM_ORDER.filter((p) => map[p]?.length).map((p) => ({
      platform: p,
      games: map[p],
    }));
    const extras = Object.keys(map)
      .filter((p) => !PLATFORM_ORDER.includes(p))
      .sort((a, b) => a.localeCompare(b))
      .map((p) => ({
        platform: p,
        games: map[p],
      }));
    return [...ordered, ...extras];
  }, [filteredGames]);

  const totalAchievements = useMemo(
    () =>
      allGameViews.reduce(
        (acc, g) => {
          acc.unlocked += g.achievementsUnlocked;
          acc.total += g.achievementsTotal;
          return acc;
        },
        { unlocked: 0, total: 0 }
      ),
    [allGameViews]
  );

  const stats = useMemo(
    () => ({
      total: allGameViews.length,
      jugando: allGameViews.filter((g) => g.meta.status === "jugando").length,
      pendientes: allGameViews.filter((g) => g.meta.status === "pendiente").length,
      completados: allGameViews.filter((g) => g.meta.status === "completado").length,
      pausados: allGameViews.filter((g) => g.meta.status === "pausado").length,
      logros: `${totalAchievements.unlocked}/${totalAchievements.total}`,
    }),
    [allGameViews, totalAchievements]
  );

  const genres = useMemo(
    () => Array.from(new Set(allGameViews.map((g) => g.meta.genre))).filter(Boolean),
    [allGameViews]
  );
  const platforms = useMemo(
    () => Array.from(new Set(allGameViews.map((g) => g.meta.platform))).filter(Boolean),
    [allGameViews]
  );

  const smartSections = useMemo(() => {
    const sortedByDate = [...allGameViews].sort((a, b) => b.meta.addedAt.localeCompare(a.meta.addedAt));
    const sortedByProgress = [...allGameViews]
      .filter((g) => g.meta.status !== "completado")
      .sort((a, b) => b.meta.progress - a.meta.progress);
    const sortedByPriority = [...allGameViews]
      .filter((g) => g.meta.status !== "completado" && g.meta.status !== "abandonado")
      .sort((a, b) => {
        const rank = { alta: 3, media: 2, baja: 1 };
        return rank[b.meta.priority] - rank[a.meta.priority];
      });
    return {
      jugandoAhora: allGameViews.filter((g) => g.meta.status === "jugando").slice(0, 3),
      backlog: allGameViews
        .filter((g) => g.meta.status === "pendiente" || g.meta.status === "pausado")
        .slice(0, 4),
      proximosTerminar: sortedByProgress.filter((g) => g.meta.progress >= 70).slice(0, 3),
      favoritos: allGameViews.filter((g) => g.meta.isFavorite).slice(0, 4),
      ultimos: sortedByDate.slice(0, 4),
      recomendadoHoy: sortedByPriority[0] ?? null,
    };
  }, [allGameViews]);

  const patchMeta = (id: number, patch: Partial<GameMeta>) => {
    setMetaMap((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? defaultMeta(games.find((g) => g.id === id) ?? ({ id } as Game))),
        ...patch,
      },
    }));
  };

  const abrirCrear = () => {
    setEditingId(null);
    setName("");
    setPlatform("PC");
    setDescription("");
    setGenre("Accion");
    setStatus("pendiente");
    setProgress("0");
    setHoursPlayed("0");
    setPriority("media");
    setHasEmulator(false);
    setEmulatorName("");
    setHasApk(false);
    setApkName("");
    setNotes("");
    setIsFavorite(false);
    setCoverImage("");
    setObjectivesText("");
    setNextGoal("");
    setEditMode(false);
    setModalOpen(true);
  };

  const abrirEditar = (view: GameView) => {
    const { game, meta } = view;
    setEditingId(game.id);
    setName(meta.title);
    setPlatform(meta.platform);
    setDescription(meta.description);
    setGenre(meta.genre);
    setStatus(meta.status);
    setProgress(String(meta.progress));
    setHoursPlayed(String(meta.hoursPlayed));
    setPriority(meta.priority);
    setHasEmulator(meta.hasEmulator);
    setEmulatorName(meta.emulatorName);
    setHasApk(meta.hasApk);
    setApkName(meta.apkName);
    setNotes(meta.notes);
    setIsFavorite(meta.isFavorite);
    setCoverImage(meta.coverImage);
    setObjectivesText(meta.objectives.join("\n"));
    setNextGoal(meta.nextGoal);
    setEditMode(true);
    setModalOpen(true);
  };

  const guardar = async () => {
    if (!name.trim()) return;
    const safeProgress = Math.max(0, Math.min(100, Number(progress || 0)));
    const safeHours = Math.max(0, Number(hoursPlayed || 0));
    const normalizedPlatform = normalizePlatform(platform);

    try {
      if (editMode && editingId) {
        const updated = await api.videojuegos.updateGame(editingId, {
          name: name.trim(),
          platform: normalizedPlatform,
          currentProgress: `${safeProgress}%`,
        });
        setGames((prev) => prev.map((g) => (g.id === editingId ? updated : g)));
        patchMeta(editingId, {
          title: name.trim(),
          platform: normalizedPlatform,
          description: description.trim(),
          genre: genre.trim() || "Accion",
          status,
          progress: safeProgress,
          hoursPlayed: safeHours,
          priority,
          hasEmulator,
          emulatorName: hasEmulator ? emulatorName.trim() : "",
          hasApk,
          apkName: hasApk ? apkName.trim() : "",
          notes: notes.trim(),
          isFavorite,
          coverImage: coverImage.trim(),
          objectives: objectivesText
            .split("\n")
            .map((x) => x.trim())
            .filter(Boolean),
          nextGoal: nextGoal.trim(),
        });
      } else {
        const nuevo = await api.videojuegos.createGame({
          name: name.trim(),
          platform: normalizedPlatform,
          currentProgress: `${safeProgress}%`,
        });
        setGames((prev) => [nuevo, ...prev]);
        patchMeta(nuevo.id, {
          ...defaultMeta(nuevo),
          title: name.trim(),
          platform: normalizedPlatform,
          description: description.trim(),
          genre: genre.trim() || "Accion",
          status,
          progress: safeProgress,
          hoursPlayed: safeHours,
          priority,
          hasEmulator,
          emulatorName: hasEmulator ? emulatorName.trim() : "",
          hasApk,
          apkName: hasApk ? apkName.trim() : "",
          notes: notes.trim(),
          isFavorite,
          coverImage: coverImage.trim(),
          objectives: objectivesText
            .split("\n")
            .map((x) => x.trim())
            .filter(Boolean),
          nextGoal: nextGoal.trim(),
          addedAt: new Date().toISOString().slice(0, 10),
        });
        setSelectedGameId(nuevo.id);
      }
      setModalOpen(false);
    } catch {
      // ignore
    }
  };

  const eliminar = async (id: number) => {
    if (!window.confirm("¿Eliminar este juego?")) return;
    try {
      await api.videojuegos.deleteGame(id);
      setGames((prev) => prev.filter((g) => g.id !== id));
      setMetaMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      if (selectedGameId === id) setSelectedGameId(null);
      setModalOpen(false);
    } catch {
      // ignore
    }
  };

  const marcarCompletado = async (view: GameView) => {
    try {
      await api.videojuegos.updateGame(view.game.id, { currentProgress: "100%" });
      setGames((prev) =>
        prev.map((g) => (g.id === view.game.id ? { ...g, currentProgress: "100%" } : g))
      );
      patchMeta(view.game.id, { status: "completado", progress: 100 });
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(30,20,40,0.5),transparent)] p-6 md:p-8">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200)",
          }}
        />
        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10">
              <Gamepad2 className="h-6 w-6 text-violet-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-100">VIDEOJUEGOS</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Dashboard gamer personal para organizar backlog, progreso, logros y recursos.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-white/8 bg-white/5 px-3 py-2">
              <p className="text-[10px] uppercase text-zinc-500">Total</p>
              <p className="text-lg font-semibold text-zinc-100">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 px-3 py-2">
              <p className="text-[10px] uppercase text-zinc-500">Jugando</p>
              <p className="text-lg font-semibold text-sky-300">{stats.jugando}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 px-3 py-2">
              <p className="text-[10px] uppercase text-zinc-500">Pendientes</p>
              <p className="text-lg font-semibold text-amber-300">{stats.pendientes}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 px-3 py-2">
              <p className="text-[10px] uppercase text-zinc-500">Completados</p>
              <p className="text-lg font-semibold text-emerald-300">{stats.completados}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 px-3 py-2">
              <p className="text-[10px] uppercase text-zinc-500">Pausados</p>
              <p className="text-lg font-semibold text-orange-300">{stats.pausados}</p>
            </div>
            <div className="rounded-2xl border border-pink-400/20 bg-pink-500/10 px-3 py-2">
              <p className="text-[10px] uppercase text-zinc-300">Logros</p>
              <p className="text-lg font-semibold text-pink-200">{stats.logros}</p>
            </div>
          </div>
        </div>
        <div className="relative mt-4 flex justify-end">
          <div className="flex w-full flex-col items-end gap-2 md:w-auto md:flex-row md:items-center">
            <input
              value={steamIdInput}
              onChange={(e) => setSteamIdInput(e.target.value)}
              placeholder="SteamID64 (7656...)"
              className="w-full rounded-full border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-zinc-100 outline-none md:w-64"
            />
            <button
              onClick={() => void importarSteam()}
              disabled={importingSteam}
              className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/15 px-4 py-2.5 text-sm font-semibold text-sky-100 transition hover:bg-sky-500/25 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {importingSteam ? "Importando..." : "Importar Steam"}
            </button>
            <button
              onClick={abrirCrear}
              className="inline-flex items-center gap-2 rounded-full border border-pink-400/30 bg-linear-to-r from-pink-500/25 to-violet-500/20 px-5 py-2.5 text-sm font-semibold text-pink-100 transition hover:from-pink-500/35 hover:to-violet-500/30"
            >
              <Plus className="h-4 w-4" />
              Nuevo juego
            </button>
          </div>
        </div>
      </header>

      <section className="rounded-4xl border border-white/6 bg-black/20 p-4 md:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar juego o genero..."
              className="w-full rounded-2xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-3 text-sm text-zinc-100 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:flex">
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200"
            >
              <option value="todos">Plataforma</option>
              {platforms.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200"
            >
              <option value="todos">Estado</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200"
            >
              <option value="todos">Genero</option>
              {genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200"
            >
              <option value="todos">Prioridad</option>
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSearch("");
                setPlatformFilter("todos");
                setStatusFilter("todos");
                setGenreFilter("todos");
                setPriorityFilter("todos");
                setOnlyResources(false);
              }}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-300 hover:bg-white/10"
            >
              Limpiar filtros
            </button>
            <button
              onClick={() => setOnlyResources((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs ${
                onlyResources
                  ? "border-pink-400/30 bg-pink-500/20 text-pink-200"
                  : "border-white/10 bg-white/5 text-zinc-300"
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              Solo emulador/APK
            </button>
            <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`rounded-full px-2 py-1 ${viewMode === "grid" ? "bg-pink-500/20 text-pink-200" : "text-zinc-400"}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`rounded-full px-2 py-1 ${viewMode === "list" ? "bg-pink-500/20 text-pink-200" : "text-zinc-400"}`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr,0.9fr]">
        <div className="space-y-6">
          {loading ? (
            <div className="rounded-4xl border border-white/6 bg-black/20 p-6 text-sm text-zinc-500">
              Cargando juegos...
            </div>
          ) : groupedByPlatform.length === 0 ? (
            <div className="rounded-4xl border border-white/6 bg-black/20 p-6 text-sm text-zinc-500">
              No hay juegos para los filtros seleccionados.
            </div>
          ) : (
            groupedByPlatform.map((group) => (
              <section
                key={group.platform}
                className="rounded-4xl border border-white/6 bg-black/20 p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-2 text-base font-semibold text-zinc-100">
                    {platformIcon(group.platform)}
                    {group.platform}
                  </h3>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
                    {group.games.length} juegos
                  </span>
                </div>
                <div
                  className={
                    viewMode === "grid"
                      ? "grid gap-3 sm:grid-cols-2"
                      : "space-y-3"
                  }
                >
                  {group.games.map((item) => (
                    <article
                      key={item.game.id}
                      onClick={() => setSelectedGameId(item.game.id)}
                      className={`cursor-pointer rounded-3xl border p-3 transition ${
                        selectedGameId === item.game.id
                          ? "border-pink-400/25 bg-pink-500/10"
                          : "border-white/6 bg-white/3 hover:bg-white/5"
                      }`}
                    >
                      <div className={viewMode === "grid" ? "space-y-3" : "flex items-center gap-4"}>
                        <div className="h-24 w-full overflow-hidden rounded-2xl border border-white/6 bg-gradient-to-br from-white/10 to-transparent sm:h-28">
                          {item.meta.coverImage || (steamCoverUrl(item.game) && !hiddenSteamCovers[item.game.id]) ? (
                            <img
                              src={item.meta.coverImage || steamCoverUrl(item.game)}
                              alt={item.meta.title}
                              className="h-full w-full object-cover"
                              onError={() =>
                                setHiddenSteamCovers((prev) => ({ ...prev, [item.game.id]: true }))
                              }
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Gamepad2 className="h-8 w-8 text-zinc-500" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="truncate font-semibold text-zinc-100">
                              {item.meta.title}
                            </h4>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                patchMeta(item.game.id, { isFavorite: !item.meta.isFavorite });
                              }}
                              className="rounded-full p-1.5 text-zinc-400 hover:bg-white/5"
                              title="Favorito"
                            >
                              {item.meta.isFavorite ? (
                                <Star className="h-4 w-4 text-amber-300" />
                              ) : (
                                <StarOff className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-zinc-500">{item.meta.platform}</p>
                          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                            <span className={`rounded-full px-2 py-0.5 ${statusPill(item.meta.status)}`}>
                              {item.meta.status}
                            </span>
                            <span className={`rounded-full px-2 py-0.5 ${priorityPill(item.meta.priority)}`}>
                              {item.meta.priority}
                            </span>
                            {item.meta.hasEmulator && (
                              <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-violet-300">
                                Emulador
                              </span>
                            )}
                            {item.meta.hasApk && (
                              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                                APK
                              </span>
                            )}
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
                            <span>Progreso: {item.meta.progress}%</span>
                            <span>Horas: {item.meta.hoursPlayed}h</span>
                            <span>
                              Logros: {item.achievementsUnlocked}/{item.achievementsTotal}
                            </span>
                            <span>Genero: {item.meta.genre}</span>
                          </div>
                          <div className="mt-3 flex gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                abrirEditar(item);
                              }}
                              className="rounded-full p-2 text-zinc-400 hover:bg-white/5"
                              title="Editar"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                eliminar(item.game.id);
                              }}
                              className="rounded-full p-2 text-zinc-400 hover:bg-red-500/10 hover:text-red-300"
                              title="Eliminar"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                void marcarCompletado(item);
                              }}
                              className="rounded-full p-2 text-zinc-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                              title="Marcar completado"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>

        <div className="space-y-6">
          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
              Detalle del juego
            </p>
            {!selected ? (
              <p className="mt-3 text-sm text-zinc-500">Seleccioná un juego para ver el detalle.</p>
            ) : (
              <>
                <div className="mt-3 h-44 overflow-hidden rounded-3xl border border-white/6 bg-white/5">
                  {selected.meta.coverImage || (steamCoverUrl(selected.game) && !hiddenSteamCovers[selected.game.id]) ? (
                    <img
                      src={selected.meta.coverImage || steamCoverUrl(selected.game)}
                      alt={selected.meta.title}
                      className="h-full w-full object-cover"
                      onError={() =>
                        setHiddenSteamCovers((prev) => ({ ...prev, [selected.game.id]: true }))
                      }
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Gamepad2 className="h-10 w-10 text-zinc-500" />
                    </div>
                  )}
                </div>
                <h2 className="mt-4 text-xl font-semibold text-zinc-100">{selected.meta.title}</h2>
                <p className="mt-1 text-sm text-zinc-500">{selected.meta.description || "Sin descripcion"}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => abrirEditar(selected)}
                    className="inline-flex items-center gap-2 rounded-full border border-pink-400/20 bg-pink-500/10 px-3 py-1.5 text-xs text-pink-200 hover:bg-pink-500/15"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar juego
                  </button>
                  <button
                    onClick={() => void marcarCompletado(selected)}
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/15"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Marcar completado
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-zinc-300">
                  <div>Plataforma: <span className="text-zinc-400">{selected.meta.platform}</span></div>
                  <div>Genero: <span className="text-zinc-400">{selected.meta.genre}</span></div>
                  <div>Estado: <span className="text-zinc-400">{selected.meta.status}</span></div>
                  <div>Prioridad: <span className="text-zinc-400">{selected.meta.priority}</span></div>
                  <div>Progreso: <span className="text-zinc-400">{selected.meta.progress}%</span></div>
                  <div>Horas: <span className="text-zinc-400">{selected.meta.hoursPlayed}h</span></div>
                  <div>Logros: <span className="text-zinc-400">{selected.achievementsUnlocked}/{selected.achievementsTotal}</span></div>
                  <div>Agregado: <span className="text-zinc-400">{selected.meta.addedAt}</span></div>
                </div>
                <div className="mt-4 space-y-2 rounded-2xl border border-white/6 bg-white/3 p-3 text-sm text-zinc-300">
                  <p>Notas: <span className="text-zinc-400">{selected.meta.notes || "Sin notas"}</span></p>
                  <p>Emulador: <span className="text-zinc-400">{selected.meta.hasEmulator ? selected.meta.emulatorName || "Si" : "No"}</span></p>
                  <p>APK: <span className="text-zinc-400">{selected.meta.hasApk ? selected.meta.apkName || "Si" : "No"}</span></p>
                  <p>Objetivos: <span className="text-zinc-400">{selected.meta.objectives.join(" · ") || "Sin objetivos"}</span></p>
                  <p>Proxima meta: <span className="text-zinc-400">{selected.meta.nextGoal || "Sin sugerencia"}</span></p>
                </div>
              </>
            )}
          </section>

          <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">Bloques inteligentes</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <span className="inline-flex items-center gap-1 text-zinc-400"><Sparkles className="h-4 w-4" /> Jugando ahora</span>
                <p className="mt-1 text-zinc-200">{smartSections.jugandoAhora.map((g) => g.meta.title).join(", ") || "—"}</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <span className="inline-flex items-center gap-1 text-zinc-400"><Hourglass className="h-4 w-4" /> Backlog</span>
                <p className="mt-1 text-zinc-200">{smartSections.backlog.map((g) => g.meta.title).join(", ") || "—"}</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <span className="inline-flex items-center gap-1 text-zinc-400"><Target className="h-4 w-4" /> Proximos a terminar</span>
                <p className="mt-1 text-zinc-200">{smartSections.proximosTerminar.map((g) => g.meta.title).join(", ") || "—"}</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <span className="inline-flex items-center gap-1 text-zinc-400"><Star className="h-4 w-4" /> Favoritos</span>
                <p className="mt-1 text-zinc-200">{smartSections.favoritos.map((g) => g.meta.title).join(", ") || "—"}</p>
              </div>
              <div className="rounded-2xl border border-white/6 bg-white/3 p-3 text-zinc-300">
                <span className="inline-flex items-center gap-1 text-zinc-400"><Clock3 className="h-4 w-4" /> Ultimos agregados</span>
                <p className="mt-1 text-zinc-200">{smartSections.ultimos.map((g) => g.meta.title).join(", ") || "—"}</p>
              </div>
              <div className="rounded-2xl border border-pink-400/20 bg-pink-500/10 p-3 text-zinc-200">
                <span className="inline-flex items-center gap-1 text-pink-200"><Medal className="h-4 w-4" /> Recomendado para hoy</span>
                <p className="mt-1">{smartSections.recomendadoHoy?.meta.title || "No hay sugerencia por ahora"}</p>
              </div>
            </div>
          </section>
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editMode ? "Editar juego" : "Nuevo juego"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Nombre</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-pink-400/30"
                    placeholder="Ej: The Legend of Zelda"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Plataforma</label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-pink-400/30"
                  >
                    {PLATFORM_CATALOG.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Genero</label>
                  <input
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Estado</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as GameStatus)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Prioridad</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as GamePriority)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  >
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Progreso (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-zinc-400">Horas jugadas</label>
                  <input
                    type="number"
                    min={0}
                    value={hoursPlayed}
                    onChange={(e) => setHoursPlayed(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Portada (URL)</label>
                <input
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <label className="mb-2 flex items-center gap-2 text-sm text-zinc-300">
                    <input
                      type="checkbox"
                      checked={hasEmulator}
                      onChange={(e) => setHasEmulator(e.target.checked)}
                    />
                    Usa emulador
                  </label>
                  <input
                    value={emulatorName}
                    onChange={(e) => setEmulatorName(e.target.value)}
                    disabled={!hasEmulator}
                    placeholder="Nombre del emulador"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none disabled:opacity-50"
                  />
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <label className="mb-2 flex items-center gap-2 text-sm text-zinc-300">
                    <input
                      type="checkbox"
                      checked={hasApk}
                      onChange={(e) => setHasApk(e.target.checked)}
                    />
                    Tiene APK
                  </label>
                  <input
                    value={apkName}
                    onChange={(e) => setApkName(e.target.value)}
                    disabled={!hasApk}
                    placeholder="Nombre APK"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none disabled:opacity-50"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Descripcion</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Objetivos (uno por linea)</label>
                <textarea
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                  rows={2}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Proxima meta sugerida</label>
                <input
                  value={nextGoal}
                  onChange={(e) => setNextGoal(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Notas personales</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={isFavorite}
                  onChange={(e) => setIsFavorite(e.target.checked)}
                />
                Marcar como favorito
              </label>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={guardar}
                className="flex-1 rounded-full border border-pink-400/20 bg-pink-500/10 py-2.5 text-sm font-medium text-pink-200 transition hover:bg-pink-500/15"
              >
                Guardar
              </button>
              {editMode && editingId && (
                <button
                  onClick={() => eliminar(editingId)}
                  className="rounded-full border border-red-400/20 bg-red-500/10 px-4 py-2.5 text-sm text-red-200 transition hover:bg-red-500/15"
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
