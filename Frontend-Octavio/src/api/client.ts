export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const AUTH_TOKEN_KEY = "planificador_auth_token";
const AUTH_EMAIL_KEY = "planificador_auth_email";
const AUTH_NAME_KEY = "planificador_auth_name";

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getAuthEmail() {
  return localStorage.getItem(AUTH_EMAIL_KEY);
}

export function getAuthName() {
  return localStorage.getItem(AUTH_NAME_KEY);
}

export function setAuthSession(token: string, email: string, nombreCompleto?: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_EMAIL_KEY, email);
  if (nombreCompleto && nombreCompleto.trim()) {
    localStorage.setItem(AUTH_NAME_KEY, nombreCompleto.trim());
  } else {
    localStorage.removeItem(AUTH_NAME_KEY);
  }
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_EMAIL_KEY);
  localStorage.removeItem(AUTH_NAME_KEY);
}

function getAuthHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Error ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  documentos: {
    list: (modulo: DocumentoModulo) =>
      request<DocumentoArchivo[]>(`/documentos?modulo=${encodeURIComponent(modulo)}`),
    get: (id: number) => request<DocumentoArchivo>(`/documentos/${id}`),
    upload: async (file: File, modulo: DocumentoModulo): Promise<DocumentoArchivo> => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("modulo", modulo);
      const res = await fetch(`${API_BASE}/documentos/upload`, {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
        },
        body: formData,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error ${res.status}`);
      }
      return res.json();
    },
    getBlob: async (id: number): Promise<{ blob: Blob; contentType: string; fileName?: string }> => {
      const res = await fetch(`${API_BASE}/documentos/${id}/content`, {
        headers: {
          ...getAuthHeaders(),
        },
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error ${res.status}`);
      }
      const blob = await res.blob();
      const contentType = res.headers.get("Content-Type") || "application/octet-stream";
      const disposition = res.headers.get("Content-Disposition") || "";
      const fileNameMatch = disposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i);
      const fileName = decodeURIComponent(fileNameMatch?.[1] || fileNameMatch?.[2] || "").trim() || undefined;
      return { blob, contentType, fileName };
    },
    contentUrl: (id: number) => `${API_BASE}/documentos/${id}/content`,
  },
  auth: {
    login: async (email: string, password: string) => {
      const response = await request<{ ok: boolean; email: string; nombreCompleto?: string | null; token: string; message: string }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }
      );
      if (response.ok && response.token && response.email) {
        setAuthSession(response.token, response.email, response.nombreCompleto ?? undefined);
      }
      return response;
    },
    register: async (data: {
      nombre: string;
      apellido: string;
      email: string;
      password: string;
      edad: number;
    }) => {
      const response = await request<{ ok: boolean; email: string; nombreCompleto?: string | null; token: string; message: string }>(
        "/auth/register",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );
      if (response.ok && response.token && response.email) {
        setAuthSession(response.token, response.email, response.nombreCompleto ?? undefined);
      }
      return response;
    },
    logout: () => {
      clearAuthSession();
    },
  },
  eventos: {
    list: () => request<Evento[]>("/eventos"),
    get: (id: number) => request<Evento>(`/eventos/${id}`),
    create: (data: Omit<Evento, "id">) =>
      request<Evento>("/eventos", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Evento>) =>
      request<Evento>(`/eventos/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/eventos/${id}`, { method: "DELETE" }),
  },
  tareas: {
    list: (proyectoId?: number) =>
      request<Tarea[]>(proyectoId ? `/tareas?proyectoId=${proyectoId}` : "/tareas"),
    get: (id: number) => request<Tarea>(`/tareas/${id}`),
    create: (data: Omit<Tarea, "id">) =>
      request<Tarea>("/tareas", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Tarea>) =>
      request<Tarea>(`/tareas/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/tareas/${id}`, { method: "DELETE" }),
  },
  videojuegos: {
    listGames: () => request<Game[]>("/videojuegos/juegos"),
    getGame: (id: number) => request<Game>(`/videojuegos/juegos/${id}`),
    createGame: (data: Omit<Game, "id">) =>
      request<Game>("/videojuegos/juegos", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateGame: (id: number, data: Partial<Game>) =>
      request<Game>(`/videojuegos/juegos/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteGame: (id: number) =>
      request<void>(`/videojuegos/juegos/${id}`, { method: "DELETE" }),
    listAchievements: (gameId: number) =>
      request<Achievement[]>(`/videojuegos/juegos/${gameId}/logros`),
    createAchievement: (gameId: number, data: Omit<Achievement, "id" | "gameId">) =>
      request<Achievement>(`/videojuegos/juegos/${gameId}/logros`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateAchievement: (id: number, data: Partial<Achievement>) =>
      request<Achievement>(`/videojuegos/logros/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteAchievement: (id: number) =>
      request<void>(`/videojuegos/logros/${id}`, { method: "DELETE" }),
    importSteam: (steamId: string, incluirLogros = true) =>
      request<{ importedGames: number; importedAchievements: number }>(
        `/videojuegos/steam/importar?steamId=${encodeURIComponent(steamId)}&incluirLogros=${incluirLogros}`,
        { method: "POST" }
      ),
  },
  habitos: {
    list: () => request<Habito[]>("/habitos"),
    get: (id: number) => request<Habito>(`/habitos/${id}`),
    create: (data: Omit<Habito, "id">) =>
      request<Habito>("/habitos", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Habito>) =>
      request<Habito>(`/habitos/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/habitos/${id}`, { method: "DELETE" }),
    completados: (fecha: string) =>
      request<Record<string, boolean>>(`/habitos/registros/completados?fecha=${fecha}`),
    porcentajes: (desde: string, hasta: string) =>
      request<Record<string, number>>(`/habitos/registros/porcentajes?desde=${desde}&hasta=${hasta}`),
    resumen: (fecha?: string) =>
      request<HabitoResumen>(fecha ? `/habitos/resumen?fecha=${fecha}` : "/habitos/resumen"),
    toggle: (id: number, fecha: string) =>
      request<void>(`/habitos/${id}/toggle?fecha=${fecha}`, { method: "POST" }),
    completarTodo: (fecha?: string) =>
      request<void>(fecha ? `/habitos/completar-todo?fecha=${fecha}` : "/habitos/completar-todo", {
        method: "POST",
      }),
  },
  entrenamientos: {
    list: () => request<Entrenamiento[]>("/entrenamientos"),
    porFecha: (fecha: string) =>
      request<Entrenamiento[]>(`/entrenamientos/por-fecha?fecha=${fecha}`),
    get: (id: number) => request<Entrenamiento>(`/entrenamientos/${id}`),
    create: (data: EntrenamientoCreate) =>
      request<Entrenamiento>("/entrenamientos", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<EntrenamientoCreate>) =>
      request<Entrenamiento>(`/entrenamientos/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/entrenamientos/${id}`, { method: "DELETE" }),
    toggleCompletado: (id: number, completado: boolean) =>
      request<Entrenamiento>(`/entrenamientos/${id}/completado?completado=${completado}`, {
        method: "PATCH",
      }),
  },
  gruposMusculares: {
    list: () => request<GrupoMuscular[]>("/grupos-musculares"),
    listConCantidad: () =>
      request<GrupoMuscularConCantidad[]>("/grupos-musculares/con-cantidad"),
    get: (id: number) => request<GrupoMuscular>(`/grupos-musculares/${id}`),
    create: (data: { nombre: string; imagenUrl?: string }) =>
      request<GrupoMuscular>("/grupos-musculares", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<{ nombre: string; imagenUrl?: string }>) =>
      request<GrupoMuscular>(`/grupos-musculares/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/grupos-musculares/${id}`, { method: "DELETE" }),
  },
  ejercicios: {
    list: (grupoMuscularId?: number) =>
      request<Ejercicio[]>(
        grupoMuscularId
          ? `/ejercicios?grupoMuscularId=${grupoMuscularId}`
          : "/ejercicios"
      ),
    get: (id: number) => request<Ejercicio>(`/ejercicios/${id}`),
    create: (data: EjercicioCreate) =>
      request<Ejercicio>("/ejercicios", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<EjercicioCreate>) =>
      request<Ejercicio>(`/ejercicios/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/ejercicios/${id}`, { method: "DELETE" }),
  },
  materias: {
    list: () => request<Materia[]>("/materias"),
    get: (id: number) => request<Materia>(`/materias/${id}`),
    create: (data: Omit<Materia, "id">) =>
      request<Materia>("/materias", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Materia>) =>
      request<Materia>(`/materias/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/materias/${id}`, { method: "DELETE" }),
  },
  estudios: {
    list: () => request<Estudio[]>("/estudios"),
    get: (id: number) => request<Estudio>(`/estudios/${id}`),
    create: (data: Omit<Estudio, "id">) =>
      request<Estudio>("/estudios", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Estudio>) =>
      request<Estudio>(`/estudios/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/estudios/${id}`, { method: "DELETE" }),
  },
  objetivos: {
    list: () => request<Objetivo[]>("/objetivos"),
    get: (id: number) => request<Objetivo>(`/objetivos/${id}`),
    create: (data: Omit<Objetivo, "id">) =>
      request<Objetivo>("/objetivos", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Objetivo>) =>
      request<Objetivo>(`/objetivos/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/objetivos/${id}`, { method: "DELETE" }),
  },
  planesComida: {
    list: () => request<PlanComida[]>("/planes-comida"),
    get: (id: number) => request<PlanComida>(`/planes-comida/${id}`),
    create: (data: Omit<PlanComida, "id">) =>
      request<PlanComida>("/planes-comida", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<PlanComida>) =>
      request<PlanComida>(`/planes-comida/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/planes-comida/${id}`, { method: "DELETE" }),
  },
  cuentas: {
    list: () => request<Cuenta[]>("/cuentas"),
    get: (id: number) => request<Cuenta>(`/cuentas/${id}`),
    create: (data: Omit<Cuenta, "id">) =>
      request<Cuenta>("/cuentas", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Cuenta>) =>
      request<Cuenta>(`/cuentas/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/cuentas/${id}`, { method: "DELETE" }),
  },
  categoriasFinanza: {
    list: () => request<CategoriaFinanza[]>("/categorias-finanza"),
    get: (id: number) => request<CategoriaFinanza>(`/categorias-finanza/${id}`),
    create: (data: Omit<CategoriaFinanza, "id">) =>
      request<CategoriaFinanza>("/categorias-finanza", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<CategoriaFinanza>) =>
      request<CategoriaFinanza>(`/categorias-finanza/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/categorias-finanza/${id}`, { method: "DELETE" }),
  },
  transacciones: {
    list: (params?: { cuentaId?: number; desde?: string; hasta?: string }) => {
      const sp = new URLSearchParams();
      if (params?.cuentaId) sp.set("cuentaId", String(params.cuentaId));
      if (params?.desde) sp.set("desde", params.desde);
      if (params?.hasta) sp.set("hasta", params.hasta);
      const qs = sp.toString();
      return request<Transaccion[]>(`/transacciones${qs ? `?${qs}` : ""}`);
    },
    get: (id: number) => request<Transaccion>(`/transacciones/${id}`),
    create: (data: TransaccionCreate) =>
      request<Transaccion>("/transacciones", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<TransaccionCreate>) =>
      request<Transaccion>(`/transacciones/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/transacciones/${id}`, { method: "DELETE" }),
  },
  transferencias: {
    list: (params?: { desde?: string; hasta?: string }) => {
      const sp = new URLSearchParams();
      if (params?.desde) sp.set("desde", params.desde);
      if (params?.hasta) sp.set("hasta", params.hasta);
      const qs = sp.toString();
      return request<Transferencia[]>(`/transferencias${qs ? `?${qs}` : ""}`);
    },
    get: (id: number) => request<Transferencia>(`/transferencias/${id}`),
    create: (data: TransferenciaCreate) =>
      request<Transferencia>("/transferencias", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/transferencias/${id}`, { method: "DELETE" }),
  },
  viajes: {
    list: (estado?: string) =>
      request<Trip[]>(estado ? `/viajes?estado=${encodeURIComponent(estado)}` : "/viajes"),
    resumen: () => request<TripSummary>("/viajes/resumen"),
    get: (id: number) => request<Trip>(`/viajes/${id}`),
    create: (data: TripCreate) =>
      request<Trip>("/viajes", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<TripCreate>) =>
      request<Trip>(`/viajes/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/viajes/${id}`, { method: "DELETE" }),
  },
  generos: {
    list: () => request<Genero[]>("/generos"),
    listConCantidad: () => request<GeneroConCantidad[]>("/generos/con-cantidad"),
    get: (id: number) => request<Genero>(`/generos/${id}`),
    create: (data: { nombre: string; icono?: string }) =>
      request<Genero>("/generos", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<{ nombre: string; icono?: string }>) =>
      request<Genero>(`/generos/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/generos/${id}`, { method: "DELETE" }),
  },
  libros: {
    list: (estado?: string) =>
      request<Libro[]>(estado ? `/libros?estado=${encodeURIComponent(estado)}` : "/libros"),
    get: (id: number) => request<Libro>(`/libros/${id}`),
    create: (data: LibroCreate) =>
      request<Libro>("/libros", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<LibroCreate>) =>
      request<Libro>(`/libros/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/libros/${id}`, { method: "DELETE" }),
  },
};

export type Tarea = {
  id: number;
  projectId?: number | null;
  title?: string | null;
  description?: string | null;
  completed: boolean;
  tipo?: string | null;
  estado?: string | null;
  prioridad?: string | null;
  fechaLimite?: string | null;
  plataforma?: string | null;
  cliente?: string | null;
  campania?: string | null;
  materia?: string | null;
};

export type Materia = {
  id: number;
  nombre: string;
  profesor?: string | null;
  link?: string | null;
  color?: string | null;
};

export type Evento = {
  id: number;
  titulo: string;
  fecha: string;
  hora?: string | null;
  lugar?: string | null;
  notas?: string | null;
};

export type Game = {
  id: number;
  name?: string | null;
  platform?: string | null;
  currentProgress?: string | null;
  emulatorPath?: string | null;
  romPath?: string | null;
  steamAppId?: number | null;
  totalPlaytimeMinutes?: number | null;
  achievementsCompleted?: number | null;
  achievementsTotal?: number | null;
};

export type Achievement = {
  id: number;
  gameId: number;
  name?: string | null;
  completed: boolean;
};

export type Habito = {
  id: number;
  nombre: string;
  descripcion?: string | null;
  frecuencia?: string | null;
  recordatorioHora?: string | null;
  streakActual?: number | null;
  color?: string | null;
};

export type HabitoResumen = {
  porcentajeHoy: number;
  streakActual: number;
  mejorSemana: string;
  mejorDia: string;
  mejoraPorcentaje: number;
};

export type Entrenamiento = {
  id: number;
  nombre: string;
  fecha: string;
  duracionMinutos?: number | null;
  gruposMusculares?: string | null;
  completado?: boolean | null;
  ejercicios?: string | null;
  notas?: string | null;
};

export type EntrenamientoCreate = {
  nombre: string;
  fecha: string;
  duracionMinutos?: number | null;
  gruposMusculares?: string | null;
  completado?: boolean | null;
  ejercicios?: string | null;
  notas?: string | null;
};

export type GrupoMuscular = {
  id: number;
  nombre: string;
  imagenUrl?: string | null;
};

export type GrupoMuscularConCantidad = GrupoMuscular & {
  cantidadEjercicios: number;
};

export type Ejercicio = {
  id: number;
  nombre: string;
  grupoMuscularId?: number | null;
  grupoMuscularNombre?: string | null;
  series?: number | null;
  reps?: number | null;
  pesoActual?: number | null;
};

export type EjercicioCreate = {
  nombre: string;
  grupoMuscularId: number;
  series?: number | null;
  reps?: number | null;
  pesoActual?: number | null;
};

export type Estudio = {
  id: number;
  materia: string;
  tema?: string | null;
  fecha: string;
  horaInicio?: string | null;
  duracionMinutos?: number | null;
  notas?: string | null;
};

export type Objetivo = {
  id: number;
  title?: string | null;
  description?: string | null;
  status?: string | null;
  area?: string | null;
  progress?: number | null;
  startDate?: string | null;
  targetDate?: string | null;
};

export type PlanComida = {
  id: number;
  fecha: string;
  tipo: string;
  descripcion: string;
  calorias?: number | null;
  notas?: string | null;
  imagenUrl?: string | null;
  puntuacion?: number | null;
};

export type Cuenta = {
  id: number;
  nombre: string;
  tipo?: string | null;
  saldo: number;
  color?: string | null;
};

export type CategoriaFinanza = {
  id: number;
  nombre: string;
  color?: string | null;
};

export type Transaccion = {
  id: number;
  cuentaId: number;
  cuentaNombre?: string | null;
  categoriaId?: number | null;
  categoriaNombre?: string | null;
  monto: number;
  fecha: string;
  descripcion?: string | null;
  tipo?: string | null;
};

export type TransaccionCreate = {
  cuentaId: number;
  categoriaId?: number | null;
  monto: number;
  fecha: string;
  descripcion?: string | null;
  tipo?: string | null;
};

export type Transferencia = {
  id: number;
  cuentaOrigenId: number;
  cuentaOrigenNombre?: string | null;
  cuentaDestinoId: number;
  cuentaDestinoNombre?: string | null;
  monto: number;
  fecha: string;
  notas?: string | null;
};

export type TransferenciaCreate = {
  cuentaOrigenId: number;
  cuentaDestinoId: number;
  monto: number;
  fecha: string;
  notas?: string | null;
};

export type Trip = {
  id: number;
  titulo: string;
  destino?: string | null;
  pais?: string | null;
  ciudad?: string | null;
  estado?: string | null;
  fechaInicio?: string | null;
  fechaFin?: string | null;
  imageUrl?: string | null;
  notas?: string | null;
};

export type TripCreate = {
  titulo: string;
  destino?: string | null;
  pais?: string | null;
  ciudad?: string | null;
  estado?: string | null;
  fechaInicio?: string | null;
  fechaFin?: string | null;
  imageUrl?: string | null;
  notas?: string | null;
};

export type TripSummary = {
  viajesRealizados: number;
  paisesVisitados: number;
  ciudadesVisitadas: number;
};

export type Genero = {
  id: number;
  nombre: string;
  icono?: string | null;
};

export type GeneroConCantidad = Genero & {
  cantidadLibros: number;
};

export type Libro = {
  id: number;
  titulo: string;
  autor?: string | null;
  generoId?: number | null;
  generoNombre?: string | null;
  imagenUrl?: string | null;
  estado?: string | null;
  notas?: string | null;
};

export type LibroCreate = {
  titulo: string;
  autor?: string | null;
  generoId?: number | null;
  imagenUrl?: string | null;
  estado?: string | null;
  notas?: string | null;
};

export type DocumentoArchivo = {
  id: number;
  nombreOriginal: string;
  contentType: string;
  tamanoBytes: number;
  modulo: DocumentoModulo;
  createdAt?: string | null;
};

export type DocumentoModulo = "ESTUDIO" | "FINANZAS";
