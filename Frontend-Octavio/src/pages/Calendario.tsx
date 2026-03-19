import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";

type Evento = {
  fecha: string;
  titulo: string;
  color: string;
};

const eventos: Evento[] = [
  {
    fecha: "2026-03-04",
    titulo: "Reunión",
    color: "bg-zinc-200/10 text-zinc-200 border border-zinc-200/10",
  },
  {
    fecha: "2026-03-10",
    titulo: "Entrega",
    color: "bg-slate-300/10 text-slate-200 border border-slate-200/10",
  },
  {
    fecha: "2026-03-17",
    titulo: "Cumpleaños",
    color: "bg-stone-300/10 text-stone-200 border border-stone-200/10",
  },
  {
    fecha: "2026-03-22",
    titulo: "Examen",
    color: "bg-neutral-300/10 text-neutral-200 border border-neutral-200/10",
  },
  {
    fecha: "2026-04-03",
    titulo: "Presentación",
    color: "bg-zinc-200/10 text-zinc-200 border border-zinc-200/10",
  },
  {
    fecha: "2026-04-14",
    titulo: "Llamado",
    color: "bg-slate-300/10 text-slate-200 border border-slate-200/10",
  },
];

const meses = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const diasSemana = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function buildCalendarDays(baseDate: Date) {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const jsDay = firstDayOfMonth.getDay();
  const startOffset = (jsDay + 6) % 7;

  const cells: Date[] = [];

  for (let i = startOffset; i > 0; i--) {
    cells.push(new Date(year, month, 1 - i));
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day));
  }

  while (cells.length < 42) {
    const nextDay = cells.length - (startOffset + daysInMonth) + 1;
    cells.push(new Date(year, month + 1, nextDay));
  }

  return cells;
}

