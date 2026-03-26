import { useEffect, useState } from "react";
import { FileText, Upload } from "lucide-react";
import { api, type DocumentoArchivo, type DocumentoModulo } from "../api/client";

function formatearTamano(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Props = {
  titulo?: string;
  modulo: DocumentoModulo;
};

export default function DocumentosPanel({ titulo = "Documentos", modulo }: Props) {
  const [documentos, setDocumentos] = useState<DocumentoArchivo[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [abriendoId, setAbriendoId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const cargar = () => {
    api.documentos
      .list(modulo)
      .then(setDocumentos)
      .catch(() => setError("No se pudieron cargar los documentos"));
  };

  useEffect(() => {
    cargar();
  }, [modulo]);

  const onSubir = async (file: File | null) => {
    if (!file) return;
    setError("");
    setSubiendo(true);
    try {
      const nuevo = await api.documentos.upload(file, modulo);
      setDocumentos((prev) => [nuevo, ...prev]);
    } catch {
      setError("No se pudo subir el archivo. Permitidos: PDF, Excel y Word.");
    } finally {
      setSubiendo(false);
    }
  };

  const onAbrirODescargar = async (doc: DocumentoArchivo) => {
    setError("");
    setAbriendoId(doc.id);
    try {
      const { blob, contentType, fileName } = await api.documentos.getBlob(doc.id);
      const isPdf = contentType.includes("pdf");
      const url = URL.createObjectURL(blob);
      if (isPdf) {
        window.open(url, "_blank", "noopener,noreferrer");
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName || doc.nombreOriginal || "archivo";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5_000);
      }
    } catch {
      setError("No autorizado. Inicia sesion para abrir o descargar documentos.");
    } finally {
      setAbriendoId(null);
    }
  };

  return (
    <section className="rounded-4xl border border-white/6 bg-black/20 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">{titulo}</p>
          <p className="mt-1 text-sm text-zinc-500">Subi un PDF para abrirlo o un Excel/Word para descargarlo.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200 hover:bg-white/10">
          <Upload className="h-4 w-4" />
          {subiendo ? "Subiendo..." : "Subir archivo"}
          <input
            type="file"
            className="hidden"
            accept=".pdf,.xls,.xlsx,.doc,.docx,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              void onSubir(file);
              e.currentTarget.value = "";
            }}
          />
        </label>
      </div>

      {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}

      <div className="mt-4 space-y-2">
        {documentos.length === 0 ? (
          <p className="text-sm text-zinc-500">Todavia no hay archivos cargados.</p>
        ) : (
          documentos.map((doc) => {
            const esPdf = doc.contentType === "application/pdf";
            return (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/6 bg-white/3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-zinc-200">{doc.nombreOriginal}</p>
                  <p className="text-xs text-zinc-500">
                    {doc.contentType} · {formatearTamano(doc.tamanoBytes)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onAbrirODescargar(doc)}
                  disabled={abriendoId === doc.id}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {abriendoId === doc.id ? "Abriendo..." : esPdf ? "Abrir PDF" : "Descargar"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
