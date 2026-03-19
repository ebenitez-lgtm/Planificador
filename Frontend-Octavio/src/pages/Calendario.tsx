const eventos = [
  { dia: 4, titulo: "Reunión", color: "bg-fuchsia-600/20 text-fuchsia-300" },
  { dia: 10, titulo: "Entrega", color: "bg-cyan-600/20 text-cyan-300" },
  { dia: 17, titulo: "Cumpleaños", color: "bg-emerald-600/20 text-emerald-300" },
  { dia: 22, titulo: "Examen", color: "bg-amber-600/20 text-amber-300" },
];

export default function Calendario() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-zinc-400 text-sm mb-1">Sección</p>
          <h1 className="text-4xl font-bold tracking-tight">Calendario</h1>
        </div>

        <div className="flex gap-3">
          <button className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-2 hover:bg-zinc-800 transition">
            Mes
          </button>
          <button className="rounded-xl bg-fuchsia-600 px-4 py-2 hover:bg-fuchsia-500 transition">
            Agregar evento
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="grid grid-cols-7 gap-3 mb-4 text-center text-sm text-zinc-400">
          <div>Lun</div>
          <div>Mar</div>
          <div>Mié</div>
          <div>Jue</div>
          <div>Vie</div>
          <div>Sáb</div>
          <div>Dom</div>
        </div>

        <div className="grid grid-cols-7 gap-3">
          {Array.from({ length: 35 }).map((_, index) => {
            const dia = index + 1;
            const evento = eventos.find((e) => e.dia === dia);

            return (
              <div
                key={index}
                className="h-28 rounded-2xl border border-zinc-800 bg-zinc-950 p-3 hover:border-fuchsia-500 hover:-translate-y-0.5 transition"
              >
                <div className="text-sm text-zinc-400">{dia}</div>

                {evento && (
                  <div className={`mt-3 rounded-lg text-xs px-2 py-1 ${evento.color}`}>
                    {evento.titulo}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="text-xl font-semibold mb-4">Eventos del mes</h2>

        <div className="space-y-3">
          {eventos.map((evento, index) => (
            <div
              key={index}
              className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold">{evento.titulo}</h3>
                <p className="text-sm text-zinc-500">Día {evento.dia}</p>
              </div>

              <span className={`rounded-full px-3 py-1 text-sm ${evento.color}`}>
                Programado
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}