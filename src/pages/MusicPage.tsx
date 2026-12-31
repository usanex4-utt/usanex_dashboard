// src/pages/MusicPage.tsx
import { FormEvent, useState } from "react";
import { Eye, EyeOff, Music, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useAppDispatch } from "@/hooks/redux";
import {
  MUSIC_KEY_STORAGE,
  MusicTrack,
  TrackInput,
  musicApi,
  useDeleteTrackMutation,
  useImportAudioMutation,
  useUploadAudioMutation,
  useListTracksQuery,
  useSaveTrackMutation,
} from "@/api/musicApi";

const LANGUAGES: Record<string, string> = {
  hi: "Hindi", en: "English", pa: "Punjabi", bho: "Bhojpuri", ta: "Tamil", te: "Telugu",
  bn: "Bengali", mr: "Marathi", gu: "Gujarati", kn: "Kannada", ml: "Malayalam", ur: "Urdu",
};

const EMPTY: TrackInput = {
  title: "", artist: "", language: "hi", genre: "",
  audio_url: "", cover_url: "", duration_seconds: 0, license: "",
};

// Share pages are turned into direct file links where the host allows it.
function directAudioUrl(value: string): string {
  const url = value.trim();
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
  if (drive) return `https://drive.google.com/uc?export=download&id=${drive[1]}`;
  if (/^https:\/\/(www\.)?dropbox\.com\//.test(url)) {
    const link = new URL(url);
    link.searchParams.delete("dl");
    link.searchParams.set("raw", "1");
    return link.toString();
  }
  return url;
}

const STREAMING_SITES = /(youtube\.com|youtu\.be|spotify\.com|jiosaavn\.com|gaana\.com|instagram\.com)/i;

// The API stores a duration, so it is read from the audio instead of being typed in.
function readDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    const fail = () => reject(new Error("unplayable"));
    const timer = setTimeout(fail, 20000);
    const done = () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      clearTimeout(timer);
      resolve(Math.max(1, Math.round(audio.duration)));
    };
    audio.preload = "metadata";
    audio.onerror = () => { clearTimeout(timer); fail(); };
    audio.onloadedmetadata = () => {
      // Some formats (WebM) only report a length after seeking to the end.
      if (audio.duration === Infinity) audio.currentTime = 1e101;
      done();
    };
    audio.ondurationchange = done;
    audio.src = url;
  });
}

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50";
const iconButton = "rounded-lg p-2 text-slate-400 hover:bg-slate-100";

function errorText(error: unknown): string {
  const e = error as { status?: unknown; data?: { detail?: string } };
  if (e?.status === "FETCH_ERROR") return "Could not connect to the music server. Is it running?";
  return e?.data?.detail ?? "Something went wrong.";
}

export function MusicPage() {
  const [key, setKey] = useState(() => sessionStorage.getItem(MUSIC_KEY_STORAGE) ?? "");
  const [draft, setDraft] = useState("");
  const dispatch = useAppDispatch();

  const changeKey = (value: string) => {
    if (value) sessionStorage.setItem(MUSIC_KEY_STORAGE, value);
    else sessionStorage.removeItem(MUSIC_KEY_STORAGE);
    dispatch(musicApi.util.resetApiState());
    setKey(value);
    setDraft("");
  };

  if (key) return <Library onForgetKey={() => changeKey("")} />;

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); changeKey(draft.trim()); }}
      className="mx-auto max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <h2 className="text-lg font-semibold text-slate-900">Enter the music admin key</h2>
      <p className="text-sm text-slate-500">
        Use the MUSIC_ADMIN_KEY set on the music server. It is kept only in this browser tab.
      </p>
      <input type="password" required value={draft} onChange={(e) => setDraft(e.target.value)} className={field} aria-label="Music admin key" />
      <button className={`${primary} w-full`}>Open library</button>
    </form>
  );
}

