import { X, LockKeyhole, User, ShieldCheck } from "lucide-react";

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function LoginModal({
  open,
  onClose,
}: LoginModalProps) {
  if (!open) return null;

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
              Iniciar sesión
            </h2>
            <p className="mt-2 text-sm text-zinc-500">
              Ingresá para acceder a tu panel y seguir organizando tu espacio.
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Usuario"
                className="w-full rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
              />
            </div>

            <div className="relative">
              <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                placeholder="Contraseña"
                className="w-full rounded-2xl border border-white/10 bg-white/3 py-3 pl-11 pr-4 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-500/40 focus:bg-white/5"
              />
            </div>

            <button className="w-full rounded-2xl border border-white/10 bg-linear-to-r from-zinc-200/10 to-zinc-500/10 py-3 font-medium text-zinc-100 transition hover:scale-[1.01] hover:from-zinc-200/15 hover:to-zinc-500/15">
              Ingresar
            </button>
          </div>

          <div className="mt-5 flex items-center justify-between text-sm text-zinc-500">
            <button className="transition hover:text-zinc-200">
              ¿Olvidaste tu contraseña?
            </button>
            <button className="transition hover:text-zinc-200">
              Crear cuenta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}