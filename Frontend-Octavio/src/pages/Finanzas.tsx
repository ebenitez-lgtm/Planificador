import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, X, Wallet, Info, CreditCard } from "lucide-react";
import {
  api,
  type Cuenta,
  type CategoriaFinanza,
  type Transaccion,
  type Transferencia,
} from "../api/client";
import DocumentosPanel from "../components/DocumentosPanel";

const COLORES = [
  "emerald",
  "blue",
  "violet",
  "amber",
  "rose",
  "cyan",
  "green",
  "yellow",
];

const TIPOS_CUENTA = [
  { value: "efectivo", label: "Efectivo" },
  { value: "wallet", label: "Wallet" },
  { value: "tarjeta_credito", label: "Tarjeta de Crédito" },
  { value: "tarjeta_debito", label: "Tarjeta de Débito" },
  { value: "banco", label: "Cuenta de Banco" },
];

const MESES = [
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

function formatearMonto(n: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 2,
  }).format(n);
}

function formatearFecha(fecha: string) {
  if (!fecha) return "";
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${fecha}T00:00:00`));
}

function getInicioSemana(d: Date) {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const lunes = new Date(d);
  lunes.setDate(d.getDate() + diff);
  return lunes;
}

function getFinSemana(d: Date) {
  const inicio = getInicioSemana(d);
  const fin = new Date(inicio);
  fin.setDate(inicio.getDate() + 6);
  return fin;
}

export default function Finanzas() {
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [categorias, setCategorias] = useState<CategoriaFinanza[]>([]);
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [transferencias, setTransferencias] = useState<Transferencia[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalCuenta, setModalCuenta] = useState(false);
  const [modalCategoria, setModalCategoria] = useState(false);
  const [modalTransaccion, setModalTransaccion] = useState(false);
  const [modalTransferencia, setModalTransferencia] = useState(false);

  const [editCuenta, setEditCuenta] = useState<Cuenta | null>(null);
  const [editCategoria, setEditCategoria] = useState<CategoriaFinanza | null>(null);
  const [editTransaccion, setEditTransaccion] = useState<Transaccion | null>(null);
  const [esGastoTarjeta, setEsGastoTarjeta] = useState(false);

  const [nombreCuenta, setNombreCuenta] = useState("");
  const [tipoCuenta, setTipoCuenta] = useState("efectivo");
  const [saldoCuenta, setSaldoCuenta] = useState("");
  const [colorCuenta, setColorCuenta] = useState("emerald");

  const [nombreCategoria, setNombreCategoria] = useState("");
  const [colorCategoria, setColorCategoria] = useState("emerald");

  const [cuentaTransaccion, setCuentaTransaccion] = useState("");
  const [categoriaTransaccion, setCategoriaTransaccion] = useState("");
  const [montoTransaccion, setMontoTransaccion] = useState("");
  const [fechaTransaccion, setFechaTransaccion] = useState(new Date().toISOString().slice(0, 10));
  const [descripcionTransaccion, setDescripcionTransaccion] = useState("");
  const [tipoTransaccion, setTipoTransaccion] = useState<"gasto" | "ingreso">("gasto");

  const [cuentaOrigen, setCuentaOrigen] = useState("");
  const [cuentaDestino, setCuentaDestino] = useState("");
  const [montoTransferencia, setMontoTransferencia] = useState("");
  const [fechaTransferencia, setFechaTransferencia] = useState(new Date().toISOString().slice(0, 10));
  const [notasTransferencia, setNotasTransferencia] = useState("");

  const cargarDatos = () => {
    Promise.all([
      api.cuentas.list(),
      api.categoriasFinanza.list(),
      api.transacciones.list(),
      api.transferencias.list(),
    ])
      .then(([c, cat, t, tr]) => {
        setCuentas(c);
        setCategorias(cat);
        setTransacciones(t);
        setTransferencias(tr);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const inicioSemana = useMemo(() => getInicioSemana(new Date()), []);
  const finSemana = useMemo(() => getFinSemana(new Date()), []);
  const transaccionesSemana = useMemo(() => {
    return transacciones.filter((t) => {
      const d = new Date(`${t.fecha}T00:00:00`);
      return d >= inicioSemana && d <= finSemana;
    });
  }, [transacciones, inicioSemana, finSemana]);

  const gastoPorMes = useMemo(() => {
    const map: Record<string, number> = {};
    transacciones
      .filter((t) => t.tipo === "gasto")
      .forEach((t) => {
        const d = new Date(`${t.fecha}T00:00:00`);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        map[key] = (map[key] ?? 0) + Number(t.monto);
      });
    return map;
  }, [transacciones]);

  const mesesParaVista = useMemo(() => {
    const meses: { mes: number; anio: number }[] = [];
    const hoy = new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth() - 6 + i, 1);
      meses.push({ mes: d.getMonth(), anio: d.getFullYear() });
    }
    return meses;
  }, []);

  const cuentasTarjeta = useMemo(
    () =>
      cuentas.filter(
        (c) => c.tipo === "tarjeta_credito" || c.tipo === "tarjeta_debito"
      ),
    [cuentas]
  );

  const idsCuentasTarjeta = useMemo(
    () => new Set(cuentasTarjeta.map((c) => c.id)),
    [cuentasTarjeta]
  );

  const gastosTarjeta = useMemo(
    () =>
      transacciones.filter(
        (t) => t.tipo === "gasto" && idsCuentasTarjeta.has(t.cuentaId)
      ),
    [transacciones, idsCuentasTarjeta]
  );

  const totalGastosTarjetaMesActual = useMemo(() => {
    const now = new Date();
    const mes = now.getMonth();
    const anio = now.getFullYear();
    return gastosTarjeta
      .filter((t) => {
        const d = new Date(`${t.fecha}T00:00:00`);
        return d.getMonth() === mes && d.getFullYear() === anio;
      })
      .reduce((acc, t) => acc + Number(t.monto), 0);
  }, [gastosTarjeta]);

  const abrirCrearCuenta = () => {
    setEditCuenta(null);
    setNombreCuenta("");
    setTipoCuenta("efectivo");
    setSaldoCuenta("");
    setColorCuenta("emerald");
    setModalCuenta(true);
  };

  const abrirEditarCuenta = (c: Cuenta) => {
    setEditCuenta(c);
    setNombreCuenta(c.nombre);
    setTipoCuenta(c.tipo ?? "efectivo");
    setSaldoCuenta(String(c.saldo ?? 0));
    setColorCuenta(c.color ?? "emerald");
    setModalCuenta(true);
  };

  const guardarCuenta = async () => {
    if (!nombreCuenta.trim()) return;
    try {
      const saldo = parseFloat(saldoCuenta) || 0;
      if (editCuenta) {
        const updated = await api.cuentas.update(editCuenta.id, {
          nombre: nombreCuenta.trim(),
          tipo: tipoCuenta,
          saldo,
          color: colorCuenta,
        });
        setCuentas(cuentas.map((c) => (c.id === editCuenta.id ? updated : c)));
      } else {
        const nuevo = await api.cuentas.create({
          nombre: nombreCuenta.trim(),
          tipo: tipoCuenta,
          saldo,
          color: colorCuenta,
        });
        setCuentas([nuevo, ...cuentas]);
      }
      setModalCuenta(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const abrirCrearCategoria = () => {
    setEditCategoria(null);
    setNombreCategoria("");
    setColorCategoria("emerald");
    setModalCategoria(true);
  };

  const abrirEditarCategoria = (c: CategoriaFinanza) => {
    setEditCategoria(c);
    setNombreCategoria(c.nombre);
    setColorCategoria(c.color ?? "emerald");
    setModalCategoria(true);
  };

  const guardarCategoria = async () => {
    if (!nombreCategoria.trim()) return;
    try {
      if (editCategoria) {
        const updated = await api.categoriasFinanza.update(editCategoria.id, {
          nombre: nombreCategoria.trim(),
          color: colorCategoria,
        });
        setCategorias(categorias.map((c) => (c.id === editCategoria.id ? updated : c)));
      } else {
        const nuevo = await api.categoriasFinanza.create({
          nombre: nombreCategoria.trim(),
          color: colorCategoria,
        });
        setCategorias([nuevo, ...categorias]);
      }
      setModalCategoria(false);
    } catch {
      // ignore
    }
  };

  const abrirCrearTransaccion = () => {
    setEditTransaccion(null);
    setEsGastoTarjeta(false);
    setCuentaTransaccion(cuentas[0]?.id?.toString() ?? "");
    setCategoriaTransaccion(categorias[0]?.id?.toString() ?? "");
    setMontoTransaccion("");
    setFechaTransaccion(new Date().toISOString().slice(0, 10));
    setDescripcionTransaccion("");
    setTipoTransaccion("gasto");
    setModalTransaccion(true);
  };

  const abrirCrearGastoTarjeta = () => {
    // Si no hay cuentas de tarjeta, abrimos el modal de cuenta preconfigurado
    if (cuentasTarjeta.length === 0) {
      setEditCuenta(null);
      setNombreCuenta("");
      setTipoCuenta("tarjeta_credito");
      setSaldoCuenta("");
      setColorCuenta("emerald");
      setModalCuenta(true);
      return;
    }
    setEditTransaccion(null);
    setEsGastoTarjeta(true);
    setCuentaTransaccion(cuentasTarjeta[0]?.id?.toString() ?? "");
    setCategoriaTransaccion(categorias[0]?.id?.toString() ?? "");
    setMontoTransaccion("");
    setFechaTransaccion(new Date().toISOString().slice(0, 10));
    setDescripcionTransaccion("");
    setTipoTransaccion("gasto");
    setModalTransaccion(true);
  };

  const guardarTransaccion = async () => {
    const cuentaId = parseInt(cuentaTransaccion, 10);
    const monto = parseFloat(montoTransaccion);
    if (!cuentaId || isNaN(monto)) return;
    try {
      const payload = {
        cuentaId,
        categoriaId: categoriaTransaccion ? parseInt(categoriaTransaccion, 10) : null,
        monto,
        fecha: fechaTransaccion,
        descripcion: descripcionTransaccion.trim() || null,
        tipo: esGastoTarjeta ? "gasto" : tipoTransaccion,
      };
      if (editTransaccion) {
        await api.transacciones.update(editTransaccion.id, payload);
        setTransacciones(
          transacciones.map((t) =>
            t.id === editTransaccion.id ? { ...t, ...payload } : t
          )
        );
      } else {
        const nuevo = await api.transacciones.create(payload);
        setTransacciones([nuevo, ...transacciones]);
      }
      setModalTransaccion(false);
      setEsGastoTarjeta(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  const abrirCrearTransferencia = () => {
    setCuentaOrigen(cuentas[0]?.id?.toString() ?? "");
    setCuentaDestino(cuentas[1]?.id?.toString() ?? cuentas[0]?.id?.toString() ?? "");
    setMontoTransferencia("");
    setFechaTransferencia(new Date().toISOString().slice(0, 10));
    setNotasTransferencia("");
    setModalTransferencia(true);
  };

  const guardarTransferencia = async () => {
    const origenId = parseInt(cuentaOrigen, 10);
    const destinoId = parseInt(cuentaDestino, 10);
    const monto = parseFloat(montoTransferencia);
    if (!origenId || !destinoId || origenId === destinoId || isNaN(monto)) return;
    try {
      const nuevo = await api.transferencias.create({
        cuentaOrigenId: origenId,
        cuentaDestinoId: destinoId,
        monto,
        fecha: fechaTransferencia,
        notas: notasTransferencia.trim() || undefined,
      });
      setTransferencias([nuevo, ...transferencias]);
      setModalTransferencia(false);
      cargarDatos();
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-zinc-500">
        Cargando...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-4xl border border-white/6 bg-[linear-gradient(180deg,rgba(16,32,16,0.6),transparent)] py-12">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200)",
          }}
        />
        <div className="relative flex items-center gap-4 px-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10">
            <Wallet className="h-8 w-8 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100 md:text-4xl">
              FINANZAS
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Control de cuentas, transacciones y gastos
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[280px,1fr]">
        <aside className="space-y-6">
          <div className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Acciones Rápidas
            </p>
            <div className="mt-4 space-y-2">
              <button
                onClick={abrirCrearCuenta}
                title="Crear una nueva cuenta (efectivo, banco, tarjeta, wallet) para organizar tu dinero."
                className="flex w-full items-center gap-3 rounded-3xl border border-white/6 bg-white/3 px-4 py-3 text-left text-sm text-zinc-200 transition hover:bg-white/5"
              >
                <Plus className="h-4 w-4 text-emerald-400" />
                Agregar Cuenta
                <Info className="ml-auto h-4 w-4 text-zinc-500" />
              </button>
              <button
                onClick={abrirCrearCategoria}
                title="Definir una categoría (ej. Comida, Transporte) para clasificar tus gastos e ingresos."
                className="flex w-full items-center gap-3 rounded-3xl border border-white/6 bg-white/3 px-4 py-3 text-left text-sm text-zinc-200 transition hover:bg-white/5"
              >
                <Plus className="h-4 w-4 text-emerald-400" />
                Agregar Categoría
                <Info className="ml-auto h-4 w-4 text-zinc-500" />
              </button>
              <button
                onClick={abrirCrearTransaccion}
                title="Registrar un gasto o ingreso en una cuenta, con fecha, monto y descripción."
                className="flex w-full items-center gap-3 rounded-3xl border border-white/6 bg-white/3 px-4 py-3 text-left text-sm text-zinc-200 transition hover:bg-white/5"
              >
                <Plus className="h-4 w-4 text-emerald-400" />
                Agregar Transacción
                <Info className="ml-auto h-4 w-4 text-zinc-500" />
              </button>
              <button
                onClick={abrirCrearGastoTarjeta}
                title="Registrar un gasto directamente sobre una tarjeta de crédito o débito (si no tenés, te pedimos crear una)."
                className="flex w-full items-center gap-3 rounded-3xl border border-white/6 bg-white/3 px-4 py-3 text-left text-sm text-zinc-200 transition hover:bg-white/5"
              >
                <CreditCard className="h-4 w-4 text-rose-300" />
                Agregar Gasto de Tarjeta
                <Info className="ml-auto h-4 w-4 text-zinc-500" />
              </button>
              <button
                onClick={abrirCrearTransferencia}
                title="Mover dinero entre dos cuentas (por ejemplo, de Efectivo a Banco). No afecta el total."
                className="flex w-full items-center gap-3 rounded-3xl border border-white/6 bg-white/3 px-4 py-3 text-left text-sm text-zinc-200 transition hover:bg-white/5"
              >
                <Plus className="h-4 w-4 text-emerald-400" />
                Agregar Transferencia
                <Info className="ml-auto h-4 w-4 text-zinc-500" />
              </button>
            </div>
          </div>

          <div className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Cuentas
              </p>
              <button
                onClick={abrirCrearCuenta}
                className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {cuentas.length === 0 ? (
                <p className="text-sm text-zinc-500">Sin cuentas</p>
              ) : (
                cuentas.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/3 px-4 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full bg-${c.color ?? "emerald"}-500`}
                        style={{
                          backgroundColor:
                            c.color === "emerald"
                              ? "rgb(16 185 129)"
                              : c.color === "blue"
                              ? "rgb(59 130 246)"
                              : c.color === "violet"
                              ? "rgb(139 92 246)"
                              : c.color === "amber"
                              ? "rgb(245 158 11)"
                              : "rgb(16 185 129)",
                        }}
                      />
                      <span className="text-sm text-zinc-200">{c.nombre}</span>
                    </div>
                    <button
                      onClick={() => abrirEditarCuenta(c)}
                      className="rounded-full p-1 text-zinc-500 hover:bg-white/5"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Tarjetas (crédito / débito)
              </p>
              <span className="text-xs text-zinc-500">
                Mes actual: {formatearMonto(totalGastosTarjetaMesActual)}
              </span>
            </div>
            <div className="mt-4 space-y-2">
              {gastosTarjeta.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/3 px-4 py-3"
                >
                  <div>
                    <p className="line-clamp-1 text-sm text-zinc-200">
                      {t.descripcion || "Consumo sin descripción"}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {t.cuentaNombre || "Tarjeta"} · {formatearFecha(t.fecha)}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-rose-400">
                    -{formatearMonto(Number(t.monto))}
                  </span>
                </div>
              ))}
              {gastosTarjeta.length === 0 && (
                <p className="text-sm text-zinc-500">Sin gastos de tarjeta registrados</p>
              )}
            </div>
          </div>

          <div className="rounded-4xl border border-white/6 bg-black/20 p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Transacciones
              </p>
              <button
                onClick={abrirCrearTransaccion}
                className="rounded-full p-1.5 text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {transacciones.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/3 px-4 py-3"
                >
                  <div>
                    <p className="text-sm text-zinc-200 line-clamp-1">
                      {t.descripcion || "Sin descripción"}
                    </p>
                    <p className="text-xs text-zinc-500">{formatearFecha(t.fecha)}</p>
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      t.tipo === "ingreso" ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {t.tipo === "ingreso" ? "+" : "-"}
                    {formatearMonto(Number(t.monto))}
                  </span>
                </div>
              ))}
              {transacciones.length === 0 && (
                <p className="text-sm text-zinc-500">Nueva transacción</p>
              )}
            </div>
          </div>
        </aside>

        <main className="space-y-6">
          <section>
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-zinc-500">
              Cuentas
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {cuentas.map((c) => (
                <div
                  key={c.id}
                  className="min-w-[180px] flex-1 rounded-4xl border border-white/6 bg-black/20 p-5 transition hover:border-white/10"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          c.color === "emerald"
                            ? "rgb(16 185 129)"
                            : c.color === "blue"
                            ? "rgb(59 130 246)"
                            : c.color === "violet"
                            ? "rgb(139 92 246)"
                            : c.color === "amber"
                            ? "rgb(245 158 11)"
                            : "rgb(16 185 129)",
                      }}
                    />
                    <span className="text-xs text-zinc-500">
                      {c.tipo === "efectivo"
                        ? "Efectivo"
                        : c.tipo === "wallet"
                        ? "Wallet"
                        : c.tipo === "tarjeta_credito"
                        ? "Tarjeta de Crédito"
                        : c.tipo === "tarjeta_debito"
                        ? "Tarjeta de Débito"
                        : c.tipo === "banco"
                        ? "Banco"
                        : c.tipo ?? "Cuenta"}
                    </span>
                  </div>
                  <p className="mt-3 text-xl font-semibold text-zinc-100">
                    {formatearMonto(Number(c.saldo))}
                  </p>
                  <p className="mt-1 text-sm text-zinc-400">{c.nombre}</p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-emerald-500/80"
                      style={{
                        width: `${Math.min(
                          100,
                          (Number(c.saldo) / Math.max(1, cuentas.reduce((a, x) => a + Number(x.saldo), 0))) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
              <button
                onClick={abrirCrearCuenta}
                className="flex min-w-[160px] flex-col items-center justify-center rounded-4xl border border-dashed border-white/10 bg-white/[0.02] py-8 text-zinc-500 transition hover:border-white/20 hover:bg-white/5 hover:text-zinc-300"
              >
                <Plus className="h-8 w-8" />
                <span className="mt-2 text-sm">Agregar cuenta</span>
              </button>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-zinc-500">
              Control de la semana
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-4xl border border-white/6 bg-black/20 p-5">
                <p className="text-xs text-zinc-500">Gastos</p>
                <div className="mt-4 space-y-3">
                  {transaccionesSemana
                    .filter((t) => t.tipo === "gasto")
                    .slice(0, 6)
                    .map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/3 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm text-zinc-200">
                            {t.descripcion || "Sin descripción"}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {t.categoriaNombre || "—"} · {formatearFecha(t.fecha)}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-rose-400">
                          -{formatearMonto(Number(t.monto))}
                        </span>
                      </div>
                    ))}
                  {transaccionesSemana.filter((t) => t.tipo === "gasto").length === 0 && (
                    <p className="py-4 text-center text-sm text-zinc-500">Sin gastos esta semana</p>
                  )}
                </div>
              </div>
              <div className="rounded-4xl border border-white/6 bg-black/20 p-5">
                <p className="text-xs text-zinc-500">Ingresos</p>
                <div className="mt-4 space-y-3">
                  {transaccionesSemana
                    .filter((t) => t.tipo === "ingreso")
                    .slice(0, 6)
                    .map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/3 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm text-zinc-200">
                            {t.descripcion || "Sin descripción"}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {t.categoriaNombre || "—"} · {formatearFecha(t.fecha)}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-emerald-400">
                          +{formatearMonto(Number(t.monto))}
                        </span>
                      </div>
                    ))}
                  {transaccionesSemana.filter((t) => t.tipo === "ingreso").length === 0 && (
                    <p className="py-4 text-center text-sm text-zinc-500">Sin ingresos esta semana</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-zinc-500">
              Categorías
            </h2>
            <div className="flex flex-wrap gap-3">
              {categorias.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2 rounded-2xl border border-white/6 bg-black/20 px-4 py-3"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor:
                        c.color === "emerald"
                          ? "rgb(16 185 129)"
                          : c.color === "blue"
                          ? "rgb(59 130 246)"
                          : c.color === "violet"
                          ? "rgb(139 92 246)"
                          : c.color === "amber"
                          ? "rgb(245 158 11)"
                          : "rgb(16 185 129)",
                    }}
                  />
                  <span className="text-sm text-zinc-200">{c.nombre}</span>
                  <button
                    onClick={() => abrirEditarCategoria(c)}
                    className="rounded-full p-1 text-zinc-500 hover:bg-white/5"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <button
                onClick={abrirCrearCategoria}
                className="rounded-2xl border border-dashed border-white/10 px-4 py-3 text-sm text-zinc-500 hover:border-white/20 hover:text-zinc-300"
              >
                + Agregar categoría
              </button>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-zinc-500">
              Gasto por mes
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {mesesParaVista.map(({ mes, anio }) => {
                const key = `${anio}-${mes}`;
                const total = gastoPorMes[key] ?? 0;
                return (
                  <div
                    key={key}
                    className="rounded-4xl border border-white/6 bg-black/20 p-5 transition hover:border-white/10"
                  >
                    <p className="text-xs text-zinc-500">
                      {MESES[mes]} {anio}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-zinc-100">
                      {formatearMonto(total)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {categorias.slice(0, 3).map((cat) => (
                        <span
                          key={cat.id}
                          className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-zinc-500"
                        >
                          {cat.nombre}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>

      <DocumentosPanel titulo="Documentos de Finanzas" modulo="FINANZAS" />

      {modalCuenta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editCuenta ? "Editar cuenta" : "Nueva cuenta"}
              </h3>
              <button
                onClick={() => setModalCuenta(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Nombre</label>
                <input
                  value={nombreCuenta}
                  onChange={(e) => setNombreCuenta(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-emerald-400/30"
                  placeholder="Ej: Efectivo"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Tipo</label>
                <select
                  value={tipoCuenta}
                  onChange={(e) => setTipoCuenta(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                >
                  {TIPOS_CUENTA.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Saldo inicial</label>
                <input
                  type="number"
                  step="0.01"
                  value={saldoCuenta}
                  onChange={(e) => setSaldoCuenta(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Color</label>
                <div className="flex flex-wrap gap-2">
                  {COLORES.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setColorCuenta(col)}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        colorCuenta === col
                          ? "border-emerald-400"
                          : "border-transparent hover:border-white/20"
                      }`}
                      style={{
                        backgroundColor:
                          col === "emerald"
                            ? "rgb(16 185 129)"
                            : col === "blue"
                            ? "rgb(59 130 246)"
                            : col === "violet"
                            ? "rgb(139 92 246)"
                            : col === "amber"
                            ? "rgb(245 158 11)"
                            : col === "rose"
                            ? "rgb(244 63 94)"
                            : col === "cyan"
                            ? "rgb(6 182 212)"
                            : col === "green"
                            ? "rgb(34 197 94)"
                            : "rgb(234 179 8)",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setModalCuenta(false)}
                className="flex-1 rounded-2xl border border-white/10 py-2.5 text-sm text-zinc-400"
              >
                Cancelar
              </button>
              <button
                onClick={guardarCuenta}
                className="flex-1 rounded-2xl bg-emerald-500/20 py-2.5 text-sm font-medium text-emerald-400 hover:bg-emerald-500/30"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalCategoria && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editCategoria ? "Editar categoría" : "Nueva categoría"}
              </h3>
              <button
                onClick={() => setModalCategoria(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Nombre</label>
                <input
                  value={nombreCategoria}
                  onChange={(e) => setNombreCategoria(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none focus:border-emerald-400/30"
                  placeholder="Ej: Salud, Transporte, Comida"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Color</label>
                <div className="flex flex-wrap gap-2">
                  {COLORES.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setColorCategoria(col)}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        colorCategoria === col
                          ? "border-emerald-400"
                          : "border-transparent hover:border-white/20"
                      }`}
                      style={{
                        backgroundColor:
                          col === "emerald"
                            ? "rgb(16 185 129)"
                            : col === "blue"
                            ? "rgb(59 130 246)"
                            : col === "violet"
                            ? "rgb(139 92 246)"
                            : col === "amber"
                            ? "rgb(245 158 11)"
                            : col === "rose"
                            ? "rgb(244 63 94)"
                            : col === "cyan"
                            ? "rgb(6 182 212)"
                            : col === "green"
                            ? "rgb(34 197 94)"
                            : "rgb(234 179 8)",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setModalCategoria(false)}
                className="flex-1 rounded-2xl border border-white/10 py-2.5 text-sm text-zinc-400"
              >
                Cancelar
              </button>
              <button
                onClick={guardarCategoria}
                className="flex-1 rounded-2xl bg-emerald-500/20 py-2.5 text-sm font-medium text-emerald-400 hover:bg-emerald-500/30"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalTransaccion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">
                {editTransaccion
                  ? "Editar transacción"
                  : esGastoTarjeta
                  ? "Nuevo gasto de tarjeta"
                  : "Nueva transacción"}
              </h3>
              <button
                onClick={() => setModalTransaccion(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Tipo</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTipoTransaccion("gasto")}
                    disabled={esGastoTarjeta}
                    className={`flex-1 rounded-2xl py-2.5 text-sm ${
                      tipoTransaccion === "gasto"
                        ? "bg-rose-500/20 text-rose-400"
                        : "border border-white/10 text-zinc-400"
                    } ${esGastoTarjeta ? "opacity-80" : ""}`}
                  >
                    Gasto
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoTransaccion("ingreso")}
                    disabled={esGastoTarjeta}
                    className={`flex-1 rounded-2xl py-2.5 text-sm ${
                      tipoTransaccion === "ingreso"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "border border-white/10 text-zinc-400"
                    } ${esGastoTarjeta ? "cursor-not-allowed opacity-50" : ""}`}
                  >
                    Ingreso
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Cuenta</label>
                <select
                  value={cuentaTransaccion}
                  onChange={(e) => setCuentaTransaccion(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                >
                  {(esGastoTarjeta ? cuentasTarjeta : cuentas).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Categoría</label>
                <select
                  value={categoriaTransaccion}
                  onChange={(e) => setCategoriaTransaccion(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                >
                  <option value="">Sin categoría</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Monto</label>
                <input
                  type="number"
                  step="0.01"
                  value={montoTransaccion}
                  onChange={(e) => setMontoTransaccion(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Fecha</label>
                <input
                  type="date"
                  value={fechaTransaccion}
                  onChange={(e) => setFechaTransaccion(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Descripción</label>
                <input
                  value={descripcionTransaccion}
                  onChange={(e) => setDescripcionTransaccion(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Ej: Netflix, Luz, Sueldo"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setModalTransaccion(false)}
                className="flex-1 rounded-2xl border border-white/10 py-2.5 text-sm text-zinc-400"
              >
                Cancelar
              </button>
              <button
                onClick={guardarTransaccion}
                className="flex-1 rounded-2xl bg-emerald-500/20 py-2.5 text-sm font-medium text-emerald-400 hover:bg-emerald-500/30"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalTransferencia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-4xl border border-white/10 bg-[#0b0c0d] p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">Nueva transferencia</h3>
              <button
                onClick={() => setModalTransferencia(false)}
                className="rounded-full p-2 text-zinc-500 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Cuenta origen</label>
                <select
                  value={cuentaOrigen}
                  onChange={(e) => setCuentaOrigen(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                >
                  {cuentas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Cuenta destino</label>
                <select
                  value={cuentaDestino}
                  onChange={(e) => setCuentaDestino(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                >
                  {cuentas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Monto</label>
                <input
                  type="number"
                  step="0.01"
                  value={montoTransferencia}
                  onChange={(e) => setMontoTransferencia(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Fecha</label>
                <input
                  type="date"
                  value={fechaTransferencia}
                  onChange={(e) => setFechaTransferencia(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-zinc-400">Notas</label>
                <input
                  value={notasTransferencia}
                  onChange={(e) => setNotasTransferencia(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-zinc-100 outline-none"
                  placeholder="Opcional"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setModalTransferencia(false)}
                className="flex-1 rounded-2xl border border-white/10 py-2.5 text-sm text-zinc-400"
              >
                Cancelar
              </button>
              <button
                onClick={guardarTransferencia}
                className="flex-1 rounded-2xl bg-emerald-500/20 py-2.5 text-sm font-medium text-emerald-400 hover:bg-emerald-500/30"
              >
                Transferir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
