// src/pages/NexaKnowledgePage.tsx
import { useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import {
  useListDocumentsQuery,
  useUploadDocumentMutation,
  useDeleteDocumentMutation,
} from "@/api/nexaApi";
import {
  UploadCloud,
  FileText,
  Trash2,
  Sparkles,
  Loader2,
  Database,
} from "lucide-react";

export function NexaKnowledgePage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data: list,
    isLoading: listLoading,
    isError: listError,
  } = useListDocumentsQuery();

  const [upload, { isLoading: isUploading, error: uploadErr }] =
    useUploadDocumentMutation();

  const [del, { isLoading: isDeleting }] = useDeleteDocumentMutation();

  const apiError =
    uploadErr && "data" in uploadErr
      ? (uploadErr.data as { detail?: string })?.detail
      : null;

  const reset = () => {
    setSelectedFile(null);
    setSuccessMsg(null);
    setActionError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onPick = (file: File | null) => {
    setSuccessMsg(null);
    setActionError(null);
    if (!file) return;

    const ok =
      file.name.toLowerCase().endsWith(".pdf") ||
      file.name.toLowerCase().endsWith(".txt");

    if (!ok) {
      setActionError("Only .pdf and .txt files are supported.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setActionError("File is larger than 20 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    onPick(e.dataTransfer.files?.[0] ?? null);
  };

  const onUpload = async () => {
    if (!selectedFile) return;
    setSuccessMsg(null);
    setActionError(null);

    try {
      const res = await upload(selectedFile).unwrap();
      setSuccessMsg(
        `${res.filename} indexed as ${res.chunks_count} chunks.`,
      );
      reset();
    } catch (e: any) {
      setActionError(
        e?.data?.detail ?? "Upload failed. Please try again.",
      );
    }
  };

  const onDelete = async (source: string) => {
    if (!confirm(`Delete "${source}" from NEXA's knowledge base?`)) return;

    setSuccessMsg(null);
    setActionError(null);

    try {
      const res = await del(source).unwrap();
      setSuccessMsg(
        `Deleted ${res.deleted_chunks} chunks from "${source}".`,
      );
    } catch (e: any) {
      setActionError(e?.data?.detail ?? "Delete failed.");
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            <Sparkles className="h-6 w-6 text-indigo-600" />
            NEXA Knowledge
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Upload PDF / TXT files to train NEXA. Chunks are stored in
            pgvector and become searchable immediately.
          </p>
        </div>

        <Card className="flex items-center gap-3 px-4 py-3">
          <Database className="h-5 w-5 text-indigo-600" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Indexed chunks
            </p>
            <p className="text-lg font-bold tabular-nums text-slate-900">
              {list?.chunks ?? 0}
            </p>
          </div>
        </Card>
      </div>

      {/* Alerts */}
      {apiError && <Alert variant="error">{apiError}</Alert>}
      {actionError && <Alert variant="error">{actionError}</Alert>}
      {successMsg && <Alert variant="success">{successMsg}</Alert>}

      {/* Upload area */}
      <Card className="p-5 sm:p-7">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={[
            "flex cursor-pointer flex-col items-center justify-center gap-3",
            "rounded-2xl border-2 border-dashed px-6 py-12 text-center transition",
            dragActive
              ? "border-indigo-500 bg-indigo-50/60"
              : "border-slate-300 bg-slate-50/40 hover:border-indigo-400 hover:bg-slate-50",
          ].join(" ")}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <UploadCloud className="h-7 w-7" />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Drag & drop a PDF or TXT here
            </p>
            <p className="mt-1 text-xs text-slate-500">
              or click to browse. Max 20 MB.
            </p>
          </div>

          {selectedFile && (
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
              <FileText className="h-4 w-4 text-indigo-600" />
              <span className="max-w-[220px] truncate">
                {selectedFile.name}
              </span>
              <span className="text-xs text-slate-400">
                ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </span>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            className="hidden"
            onChange={(e) => onPick(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Button
            variant="secondary"
            onClick={reset}
            disabled={isUploading || !selectedFile}
          >
            Clear
          </Button>
          <Button
            onClick={onUpload}
            loading={isUploading}
            disabled={!selectedFile || isUploading}
          >
            {isUploading ? "Indexing…" : "Upload & Train NEXA"}
          </Button>
        </div>
      </Card>

      {/* Documents list */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            Indexed documents
          </h3>
          <p className="text-xs text-slate-500">
            {list?.documents.length ?? 0} source
            {(list?.documents.length ?? 0) === 1 ? "" : "s"}
          </p>
        </div>

        {listLoading ? (
          <div className="flex items-center gap-2 px-5 py-6 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading documents…
          </div>
        ) : listError ? (
          <div className="px-5 py-6 text-sm text-red-600">
            Failed to load documents.
          </div>
        ) : (list?.documents.length ?? 0) === 0 ? (
          <div className="flex flex-col items-center gap-2 px-5 py-12 text-center text-slate-400">
            <FileText className="h-8 w-8 opacity-50" />
            <p className="text-sm">
              No documents yet. Upload a PDF to get started.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {list?.documents.map((source) => (
              <li
                key={source}
                className="flex items-center justify-between gap-3 px-5 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="h-4 w-4 flex-shrink-0 text-indigo-600" />
                  <span className="truncate text-sm font-medium text-slate-800">
                    {source}
                  </span>
                </div>
                <button
                  onClick={() => onDelete(source)}
                  disabled={isDeleting}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}