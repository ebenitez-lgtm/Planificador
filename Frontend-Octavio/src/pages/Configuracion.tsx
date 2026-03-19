export default function Configuracion() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-zinc-400 text-sm mb-1">Sección</p>
        <h1 className="text-4xl font-bold tracking-tight">Configuración</h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
          <h2 className="text-xl font-semibold">Preferencias</h2>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <h3 className="font-semibold">Tema</h3>
            <p className="text-sm text-zinc-500 mt-1">Modo oscuro activado</p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <h3 className="font-semibold">Idioma</h3>
            <p className="text-sm text-zinc-500 mt-1">Español</p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <h3 className="font-semibold">Vista predeterminada</h3>
            <p className="text-sm text-zinc-500 mt-1">Calendario mensual</p>
          </div>
        </div>

        <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
          <h2 className="text-xl font-semibold">Notificaciones</h2>

          <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <div>
              <h3 className="font-semibold">Recordatorios</h3>
              <p className="text-sm text-zinc-500">Avisar 10 minutos antes</p>
            </div>
            <div className="w-12 h-7 rounded-full bg-fuchsia-600 relative">
              <div className="w-5 h-5 bg-white rounded-full absolute right-1 top-1" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <div>
              <h3 className="font-semibold">Emails</h3>
              <p className="text-sm text-zinc-500">Recibir resumen semanal</p>
            </div>
            <div className="w-12 h-7 rounded-full bg-zinc-700 relative">
              <div className="w-5 h-5 bg-white rounded-full absolute left-1 top-1" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}