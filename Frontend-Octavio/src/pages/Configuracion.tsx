import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api } from "../api/client";

type AccentColor = "fuchsia" | "cyan" | "emerald" | "violet";
type Density = "compacta" | "comoda" | "amplia";
type DateFormat = "dd/mm/yyyy" | "mm/dd/yyyy" | "yyyy-mm-dd";
type TimeFormat = "24h" | "12h";
type WeekStart = "lunes" | "domingo";
type Language = "es-AR" | "es-ES" | "en-US";
type DefaultSection = "dashboard" | "calendario" | "tareas" | "eventos" | "objetivos";

type SettingsState = {
  appearance: {
    accent: AccentColor;
    defaultView: "mensual" | "semanal" | "agenda";
    density: Density;
    decorativeBackgrounds: boolean;
    visualEffects: boolean;
  };
  general: {
    language: Language;
    dateFormat: DateFormat;
    timeFormat: TimeFormat;
    weekStart: WeekStart;
    startSection: DefaultSection;
  };
  notifications: {
    eventos: boolean;
    habitos: boolean;
    tareas: boolean;
    entrenamiento: boolean;
    lectura: boolean;
    videojuegos: boolean;
    resumenSemanal: boolean;
    emails: boolean;
    inApp: boolean;
  };
  account: {
    username: string;
    email: string;
    avatarUrl: string;
    keepSessionActive: boolean;
  };
  privacy: {
    appLock: boolean;
    hideSensitiveInfo: boolean;
    confirmBeforeDelete: boolean;
    allowMetrics: boolean;
  };
  data: {
    backupProfile: "manual" | "semanal" | "mensual";
    prepareCloudSync: boolean;
  };
  integrations: {
    calendar: boolean;
    google: boolean;
    mail: boolean;
    localStorage: boolean;
    externalApis: boolean;
    notificationSystem: boolean;
  };
};

const defaultSettings: SettingsState = {
  appearance: {
    accent: "fuchsia",
    defaultView: "mensual",
    density: "comoda",
    decorativeBackgrounds: true,
    visualEffects: true,
  },
  general: {
    language: "es-AR",
    dateFormat: "dd/mm/yyyy",
    timeFormat: "24h",
    weekStart: "lunes",
    startSection: "dashboard",
  },
  notifications: {
    eventos: true,
    habitos: true,
    tareas: true,
    entrenamiento: false,
    lectura: false,
    videojuegos: false,
    resumenSemanal: true,
    emails: true,
    inApp: true,
  },
  account: {
    username: "Octavio",
    email: "octavio@bankai.app",
    avatarUrl: "",
    keepSessionActive: true,
  },
  privacy: {
    appLock: false,
    hideSensitiveInfo: true,
    confirmBeforeDelete: true,
    allowMetrics: true,
  },
  data: {
    backupProfile: "semanal",
    prepareCloudSync: true,
  },
  integrations: {
    calendar: false,
    google: false,
    mail: true,
    localStorage: true,
    externalApis: false,
    notificationSystem: true,
  },
};

function SettingsCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-white/8 bg-zinc-900/70 p-5 shadow-[0_0_24px_rgba(244,114,182,0.06)] backdrop-blur-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-zinc-100">{title}</h2>
        <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function SettingRow({
  label,
  description,
  control,
}: {
  label: string;
  description: string;
  control: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/7 bg-black/25 px-4 py-3">
      <div>
        <h3 className="text-sm font-medium text-zinc-100">{label}</h3>
        <p className="mt-1 text-xs text-zinc-500">{description}</p>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

function SelectControl({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="min-w-[150px] rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100 transition focus:border-pink-300/40"
    >
      {children}
    </select>
  );
}

function SwitchControl({
  checked,
  onToggle,
}: {
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`relative h-7 w-12 rounded-full border transition ${
        checked
          ? "border-fuchsia-300/40 bg-fuchsia-500/80 shadow-[0_0_16px_rgba(217,70,239,0.35)]"
          : "border-white/12 bg-zinc-700/90"
      }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
          checked ? "right-1" : "left-1"
        }`}
      />
    </button>
  );
}

export default function Configuracion() {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const STORAGE_KEY = "app:settings:v1";
  const BACKUP_KEY = "app:settings:backup";

  // Carga inicial desde localStorage si existe
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const looksValid =
        parsed &&
        typeof parsed === "object" &&
        "appearance" in parsed &&
        "general" in parsed &&
        "notifications" in parsed;
      if (looksValid) {
        const loaded = parsed as SettingsState;
        setSettings({
          ...loaded,
          appearance: {
            ...loaded.appearance,
          },
        });
      }
    } catch {
      // Ignorar errores de parseo
    }
  }, []);

  // Fuerza modo oscuro global.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
  }, []);

  const accentClass = useMemo(() => {
    switch (settings.appearance.accent) {
      case "cyan":
        return "from-cyan-400/35";
      case "emerald":
        return "from-emerald-400/35";
      case "violet":
        return "from-violet-400/35";
      default:
        return "from-fuchsia-400/35";
    }
  }, [settings.appearance.accent]);

  const hasVisualPreset = settings.appearance.decorativeBackgrounds || settings.appearance.visualEffects;

  const saveSettings = async () => {
    setIsSaving(true);
    setSavedMessage("");
    await new Promise((resolve) => setTimeout(resolve, 650));
    setIsSaving(false);
    // Persistencia local opcional si está habilitada la integración
    try {
      if (settings.integrations.localStorage) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      }
    } catch {
      // almacenamiento puede fallar (cuota/bloqueo)
    }
    setSavedMessage("Cambios guardados");
    setTimeout(() => setSavedMessage(""), 2400);
  };

  const handleExport = () => {
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify(settings));
    } catch {
      // continuar aunque no se guarde el backup local
    }
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "planificador-settings-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    setSavedMessage("Exportado");
    setTimeout(() => setSavedMessage(""), 2000);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const looksValid =
        parsed &&
        typeof parsed === "object" &&
        "appearance" in parsed &&
        "general" in parsed &&
        "notifications" in parsed;
      if (!looksValid) {
        setSavedMessage("Archivo inválido");
        setTimeout(() => setSavedMessage(""), 2000);
        return;
      }
      setSettings(parsed as SettingsState);
      try {
        if (settings.integrations.localStorage) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
      } catch {
        // ignorar
      }
      setSavedMessage("Importado");
      setTimeout(() => setSavedMessage(""), 2000);
    } catch {
      setSavedMessage("Error al importar");
      setTimeout(() => setSavedMessage(""), 2000);
    }
  };

  const handleRestoreBackup = () => {
    try {
      const raw = localStorage.getItem(BACKUP_KEY);
      if (!raw) {
        setSavedMessage("Sin backup disponible");
        setTimeout(() => setSavedMessage(""), 2000);
        return;
      }
      const parsed = JSON.parse(raw);
      const looksValid =
        parsed &&
        typeof parsed === "object" &&
        "appearance" in parsed &&
        "general" in parsed &&
        "notifications" in parsed;
      if (!looksValid) {
        setSavedMessage("Backup corrupto");
        setTimeout(() => setSavedMessage(""), 2000);
        return;
      }
      setSettings(parsed as SettingsState);
      if (settings.integrations.localStorage) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      setSavedMessage("Backup restaurado");
      setTimeout(() => setSavedMessage(""), 2000);
    } catch {
      setSavedMessage("Error al restaurar");
      setTimeout(() => setSavedMessage(""), 2000);
    }
  };

  const handleClearDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignorar
    }
    setSettings(defaultSettings);
    setSavedMessage("Datos reiniciados");
    setTimeout(() => setSavedMessage(""), 2000);
  };

  const handleLogout = () => {
    try {
      api.auth.logout();
      setSavedMessage("Sesión cerrada");
      setTimeout(() => setSavedMessage(""), 2000);
    } catch {
      // ignorar error silenciosamente
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-white/8 bg-zinc-900/65 p-5 backdrop-blur-sm md:flex-row md:items-center md:justify-between">
      <div>
          <p className="mb-1 text-sm text-zinc-400">Sección</p>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100 md:text-4xl">
            Configuración
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Personalizá tu experiencia general con ajustes de apariencia, privacidad y datos.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {savedMessage ? (
            <span className="rounded-full border border-emerald-300/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
              {savedMessage}
            </span>
          ) : null}
          <button
            type="button"
            disabled={isSaving}
            onClick={saveSettings}
            className={`rounded-full border border-white/10 bg-linear-to-r ${accentClass} to-zinc-400/10 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {isSaving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
        <SettingsCard title="Apariencia" subtitle="Ajustá el estilo visual y la forma en que se muestra la interfaz.">
          <SettingRow
            label="Color de acento"
            description="Aplicado en botones, foco e indicadores."
            control={
              <SelectControl
                value={settings.appearance.accent}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    appearance: { ...current.appearance, accent: value as AccentColor },
                  }))
                }
              >
                <option value="fuchsia">Fuchsia</option>
                <option value="cyan">Cyan</option>
                <option value="emerald">Esmeralda</option>
                <option value="violet">Violeta</option>
              </SelectControl>
            }
          />
          <SettingRow
            label="Vista predeterminada"
            description="Define cómo inicia el calendario en esta cuenta."
            control={
              <SelectControl
                value={settings.appearance.defaultView}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    appearance: { ...current.appearance, defaultView: value as SettingsState["appearance"]["defaultView"] },
                  }))
                }
              >
                <option value="mensual">Mensual</option>
                <option value="semanal">Semanal</option>
                <option value="agenda">Agenda</option>
              </SelectControl>
            }
          />
          <SettingRow
            label="Densidad visual"
            description="Controlá el tamaño visual de paneles y espacios."
            control={
              <SelectControl
                value={settings.appearance.density}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    appearance: { ...current.appearance, density: value as Density },
                  }))
                }
              >
                <option value="compacta">Compacta</option>
                <option value="comoda">Cómoda</option>
                <option value="amplia">Amplia</option>
              </SelectControl>
            }
          />
          <SettingRow
            label="Fondos decorativos"
            description="Activa o desactiva brillos y elementos visuales de fondo."
            control={
              <SwitchControl
                checked={settings.appearance.decorativeBackgrounds}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    appearance: {
                      ...current.appearance,
                      decorativeBackgrounds: !current.appearance.decorativeBackgrounds,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Efectos visuales"
            description="Permite blur suave, glow sutil y transiciones."
            control={
              <SwitchControl
                checked={settings.appearance.visualEffects}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    appearance: {
                      ...current.appearance,
                      visualEffects: !current.appearance.visualEffects,
                    },
                  }))
                }
              />
            }
          />
          <p className="text-xs text-zinc-500">
            Perfil visual activo: {hasVisualPreset ? "Premium dinámico" : "Minimal estático"}.
          </p>
        </SettingsCard>

        <SettingsCard title="General" subtitle="Preferencias base para idioma, fecha, hora y navegación inicial.">
          <SettingRow
            label="Idioma"
            description="Idioma principal para la interfaz y etiquetas."
            control={
              <SelectControl
                value={settings.general.language}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    general: { ...current.general, language: value as Language },
                  }))
                }
              >
                <option value="es-AR">Español (AR)</option>
                <option value="es-ES">Español (ES)</option>
                <option value="en-US">English (US)</option>
              </SelectControl>
            }
          />
          <SettingRow
            label="Formato de fecha"
            description="Formato usado en calendario, tareas y eventos."
            control={
              <SelectControl
                value={settings.general.dateFormat}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    general: { ...current.general, dateFormat: value as DateFormat },
                  }))
                }
              >
                <option value="dd/mm/yyyy">DD/MM/YYYY</option>
                <option value="mm/dd/yyyy">MM/DD/YYYY</option>
                <option value="yyyy-mm-dd">YYYY-MM-DD</option>
              </SelectControl>
            }
          />
          <SettingRow
            label="Formato de hora"
            description="Elegí visualización de 24 horas o 12 horas."
            control={
              <SelectControl
                value={settings.general.timeFormat}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    general: { ...current.general, timeFormat: value as TimeFormat },
                  }))
                }
              >
                <option value="24h">24h</option>
                <option value="12h">12h</option>
              </SelectControl>
            }
          />
          <SettingRow
            label="Inicio de semana"
            description="Define qué día se muestra primero en el calendario."
            control={
              <SelectControl
                value={settings.general.weekStart}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    general: { ...current.general, weekStart: value as WeekStart },
                  }))
                }
              >
                <option value="lunes">Lunes</option>
                <option value="domingo">Domingo</option>
              </SelectControl>
            }
          />
          <SettingRow
            label="Pantalla inicial"
            description="Sección predeterminada al abrir la app."
            control={
              <SelectControl
                value={settings.general.startSection}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    general: { ...current.general, startSection: value as DefaultSection },
                  }))
                }
              >
                <option value="dashboard">Panel</option>
                <option value="calendario">Calendario</option>
                <option value="tareas">Tareas</option>
                <option value="eventos">Eventos</option>
                <option value="objetivos">Objetivos</option>
              </SelectControl>
            }
          />
        </SettingsCard>

        <SettingsCard
          title="Notificaciones"
          subtitle="Controlá avisos por tipo de actividad, correo y notificaciones in-app."
        >
          <SettingRow
            label="Recordatorios de eventos"
            description="Avisos previos para eventos agendados."
            control={
              <SwitchControl
                checked={settings.notifications.eventos}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: { ...current.notifications, eventos: !current.notifications.eventos },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Hábitos diarios"
            description="Recordatorios para mantener rachas activas."
            control={
              <SwitchControl
                checked={settings.notifications.habitos}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: { ...current.notifications, habitos: !current.notifications.habitos },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Tareas pendientes"
            description="Avisos de vencimientos y tareas atrasadas."
            control={
              <SwitchControl
                checked={settings.notifications.tareas}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: { ...current.notifications, tareas: !current.notifications.tareas },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Entrenamiento"
            description="Alertas para rutinas o sesiones planificadas."
            control={
              <SwitchControl
                checked={settings.notifications.entrenamiento}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: {
                      ...current.notifications,
                      entrenamiento: !current.notifications.entrenamiento,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Lectura"
            description="Sugerencias para continuar tus sesiones de estudio/lectura."
            control={
              <SwitchControl
                checked={settings.notifications.lectura}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: { ...current.notifications, lectura: !current.notifications.lectura },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Videojuegos"
            description="Recordatorios de objetivos o sesiones pendientes."
            control={
              <SwitchControl
                checked={settings.notifications.videojuegos}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: {
                      ...current.notifications,
                      videojuegos: !current.notifications.videojuegos,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Resumen semanal"
            description="Reporte semanal de progreso y hábitos."
            control={
              <SwitchControl
                checked={settings.notifications.resumenSemanal}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: {
                      ...current.notifications,
                      resumenSemanal: !current.notifications.resumenSemanal,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Emails"
            description="Recibí correos con novedades y alertas relevantes."
            control={
              <SwitchControl
                checked={settings.notifications.emails}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: { ...current.notifications, emails: !current.notifications.emails },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Notificaciones in-app"
            description="Mensajes dentro de la aplicación en tiempo real."
            control={
              <SwitchControl
                checked={settings.notifications.inApp}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    notifications: { ...current.notifications, inApp: !current.notifications.inApp },
                  }))
                }
              />
            }
          />
        </SettingsCard>

        <SettingsCard title="Cuenta" subtitle="Administrá tu perfil, sesión y opciones futuras de acceso.">
          <SettingRow
            label="Nombre de usuario"
            description="Nombre visible en tu workspace."
            control={
              <input
                value={settings.account.username}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    account: { ...current.account, username: event.target.value },
                  }))
                }
                className="w-[170px] rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              />
            }
          />
          <SettingRow
            label="Email"
            description="Dirección asociada a la cuenta."
            control={
              <input
                type="email"
                value={settings.account.email}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    account: { ...current.account, email: event.target.value },
                  }))
                }
                className="w-[220px] rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              />
            }
          />
          <SettingRow
            label="Avatar (opcional)"
            description="URL de imagen para el perfil."
            control={
              <input
                placeholder="https://..."
                value={settings.account.avatarUrl}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    account: { ...current.account, avatarUrl: event.target.value },
                  }))
                }
                className="w-[220px] rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              />
            }
          />
          <SettingRow
            label="Estado de sesión"
            description={settings.account.keepSessionActive ? "Sesión persistente activa." : "La sesión vencerá al cerrar la app."}
            control={
              <SwitchControl
                checked={settings.account.keepSessionActive}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    account: {
                      ...current.account,
                      keepSessionActive: !current.account.keepSessionActive,
                    },
                  }))
                }
              />
            }
          />
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/7 bg-black/25 px-4 py-3">
            <button
              type="button"
              className="rounded-full border border-rose-300/25 bg-rose-500/10 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-500/20"
              onClick={handleLogout}
            >
              Cerrar sesión
            </button>
            <button
              type="button"
              className="rounded-full border border-white/12 bg-white/5 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/10"
            >
              Cambiar contraseña (próximamente)
            </button>
          </div>
        </SettingsCard>

        <SettingsCard
          title="Privacidad y seguridad"
          subtitle="Definí cómo proteger información sensible y operaciones críticas."
        >
          <SettingRow
            label="Bloqueo con PIN o contraseña"
            description="Solicita desbloqueo rápido para abrir la app."
            control={
              <SwitchControl
                checked={settings.privacy.appLock}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    privacy: { ...current.privacy, appLock: !current.privacy.appLock },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Ocultar información sensible"
            description="Oculta montos, datos privados y métricas sensibles."
            control={
              <SwitchControl
                checked={settings.privacy.hideSensitiveInfo}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    privacy: {
                      ...current.privacy,
                      hideSensitiveInfo: !current.privacy.hideSensitiveInfo,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Confirmar antes de eliminar"
            description="Pide confirmación antes de borrar contenido importante."
            control={
              <SwitchControl
                checked={settings.privacy.confirmBeforeDelete}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    privacy: {
                      ...current.privacy,
                      confirmBeforeDelete: !current.privacy.confirmBeforeDelete,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Mantener sesión iniciada"
            description="No cerrar sesión automáticamente entre reinicios."
            control={
              <SwitchControl
                checked={settings.account.keepSessionActive}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    account: {
                      ...current.account,
                      keepSessionActive: !current.account.keepSessionActive,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Privacidad de métricas"
            description="Permite compartir métricas anónimas para mejorar la app."
            control={
              <SwitchControl
                checked={settings.privacy.allowMetrics}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    privacy: { ...current.privacy, allowMetrics: !current.privacy.allowMetrics },
                  }))
                }
              />
            }
          />
        </SettingsCard>

        <SettingsCard title="Datos y respaldo" subtitle="Herramientas para exportar, importar y preparar sincronización futura.">
          <SettingRow
            label="Perfil de respaldo"
            description="Frecuencia para backups automáticos locales."
            control={
              <SelectControl
                value={settings.data.backupProfile}
                onChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    data: { ...current.data, backupProfile: value as SettingsState["data"]["backupProfile"] },
                  }))
                }
              >
                <option value="manual">Manual</option>
                <option value="semanal">Semanal</option>
                <option value="mensual">Mensual</option>
              </SelectControl>
            }
          />
          <SettingRow
            label="Preparar sincronización en nube"
            description="Habilita estructura base para conexión futura con backend."
            control={
              <SwitchControl
                checked={settings.data.prepareCloudSync}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    data: {
                      ...current.data,
                      prepareCloudSync: !current.data.prepareCloudSync,
                    },
                  }))
                }
              />
            }
          />
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/7 bg-black/25 p-4 md:grid-cols-2">
            <button
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
              onClick={handleExport}
            >
              Exportar datos
            </button>
            <button
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
              onClick={handleImportClick}
            >
              Importar datos
            </button>
            <button
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
              onClick={handleRestoreBackup}
            >
              Restaurar backup
            </button>
            <button
              className="rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-200 transition hover:bg-rose-500/20"
              onClick={handleClearDemoData}
            >
              Borrar datos de prueba
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImportFile(file);
                // limpiar valor para permitir reimportar el mismo archivo
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
            />
          </div>
        </SettingsCard>

        <SettingsCard
          title="Integraciones"
          subtitle="Activá conectores y dejá preparado el ecosistema para futuras extensiones."
        >
          <SettingRow
            label="Calendario"
            description="Conexión con proveedores de calendario."
            control={
              <SwitchControl
                checked={settings.integrations.calendar}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    integrations: { ...current.integrations, calendar: !current.integrations.calendar },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Google"
            description="Sincronización con servicios de Google."
            control={
              <SwitchControl
                checked={settings.integrations.google}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    integrations: { ...current.integrations, google: !current.integrations.google },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Correo"
            description="Integración para enviar alertas por email."
            control={
              <SwitchControl
                checked={settings.integrations.mail}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    integrations: { ...current.integrations, mail: !current.integrations.mail },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Almacenamiento local"
            description="Guardar preferencias en almacenamiento del navegador."
            control={
              <SwitchControl
                checked={settings.integrations.localStorage}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    integrations: {
                      ...current.integrations,
                      localStorage: !current.integrations.localStorage,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="APIs externas"
            description="Permite vincular endpoints de terceros."
            control={
              <SwitchControl
                checked={settings.integrations.externalApis}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    integrations: {
                      ...current.integrations,
                      externalApis: !current.integrations.externalApis,
                    },
                  }))
                }
              />
            }
          />
          <SettingRow
            label="Sistema de notificaciones"
            description="Motor unificado para avisos in-app y push."
            control={
              <SwitchControl
                checked={settings.integrations.notificationSystem}
                onToggle={() =>
                  setSettings((current) => ({
                    ...current,
                    integrations: {
                      ...current.integrations,
                      notificationSystem: !current.integrations.notificationSystem,
                    },
                  }))
                }
              />
            }
          />
        </SettingsCard>
      </div>
    </div>
  );
}