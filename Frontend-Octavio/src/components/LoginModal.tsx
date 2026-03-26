import { useState } from "react";
import { X, LockKeyhole, User, ShieldCheck } from "lucide-react";
import { api } from "../api/client";

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
  onLoginSuccess?: (email: string, nombreCompleto?: string | null) => void;
};

type Mode = "login" | "register";

export default function LoginModal({
  open,
  onClose,
  onLoginSuccess,
}: LoginModalProps) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [edad, setEdad] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        const res = await api.auth.login(email, password);
        if (res.ok) {
          onLoginSuccess?.(res.email, res.nombreCompleto);
          onClose();
        } else {
          setError("Usuario o contraseña incorrectos");
        }
      } else {
        const parsedEdad = parseInt(edad, 10);
        if (!nombre.trim() || !apellido.trim() || !email.trim() || !password.trim() || isNaN(parsedEdad)) {
          setError("Completá nombre, apellido, correo, contraseña y edad.");
          setLoading(false);
          return;
        }
        const res = await api.auth.register({
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          email: email.trim(),
          password,
          edad: parsedEdad,
        });
        if (res.ok) {
          onLoginSuccess?.(res.email, res.nombreCompleto);
          onClose();
        } else {
          setError("No se pudo registrar. Revisá los datos.");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-md">
      <div className="relative w-full max-w-md overflow-hidden rounded-4xl border border-white/10 bg-[#0c0d0f] shadow-2xl shadow-black/40">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />
        <div className="absolute -left-12 top-10 h-36 w-36 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -right-12 bottom-10 h-36 w-36 rounded-full bg-zinc-400/5 blur-3xl" />

        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full p-2 text-zinc-500 transition hover:bg-white/5 hover:text-zinc-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative p-8">
          <div className="mb-7">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
              <ShieldCheck className="h-7 w-7 text-zinc-100" />
            </div>

            <p className="mb-2 text-sm font-medium text-zinc-400">
              Acceso privado
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-100">
              {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
            </h2>
            <p className="mt-2 text-sm text-zinc-500">
              {mode === "login"
                ? "Ingresá para acceder a tu panel y seguir organizando tu espacio."
                : "Registrate para comenzar a usar Bankai."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {mode === "register" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                    className="w-full rounded-2xl border border-white/10 bg-white/3 px-4 py-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
                  />
                  <input
                    type="text"
                    placeholder="Apellido"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                    required
                    className="w-full rounded-2xl border border-white/10 bg-white/3 px-4 py-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
                  />
                </div>
                <input
                  type="number"
                  min={1}
                  max={120}
                  placeholder="Edad"
                  value={edad}
                  onChange={(e) => setEdad(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/3 px-4 py-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
                />
              </>
            )}

            <div className="relative">
              <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
              />
            </div>

            <div className="relative">
              <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl border border-white/10 bg-linear-to-r from-zinc-200/10 to-zinc-500/10 py-3 font-medium text-zinc-100 transition hover:scale-[1.01] hover:from-zinc-200/15 hover:to-zinc-500/15 disabled:opacity-50"
            >
              {loading ? "..." : mode === "login" ? "Ingresar" : "Crear cuenta"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-sm text-zinc-500">
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="transition hover:text-zinc-200"
            >
              {mode === "login" ? "Crear cuenta" : "Ya tengo cuenta"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