function Library({ onForgetKey }: { onForgetKey: () => void }) {
  const { data, error, isLoading } = useListTracksQuery();
  const [save] = useSaveTrackMutation();
  const [remove] = useDeleteTrackMutation();
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");
  const [editing, setEditing] = useState<MusicTrack | "new" | null>(null);
  const [actionError, setActionError] = useState("");

  if (error) {
    return (
      <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-red-200 bg-red-50 p-6">
        <p className="text-sm text-red-700">{errorText(error)}</p>
        <button onClick={onForgetKey} className={primary}>Enter the key again</button>
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const tracks = (data?.tracks ?? []).filter(
    (t) => (!language || t.language === language) && `${t.title} ${t.artist}`.toLowerCase().includes(q)
  );

  const run = async (action: () => Promise<unknown>) => {
    setActionError("");
    try { await action(); } catch (e) { setActionError(errorText(e)); }
  };

  const hide = (t: MusicTrack) => {
    if (confirm(`"${t.title}" will be hidden from users. You can restore it later. Continue?`))
      run(() => remove({ id: t.id }).unwrap());
  };

  const destroy = (t: MusicTrack) => {
    if (confirm(`"${t.title}" will be deleted permanently and removed from any posts that use it. This cannot be undone. Continue?`))
      run(() => remove({ id: t.id, permanent: true }).unwrap());
  };

  const restore = ({ id, ...body }: MusicTrack) =>
    run(() => save({ id, body: { ...body, is_active: true } }).unwrap());

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search song or artist" className={`${field} pl-9`} aria-label="Search" />
        </label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className={`${field} sm:w-44`} aria-label="Language filter">
          <option value="">All languages</option>
          {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
        <button onClick={() => setEditing("new")} className={primary}>
          <Plus className="h-4 w-4" /> Add song
        </button>
      </div>

      {actionError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}

      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {isLoading && <li className="p-6 text-sm text-slate-500">Loading…</li>}
        {!isLoading && tracks.length === 0 && (
          <li className="p-6 text-sm text-slate-500">No songs found. Use "Add song" to add one.</li>
        )}
        {tracks.map((t) => (
          <li key={t.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
            <div className={`flex min-w-0 flex-1 items-center gap-3 ${t.is_active ? "" : "opacity-50"}`}>
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-50">
                {t.cover_url ? <img src={t.cover_url} alt="" className="h-full w-full object-cover" /> : <Music className="h-5 w-5 text-brand-600" />}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{t.title}</p>
                <p className="truncate text-xs text-slate-500">
                  {t.artist}, {LANGUAGES[t.language] ?? t.language}{t.is_active ? "" : " (hidden)"}
                </p>
              </div>
            </div>
            <audio controls preload="none" src={t.audio_url} className="h-9 w-full md:w-64" />
            <div className="flex justify-end gap-1">
              <button onClick={() => setEditing(t)} className={`${iconButton} hover:text-brand-600`} aria-label={`Edit ${t.title}`}>
                <Pencil className="h-4 w-4" />
              </button>
              {t.is_active ? (
                <button onClick={() => hide(t)} className={`${iconButton} hover:text-amber-600`} aria-label={`Hide ${t.title}`} title="Hide">
                  <EyeOff className="h-4 w-4" />
                </button>
              ) : (
                <button onClick={() => restore(t)} className={`${iconButton} hover:text-green-600`} aria-label={`Restore ${t.title}`} title="Restore">
                  <Eye className="h-4 w-4" />
                </button>
              )}
              <button onClick={() => destroy(t)} className={`${iconButton} hover:text-red-600`} aria-label={`Delete ${t.title} permanently`} title="Delete permanently">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing && <TrackForm track={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function TrackForm({ track, onClose }: { track: MusicTrack | null; onClose: () => void }) {
  const [form, setForm] = useState<TrackInput>(() => {
    if (!track) return EMPTY;
    const { id, is_active, ...rest } = track;
    return rest;
  });
  const [save, { isLoading, error }] = useSaveTrackMutation();

  const [broken, setBroken] = useState("");
  const blocked = STREAMING_SITES.test(form.audio_url);
  const unplayable = broken !== "" && broken === form.audio_url;

  const [upload, uploading] = useUploadAudioMutation();
  const [importLink, importing] = useImportAudioMutation();
  const copying = uploading.isLoading || importing.isLoading;
  const copyError = uploading.error ?? importing.error;
  const [saved, setSaved] = useState(false);
  const [checking, setChecking] = useState(false);

  const keep = async (request: Promise<{ data?: { url: string } }>) => {
    setSaved(false);
    const { data } = await request;
    if (data) {
      set("audio_url", data.url);
      setSaved(true);
    }
  };

  const pickFile = (file?: File) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) return alert("The file must be 25 MB or smaller.");
    importing.reset();
    keep(upload(file));
  };

  const set = (name: keyof TrackInput, value: string | number) =>
    setForm((f) => ({ ...f, [name]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    let duration = form.duration_seconds;
    if (!duration || form.audio_url !== track?.audio_url) {
      setChecking(true);
      try {
        duration = await readDuration(form.audio_url);
      } catch {
        setBroken(form.audio_url);
        return;
      } finally {
        setChecking(false);
      }
    }
    const result = await save({
      id: track?.id,
      body: { ...form, duration_seconds: duration, license: form.license || "Not recorded" },
    });
    if (!("error" in result)) onClose();
  };

  const input = (name: keyof TrackInput, label: string, props: Record<string, unknown> = {}) => (
    <label className="block space-y-1 text-sm font-medium text-slate-700">
      {label}
      <input value={String(form[name] ?? "")} onChange={(e) => set(name, e.target.value)} className={field} {...props} />
    </label>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <form onSubmit={submit} role="dialog" aria-modal="true" className="max-h-full w-full max-w-lg space-y-3 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">{track ? "Edit song" : "Add song"}</h2>
          <button type="button" onClick={onClose} className={iconButton} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        {input("title", "Title", { required: true, maxLength: 200 })}
        {input("artist", "Artist", { required: true, maxLength: 200 })}
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            Language
            <select value={form.language} onChange={(e) => set("language", e.target.value)} className={field}>
              {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </select>
          </label>
          {input("genre", "Genre", { maxLength: 60 })}
        </div>
        <label className="block space-y-1 text-sm font-medium text-slate-700">
          Option 1: Upload a song (MP3, M4A, AAC, WAV, OGG, Opus, FLAC or WebM, up to 25 MB)
          <input type="file" accept="audio/*,.mp3,.m4a,.mp4,.aac,.wav,.ogg,.opus,.flac,.webm" disabled={copying} onChange={(e) => pickFile(e.target.files?.[0])} className={field} />
        </label>
        <p className="text-center text-xs font-semibold uppercase text-slate-400">or</p>
        {input("audio_url", "Option 2: Paste a song URL (https)", {
          required: true,
          type: "url",
          pattern: "https://.*",
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => set("audio_url", directAudioUrl(e.target.value)),
        })}
        <button
          type="button"
          disabled={copying || blocked || !form.audio_url.startsWith("https://")}
          onClick={() => { uploading.reset(); keep(importLink(form.audio_url)); }}
          className="text-sm font-semibold text-brand-600 disabled:opacity-40"
        >
          {copying ? "Saving…" : "Save the audio from this link to my storage"}
        </button>
        {saved && !copying && <p className="text-sm text-green-600">The audio was saved to your storage.</p>}
        {copyError && !copying && <p role="alert" className="text-sm text-red-600">{errorText(copyError)}</p>}
        {blocked && (
          <p role="alert" className="text-sm text-red-600">
            Links from YouTube, Spotify and similar sites are not audio files. Enter a direct link to an audio file.
          </p>
        )}
        {unplayable && !blocked && (
          <p role="alert" className="text-sm text-red-600">This link does not play audio. Try another link.</p>
        )}
        {form.audio_url.startsWith("https://") && !blocked && (
          <audio key={form.audio_url} onError={() => setBroken(form.audio_url)} controls src={form.audio_url} className="h-9 w-full" />
        )}
        {error && <p role="alert" className="text-sm text-red-600">{errorText(error)}</p>}
        <button disabled={isLoading || blocked || copying || checking} className={`${primary} w-full`}>
          {checking ? "Checking audio…" : isLoading ? "Saving…" : track ? "Save changes" : "Add song"}
        </button>
      </form>
    </div>
  );
}
