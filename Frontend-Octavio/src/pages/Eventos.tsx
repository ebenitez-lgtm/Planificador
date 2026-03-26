import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  FileText,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { api, type Evento } from "../api/client";

type ModalMode = "create" | "view" | "edit";

function formatearFecha(fecha: string) {
  if (!fecha) return "Sin fecha";

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(`${fecha}T00:00:00`));
}

function ordenarEventos(eventos: Evento[]) {
  return [...eventos].sort((a, b) => {
    const fechaA = new Date(`${a.fecha}T${a.hora ?? "00:00"}`).getTime();
    const fechaB = new Date(`${b.fecha}T${b.hora ?? "00:00"}`).getTime();
    return fechaA - fechaB;
  });
}

export default function Eventos() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [selectedEvento, setSelectedEvento] = useState<Evento | null>(null);
  const [eventoSeleccionadoId, setEventoSeleccionadoId] = useState<number | null>(null);
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [lugar, setLugar] = useState("");
  const [notas, setNotas] = useState("");

  useEffect(() => {
    api.eventos
      .list()
      .then((data) => {
        setEventos(data);
        if (data.length > 0 && !eventoSeleccionadoId) {
          setEventoSeleccionadoId(data[0].id);
        }
      })
      .catch(() => setEventos([]))
      .finally(() => setLoading(false));
  }, []);

  const eventosOrdenados = useMemo(() => ordenarEventos(eventos), [eventos]);
  const proximoEvento = eventosOrdenados[0] ?? null;
  const eventoSeleccionadoEnLista =
    eventosOrdenados.find((evento) => evento.id === eventoSeleccionadoId) ?? null;

  const abrirCrear = () => {
    setTitulo("");
    setFecha("");
    setHora("");
    setLugar("");
    setNotas("");
    setSelectedEvento(null);
    setModalMode("create");
  };

  const abrirVer = (evento: Evento) => {
    setSelectedEvento(evento);
    setModalMode("view");
  };

  const abrirEditar = (evento: Evento) => {
    setSelectedEvento(evento);
    setTitulo(evento.titulo);
    setFecha(evento.fecha);
    setHora(evento.hora ?? "");
    setLugar(evento.lugar ?? "");
    setNotas(evento.notas ?? "");
    setModalMode("edit");
  };

  const cerrarModal = () => {
    setModalMode(null);
    setSelectedEvento(null);
  };

  const seleccionarEvento = (id: number) => {
    setEventoSeleccionadoId(id);
  };

  const eliminarEvento = async (id: number) => {
    const eventoAEliminar = eventosOrdenados.find((evento) => evento.id === id);
    if (!eventoAEliminar) return;

    const confirmar = window.confirm(
      `¿Querés eliminar el evento "${eventoAEliminar.titulo}"?`
    );

    if (!confirmar) return;

    try {
      await api.eventos.delete(id);
      const nuevosEventos = eventosOrdenados.filter((evento) => evento.id !== id);
      setEventos(nuevosEventos);
      if (selectedEvento?.id === id) {
        setSelectedEvento(null);
        setModalMode(null);
      }
      if (eventoSeleccionadoId === id) {
        setEventoSeleccionadoId(nuevosEventos[0]?.id ?? null);
      }
    } catch {
      // ignore
    }
  };

  const eliminarEventoSeleccionado = () => {
    if (!eventoSeleccionadoEnLista) return;
    eliminarEvento(eventoSeleccionadoEnLista.id);
  };

  const guardarEvento = async () => {
    if (!titulo.trim() || !fecha || !hora) return;

    try {
      if (modalMode === "edit" && selectedEvento) {
        const actualizado = await api.eventos.update(selectedEvento.id, {
          titulo: titulo.trim(),
          fecha,
          hora,
          lugar: lugar.trim(),
          notas: notas.trim(),
        });
        const actualizados = eventos.map((e) =>
          e.id === selectedEvento.id ? actualizado : e
        );
        setEventos(ordenarEventos(actualizados));
        setSelectedEvento(actualizado);
        setEventoSeleccionadoId(actualizado.id);
        setModalMode("view");
      } else {
        const nuevoEvento = await api.eventos.create({
          titulo: titulo.trim(),
          fecha,
          hora,
          lugar: lugar.trim(),
          notas: notas.trim(),
        });
        const nuevos = ordenarEventos([nuevoEvento, ...eventos]);
        setEventos(nuevos);
        setSelectedEvento(nuevoEvento);
        setEventoSeleccionadoId(nuevoEvento.id);
        setModalMode("view");
      }
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="space-y-6">
        <section className="rounded-4xl border border-white/6 bg-linear-to-b from-white/3 to-transparent p-6 md:p-8">
          <div className="grid gap-5 xl:grid-cols-[1.2fr,0.8fr]">
            <div>
              <p className="mb-2 text-sm text-zinc-500">Sección</p>
              <h1 className="text-4xl font-semibold tracking-tight text-zinc-100">
                Eventos
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
                Creá, visualizá, editá y eliminá eventos desde una interfaz más
                cómoda, clara y orientada a recorrer la información rápido.
              </p>
            </div>

            <div className="rounded-[1.8rem] border border-white/6 bg-white/3 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                    Acción principal
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-zinc-100">
                    Nuevo evento
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    Cargá título, fecha, hora, ubicación y notas en una sola
                    ventana.
                  </p>
                </div>

                <Sparkles className="mt-1 h-5 w-5 text-zinc-500" />
              </div>

              <button
                onClick={abrirCrear}
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl border border-white/8 bg-white/6 px-5 py-4 text-base font-medium text-zinc-100 transition hover:bg-white/9"
              >
                <Plus className="h-5 w-5" />
                Crear evento
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
              Total
            </p>
            <p className="mt-4 text-4xl font-semibold text-zinc-100">
              {eventosOrdenados.length}
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              eventos cargados visualmente
            </p>
          </div>

          <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
              Próximo evento
            </p>
            <p className="mt-4 text-xl font-semibold text-zinc-100">
              {proximoEvento?.titulo ?? "Sin eventos"}
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              {proximoEvento
                ? `${formatearFecha(proximoEvento.fecha)} · ${proximoEvento.hora ?? "—"}`
                : "Todavía no tenés eventos cargados"}
            </p>
          </div>

          <div className="rounded-4xl border border-white/6 bg-black/20 p-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
              Para eliminar
            </p>
            <p className="mt-4 text-xl font-semibold text-zinc-100">
              {eventoSeleccionadoEnLista?.titulo ?? "Elegí un evento"}
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              seleccioná una tarjeta y después tocá eliminar
            </p>
          </div>
        </section>

        <section className="rounded-4xl border border-white/6 bg-black/20 p-6">
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-600">
                Agenda
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-zinc-100">
                Tus eventos
              </h2>
            </div>

            <button
              onClick={eliminarEventoSeleccionado}
              disabled={!eventoSeleccionadoEnLista}
              className={`inline-flex items-center gap-2 self-start rounded-full border px-4 py-2 text-sm transition ${
                eventoSeleccionadoEnLista
                  ? "border-red-400/10 bg-red-500/5 text-red-200 hover:bg-red-500/8"
                  : "cursor-not-allowed border-white/6 bg-black/20 text-zinc-600 opacity-60"
              }`}
            >
              <Trash2 className="h-4 w-4" />
              Eliminar evento
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {loading ? (
              <div className="col-span-2 rounded-3xl border border-white/6 bg-white/3 p-8 text-center text-zinc-500">
                Cargando eventos...
              </div>
            ) : (
            eventosOrdenados.map((evento) => {
              const estaMarcado = evento.id === eventoSeleccionadoId;

              return (
                <div
                  key={evento.id}
                  onClick={() => seleccionarEvento(evento.id)}
                  className={`cursor-pointer rounded-[1.7rem] border p-5 transition ${
                    estaMarcado
                      ? "border-pink-400/20 bg-pink-500/6 shadow-[0_0_0_1px_rgba(244,114,182,0.04)]"
                      : "border-white/6 bg-white/3 hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${
                        estaMarcado
                          ? "border-pink-400/20 bg-pink-500/8 text-pink-200"
                          : "border-white/6 bg-black/20 text-zinc-400"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          estaMarcado ? "bg-pink-400" : "bg-zinc-600"
                        }`}
                      />
                      {estaMarcado ? "Seleccionado" : "Seleccionar"}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirVer(evento);
                      }}
                      className="rounded-full border border-white/6 bg-white/4 px-3 py-1 text-xs text-zinc-300 transition hover:bg-white/[0.07]"
                    >
                      Ver detalle
                    </button>
                  </div>

                  <div className="mt-4">
                    <h3 className="text-lg font-medium text-zinc-100">
                      {evento.titulo}
                    </h3>

                    <div className="mt-4 flex flex-wrap gap-3 text-sm text-zinc-500">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/6 bg-black/20 px-3 py-1.5">
                        <CalendarDays className="h-4 w-4" />
                        {formatearFecha(evento.fecha)}
                      </span>

                      <span className="inline-flex items-center gap-2 rounded-full border border-white/6 bg-black/20 px-3 py-1.5">
                        <Clock3 className="h-4 w-4" />
                        {evento.hora ?? "—"}
                      </span>
                    </div>

                    {evento.lugar && (
                      <div className="mt-4 inline-flex items-center gap-2 text-sm text-zinc-500">
                        <MapPin className="h-4 w-4" />
                        {evento.lugar}
                      </div>
                    )}
                  </div>

                  {evento.notas && (
                    <div className="mt-5 rounded-2xl border border-white/6 bg-black/20 p-4">
                      <p className="line-clamp-2 text-sm leading-6 text-zinc-400">
                        {evento.notas}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
            )}
          </div>
        </section>
      </div>

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-md">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-4xl border border-white/8 bg-[#0c0d0f] shadow-2xl shadow-black/40">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />
            <div className="absolute -left-12 top-10 h-40 w-40 rounded-full bg-pink-500/5 blur-3xl" />
            <div className="absolute -right-12 bottom-10 h-40 w-40 rounded-full bg-zinc-400/5 blur-3xl" />

            <button
              onClick={cerrarModal}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-zinc-500 transition hover:bg-white/5 hover:text-zinc-100"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative p-6 md:p-8">
              {modalMode === "view" && selectedEvento && (
                <>
                  <div className="mb-7">
                    <p className="text-sm font-medium text-zinc-400">
                      Vista del evento
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-100">
                      {selectedEvento.titulo}
                    </h2>
                    <p className="mt-2 text-sm text-zinc-500">
                      Revisá el contenido completo del evento, editalo o
                      eliminálo si te equivocaste.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-[1.6rem] border border-white/6 bg-white/3 p-5">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <p className="text-sm text-zinc-500">Fecha</p>
                          <p className="mt-2 text-base font-medium text-zinc-100">
                            {formatearFecha(selectedEvento.fecha)}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-zinc-500">Hora</p>
                          <p className="mt-2 text-base font-medium text-zinc-100">
                            {selectedEvento.hora ?? "—"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5">
                        <p className="text-sm text-zinc-500">Lugar</p>
                        <p className="mt-2 text-base font-medium text-zinc-100">
                          {selectedEvento.lugar || "Sin lugar especificado"}
                        </p>
                      </div>

                      <div className="mt-5">
                        <p className="text-sm text-zinc-500">Notas</p>
                        <div className="mt-2 rounded-2xl border border-white/6 bg-black/20 p-4">
                          <p className="text-sm leading-6 text-zinc-400">
                            {selectedEvento.notas || "Sin notas cargadas"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <button
                      onClick={() => eliminarEvento(selectedEvento.id)}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-red-400/10 bg-red-500/5 px-5 py-2.5 text-sm text-red-200 transition hover:bg-red-500/8"
                    >
                      <Trash2 className="h-4 w-4" />
                      Eliminar
                    </button>

                    <button
                      onClick={() => abrirEditar(selectedEvento)}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/6 bg-white/5 px-5 py-2.5 text-sm font-medium text-zinc-100 transition hover:bg-white/8"
                    >
                      <Pencil className="h-4 w-4" />
                      Editar evento
                    </button>

                    <button
                      onClick={cerrarModal}
                      className="rounded-full border border-white/6 bg-black/20 px-5 py-2.5 text-sm text-zinc-300 transition hover:bg-white/4"
                    >
                      Cerrar
                    </button>
                  </div>
                </>
              )}

              {(modalMode === "create" || modalMode === "edit") && (
                <>
                  <div className="mb-7">
                    <p className="text-sm font-medium text-zinc-400">
                      {modalMode === "create" ? "Nuevo evento" : "Editar evento"}
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-100">
                      {modalMode === "create"
                        ? "Crear evento"
                        : "Actualizar evento"}
                    </h2>
                    <p className="mt-2 text-sm text-zinc-500">
                      Completá los datos del evento. Esta parte sigue siendo
                      visual y después se puede conectar al backend.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm text-zinc-400">
                        Título del evento
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                          type="text"
                          value={titulo}
                          onChange={(e) => setTitulo(e.target.value)}
                          placeholder="Ej: Reunión con el equipo"
                          className="w-full rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-zinc-400">
                        Fecha
                      </label>
                      <div className="relative">
                        <CalendarDays className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                          type="date"
                          value={fecha}
                          onChange={(e) => setFecha(e.target.value)}
                          className="w-full rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition focus:border-zinc-500/40 focus:bg-white/5"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-zinc-400">
                        Hora
                      </label>
                      <div className="relative">
                        <Clock3 className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                          type="time"
                          value={hora}
                          onChange={(e) => setHora(e.target.value)}
                          className="w-full rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition focus:border-zinc-500/40 focus:bg-white/5"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm text-zinc-400">
                        Lugar
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                          type="text"
                          value={lugar}
                          onChange={(e) => setLugar(e.target.value)}
                          placeholder="Ej: UAI - Aula 204 / Meet / Casa de Martina"
                          className="w-full rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm text-zinc-400">
                        Notas
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-4 top-4 h-4 w-4 text-zinc-500" />
                        <textarea
                          value={notas}
                          onChange={(e) => setNotas(e.target.value)}
                          placeholder="Detalles, recordatorios, observaciones..."
                          rows={5}
                          className="w-full resize-none rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <button
                      onClick={cerrarModal}
                      className="rounded-full border border-white/6 bg-black/20 px-5 py-2.5 text-sm text-zinc-300 transition hover:bg-white/4"
                    >
                      Cancelar
                    </button>

                    <button
                      onClick={guardarEvento}
                      className="rounded-full border border-white/6 bg-white/5 px-5 py-2.5 text-sm font-medium text-zinc-100 transition hover:bg-white/8"
                    >
                      {modalMode === "create"
                        ? "Guardar evento"
                        : "Guardar cambios"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}