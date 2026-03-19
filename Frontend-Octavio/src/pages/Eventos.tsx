const eventos = [
  {
    titulo: "Reunión de equipo",
    fecha: "18/03/2026",
    hora: "18:00",
    tipo: "Trabajo",
    estado: "Confirmado",
  },
  {
    titulo: "Entrega del TP",
    fecha: "20/03/2026",
    hora: "11:30",
    tipo: "Facultad",
    estado: "Pendiente",
  },
  {
    titulo: "Cumpleaños de Martina",
    fecha: "25/03/2026",
    hora: "20:00",
    tipo: "Personal",
    estado: "Confirmado",
  },
];

export default function Eventos() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-zinc-400 text-sm mb-1">Sección</p>
          <h1 className="text-4xl font-bold tracking-tight">Eventos</h1>
        </div>

        <button className="rounded-xl bg-fuchsia-600 px-4 py-2 hover:bg-fuchsia-500 transition">
          Crear evento
        </button>
      </div>

      <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="grid grid-cols-5 text-sm text-zinc-400 border-b border-zinc-800 pb-3 mb-4">
          <div>Título</div>
          <div>Fecha</div>
          <div>Hora</div>
          <div>Tipo</div>
          <div>Estado</div>
        </div>

        <div className="space-y-3">
          {eventos.map((evento, index) => (
            <div
              key={index}
              className="grid grid-cols-5 items-center rounded-2xl border border-zinc-800 bg-zinc-950 p-4 hover:border-fuchsia-500 transition"
            >
              <div className="font-medium">{evento.titulo}</div>
              <div className="text-zinc-400">{evento.fecha}</div>
              <div className="text-zinc-400">{evento.hora}</div>
              <div>
                <span className="rounded-full bg-cyan-600/20 text-cyan-300 px-3 py-1 text-sm">
                  {evento.tipo}
                </span>
              </div>
              <div>
                <span
                  className={`rounded-full px-3 py-1 text-sm ${
                    evento.estado === "Confirmado"
                      ? "bg-emerald-600/20 text-emerald-300"
                      : "bg-amber-600/20 text-amber-300"
                  }`}
                >
                  {evento.estado}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}