export default function Calendario() {
  const hoy = new Date();
  const [visibleDate, setVisibleDate] = useState(new Date(2026, 2, 1));
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 2, 4));

  const calendarDays = useMemo(
    () => buildCalendarDays(visibleDate),
    [visibleDate]
  );

  const eventosPorFecha = useMemo(() => {
    return eventos.reduce<Record<string, Evento[]>>((acc, evento) => {
      if (!acc[evento.fecha]) {
        acc[evento.fecha] = [];
      }
      acc[evento.fecha].push(evento);
      return acc;
    }, {});
  }, []);

  const eventosDelDiaSeleccionado =
    eventosPorFecha[toDateKey(selectedDate)] ?? [];

  const eventosDelMes = eventos.filter((evento) => {
    const fecha = new Date(`${evento.fecha}T00:00:00`);
    return (
      fecha.getFullYear() === visibleDate.getFullYear() &&
      fecha.getMonth() === visibleDate.getMonth()
    );
  });

  const cambiarMes = (direccion: number) => {
    setVisibleDate(
      new Date(
        visibleDate.getFullYear(),
        visibleDate.getMonth() + direccion,
        1
      )
    );
  };

  const irAHoy = () => {
    setVisibleDate(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
    setSelectedDate(hoy);
  };

  const cambiarMesSelect = (nuevoMes: number) => {
    setVisibleDate(new Date(visibleDate.getFullYear(), nuevoMes, 1));
  };

  const cambiarAnioSelect = (nuevoAnio: number) => {
    setVisibleDate(new Date(nuevoAnio, visibleDate.getMonth(), 1));
  };

  const anios = Array.from({ length: 7 }, (_, i) => 2024 + i);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/6 bg-linear-to-b from-white/[0.03] to-transparent p-6 md:p-8">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="mb-2 text-sm text-zinc-500">Sección</p>
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-100">
              Calendario
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
              Visualizá tu agenda por mes, cambiá año y mes, y revisá los
              eventos cargados en cada día.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={irAHoy}
              className="rounded-full border border-white/6 bg-black/20 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/[0.04]"
            >
              Hoy
            </button>

            <button className="inline-flex items-center gap-2 rounded-full border border-white/6 bg-white/[0.04] px-4 py-2 text-sm text-zinc-100 transition hover:bg-white/[0.06]">
              <Plus className="h-4 w-4" />
              Agregar evento
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr,0.85fr]">
        <div className="rounded-[2rem] border border-white/6 bg-black/20 p-5 md:p-6">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => cambiarMes(-1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/6 bg-white/[0.03] text-zinc-300 transition hover:bg-white/[0.06]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div>
                <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-600">
                  Vista mensual
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-zinc-100">
                  {meses[visibleDate.getMonth()]} {visibleDate.getFullYear()}
                </h2>
              </div>

              <button
                onClick={() => cambiarMes(1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/6 bg-white/[0.03] text-zinc-300 transition hover:bg-white/[0.06]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                value={visibleDate.getMonth()}
                onChange={(e) => cambiarMesSelect(Number(e.target.value))}
                className="rounded-2xl border border-white/6 bg-white/[0.03] px-4 py-2 text-sm text-zinc-100 outline-none"
              >
                {meses.map((mes, index) => (
                  <option key={mes} value={index} className="bg-[#0b0c0d]">
                    {mes}
                  </option>
                ))}
              </select>

              <select
                value={visibleDate.getFullYear()}
                onChange={(e) => cambiarAnioSelect(Number(e.target.value))}
                className="rounded-2xl border border-white/6 bg-white/[0.03] px-4 py-2 text-sm text-zinc-100 outline-none"
              >
                {anios.map((anio) => (
                  <option key={anio} value={anio} className="bg-[#0b0c0d]">
                    {anio}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-7 gap-3 text-center text-sm text-zinc-500">
            {diasSemana.map((dia) => (
              <div key={dia} className="py-2">
                {dia}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-3">
            {calendarDays.map((date) => {
              const dateKey = toDateKey(date);
              const eventosDelDia = eventosPorFecha[dateKey] ?? [];
              const esMesActual =
                date.getMonth() === visibleDate.getMonth() &&
                date.getFullYear() === visibleDate.getFullYear();
              const esHoy = isSameDay(date, hoy);
              const esSeleccionado = isSameDay(date, selectedDate);

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDate(date)}
                  className={`group relative min-h-32 overflow-hidden rounded-[1.7rem] border p-3 text-left transition-all duration-200 ${
                    esSeleccionado
                      ? "border-pink-400/20 bg-zinc-900/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(244,114,182,0.03)]"
                      : "border-white/6 bg-zinc-950/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.035)] hover:border-white/10 hover:bg-zinc-900/80"
                  }`}
                >
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/[0.03] via-transparent to-transparent" />

                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.16]"
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(255,255,255,0.10) 0.7px, transparent 0.7px)",
                      backgroundSize: "14px 14px",
                    }}
                  />

                  <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-linear-to-b from-white/[0.035] to-transparent" />

                  <div className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-white/[0.03] blur-2xl" />

                  <div className="relative flex items-center justify-between">
                    <span
                      className={`text-sm font-medium ${
                        esMesActual ? "text-zinc-200" : "text-zinc-600"
                      }`}
                    >
                      {date.getDate()}
                    </span>

                    {esHoy && (
                      <span className="rounded-full border border-pink-400/10 bg-pink-500/[0.08] px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-pink-200">
                        Hoy
                      </span>
                    )}
                  </div>

                  <div className="relative mt-3 space-y-2">
                    {eventosDelDia.slice(0, 2).map((evento) => (
                      <div
                        key={`${evento.fecha}-${evento.titulo}`}
                        className={`rounded-xl px-2 py-1 text-[11px] backdrop-blur-sm ${evento.color}`}
                      >
                        {evento.titulo}
                      </div>
                    ))}

                    {eventosDelDia.length > 2 && (
                      <div className="text-[11px] text-zinc-500">
                        +{eventosDelDia.length - 2} más
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/6 bg-black/20 p-6">
            <div className="flex items-center gap-3">
              <CalendarDays className="h-5 w-5 text-zinc-400" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                  Día seleccionado
                </p>
                <h2 className="mt-1 text-xl font-semibold text-zinc-100">
                  {selectedDate.getDate()} de {meses[selectedDate.getMonth()]}
                </h2>
              </div>
            </div>

            <div className="mt-5 rounded-3xl border border-white/6 bg-white/[0.03] p-4">
              <p className="text-sm text-zinc-500">
                Año: {selectedDate.getFullYear()}
              </p>
              <p className="mt-2 text-sm text-zinc-500">
                Día de la semana:{" "}
                {
                  [
                    "Domingo",
                    "Lunes",
                    "Martes",
                    "Miércoles",
                    "Jueves",
                    "Viernes",
                    "Sábado",
                  ][selectedDate.getDay()]
                }
              </p>
            </div>

            <div className="mt-5 space-y-3">
              {eventosDelDiaSeleccionado.length > 0 ? (
                eventosDelDiaSeleccionado.map((evento) => (
                  <div
                    key={`${evento.fecha}-${evento.titulo}`}
                    className="rounded-3xl border border-white/6 bg-white/[0.03] p-4"
                  >
                    <h3 className="font-medium text-zinc-100">
                      {evento.titulo}
                    </h3>
                    <p className="mt-2 text-sm text-zinc-500">
                      Fecha: {evento.fecha}
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-white/6 bg-white/[0.03] p-4 text-sm text-zinc-500">
                  No hay eventos cargados para este día.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/6 bg-black/20 p-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
              Eventos del mes
            </p>

            <div className="mt-5 space-y-3">
              {eventosDelMes.length > 0 ? (
                eventosDelMes.map((evento) => {
                  const fecha = new Date(`${evento.fecha}T00:00:00`);

                  return (
                    <div
                      key={`${evento.fecha}-${evento.titulo}`}
                      className="flex items-center justify-between rounded-3xl border border-white/6 bg-white/[0.03] p-4"
                    >
                      <div>
                        <h3 className="font-medium text-zinc-100">
                          {evento.titulo}
                        </h3>
                        <p className="mt-1 text-sm text-zinc-500">
                          Día {fecha.getDate()}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${evento.color}`}
                      >
                        Programado
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-3xl border border-white/6 bg-white/[0.03] p-4 text-sm text-zinc-500">
                  No hay eventos programados en este mes.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}