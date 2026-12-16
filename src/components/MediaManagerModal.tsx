import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  X,
  Image as ImageIcon,
  Music,
  Upload,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Megaphone,
  Plus,
  Check,
} from "lucide-react";
import type { UrgentMessage } from "./Footer.tsx";

export interface DbMediaItem {
  id: string; // "image/<nama-file>" atau "audio/<nama-file>"
  kind: "image" | "audio";
  name: string; // nama file di folder uploads
  filename: string; // nama asli untuk ditampilkan
  url: string;
  size: number;
  created_at: string;
}

interface MediaManagerModalProps {
  defaultImages: string[]; // src berkas bawaan di public/images
  defaultAudios: string[]; // src berkas bawaan di public/audio
  hiddenDefaults: string[];
  runningText: string;
  urgentMessages: UrgentMessage[];
  onFooterChange: (runningText: string, urgentMessages: UrgentMessage[]) => void;
  onClose?: () => void;
  asPage?: boolean; // tampil sebagai halaman penuh (bukan popup)
  onChanged: () => void; // minta App memuat ulang daftar media
}

const PIN_KEY = "kgtk_admin_pin";
const MAX_IMAGE_MB = 15;
const MAX_AUDIO_MB = 40;

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function baseName(src: string) {
  try {
    return decodeURIComponent(src.split("/").pop() || src);
  } catch {
    return src.split("/").pop() || src;
  }
}

export function MediaManagerModal({
  defaultImages,
  defaultAudios,
  hiddenDefaults,
  runningText,
  urgentMessages,
  onFooterChange,
  onClose,
  onChanged,
  asPage = false,
}: MediaManagerModalProps) {
  const [tab, setTab] = useState<"image" | "audio" | "footer">("image");
  // Tab yang dipakai untuk bagian foto/audio (tab footer tidak memakainya)
  const mediaTab: "image" | "audio" = tab === "audio" ? "audio" : "image";
  const [items, setItems] = useState<DbMediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);
  const [showDefaults, setShowDefaults] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // PIN admin (hanya bila server mengaktifkan ADMIN_PIN)
  const [pinConfigured, setPinConfigured] = useState<boolean | null>(null);
  const [pin, setPin] = useState(() => sessionStorage.getItem(PIN_KEY) || "");
  const [pinInput, setPinInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);

  const authHeaders = useCallback(
    (extra: Record<string, string> = {}) =>
      pin ? { "x-admin-pin": pin, ...extra } : extra,
    [pin],
  );

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/media");
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Gagal memuat daftar media.");
      setItems(data);
      setError("");
    } catch (e: any) {
      setError(e?.message || "Gagal memuat daftar media.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Cek apakah PIN dibutuhkan, dan apakah PIN tersimpan masih berlaku
  useEffect(() => {
    (async () => {
      try {
        const cfgRes = await fetch("/api/media/config");
        const cfg = await cfgRes.json().catch(() => null);
        if (!cfgRes.ok || !cfg || typeof cfg.pinConfigured !== "boolean") {
          throw new Error("api-lama");
        }
        setPinConfigured(Boolean(cfg.pinConfigured));
        if (!cfg.pinConfigured) return;
        if (pin) {
          const r = await fetch("/api/media/check-pin", {
            headers: { "x-admin-pin": pin },
          });
          if (r.ok) setUnlocked(true);
          else sessionStorage.removeItem(PIN_KEY);
        }
      } catch {
        setPinConfigured(null);
        setError(
          "Server belum menjalankan versi terbaru (API admin tidak ditemukan). Hentikan server lalu jalankan ulang; bila memakai mode production, jalankan juga: npm run build",
        );
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (unlocked) loadItems();
  }, [unlocked, loadItems]);

  useEffect(() => {
    if (asPage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, asPage]);

  const submitPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const r = await fetch("/api/media/check-pin", {
      headers: { "x-admin-pin": pinInput },
    });
    if (r.ok) {
      sessionStorage.setItem(PIN_KEY, pinInput);
      setPin(pinInput);
      setUnlocked(true);
      setPinInput("");
    } else {
      const data = await r.json().catch(() => ({}));
      setError(data?.error || "PIN salah.");
    }
  };

  const logout = () => {
    sessionStorage.removeItem(PIN_KEY);
    setPin("");
    setUnlocked(false);
  };

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    setError("");
    let ok = 0;
    const failed: string[] = [];

    for (const file of files) {
      const isImage = file.type.startsWith("image/");
      const isAudio = file.type.startsWith("audio/");
      if ((mediaTab === "image" && !isImage) || (mediaTab === "audio" && !isAudio)) {
        failed.push(
          `${file.name}: bukan file ${mediaTab === "image" ? "foto" : "audio"}`,
        );
        continue;
      }
      const maxMb = mediaTab === "image" ? MAX_IMAGE_MB : MAX_AUDIO_MB;
      if (file.size > maxMb * 1024 * 1024) {
        failed.push(`${file.name}: melebihi ${maxMb} MB`);
        continue;
      }

      setUploading(file.name);
      try {
        const res = await fetch(`/api/media?kind=${mediaTab}`, {
          method: "POST",
          headers: authHeaders({
            "Content-Type": file.type,
            "x-filename": encodeURIComponent(file.name),
          }),
          body: file,
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error || `HTTP ${res.status}`);
        }
        ok++;
      } catch (e: any) {
        failed.push(`${file.name}: ${e?.message || "gagal diunggah"}`);
      }
    }

    setUploading("");
    if (fileRef.current) fileRef.current.value = "";
    if (ok > 0) {
      showNotice(`${ok} file berhasil ditambahkan.`);
      await loadItems();
      onChanged();
    }
    if (failed.length > 0) setError(failed.join("\n"));
  };

  const deleteItem = async (it: DbMediaItem) => {
    setError("");
    try {
      const res = await fetch(
        `/api/media?kind=${it.kind}&name=${encodeURIComponent(it.name)}`,
        {
        method: "DELETE",
        headers: authHeaders(),
        },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      setConfirmId(null);
      showNotice("File dihapus.");
      await loadItems();
      onChanged();
    } catch (e: any) {
      setError(e?.message || "Gagal menghapus file.");
    }
  };

  const toggleDefault = async (src: string, hide: boolean) => {
    setError("");
    try {
      const res = await fetch("/api/media/hidden", {
        method: hide ? "POST" : "DELETE",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ src }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      onChanged();
    } catch (e: any) {
      setError(e?.message || "Gagal mengubah berkas bawaan.");
    }
  };

  const tabItems = items.filter((i) => i.kind === mediaTab);
  const defaults = mediaTab === "image" ? defaultImages : defaultAudios;
  const hiddenCount = defaults.filter((d) => hiddenDefaults.includes(d)).length;

  return (
    <div
      className={
        asPage
          ? "min-h-screen flex items-start justify-center p-4 sm:p-8 bg-slate-950"
          : "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
      }
      onClick={asPage ? undefined : onClose}
    >
      <div
        className={`relative w-full flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl text-slate-100 ${
          asPage ? "max-w-4xl min-h-[80vh]" : "max-w-3xl max-h-[92vh]"
        }`}
        onClick={(e) => e.stopPropagation()}
        role={asPage ? undefined : "dialog"}
        aria-modal={asPage ? undefined : true}
        aria-label="Kelola Foto dan Audio"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {asPage ? "Admin Digital Display KGTK" : "Kelola Foto & Audio"}
              </h3>
              <p className="text-xs text-slate-400">
                Kelola foto, audio, dan pesan footer yang tampil di layar.
              </p>
            </div>
          </div>
          {asPage ? (
            <div className="flex items-center gap-2">
              {unlocked && (
                <button
                  onClick={logout}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Keluar
                </button>
              )}
              <a
                href="/"
                className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
              >
                Lihat Layar
              </a>
            </div>
          ) : (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* ADMIN_PIN belum dikonfigurasi */}
        {pinConfigured === false ? (
          <div className="p-8 text-center space-y-3">
            <div className="inline-flex p-3 rounded-full bg-slate-800 text-amber-400">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-sm text-slate-200 font-semibold">
              Halaman admin belum diaktifkan.
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Tambahkan baris <code className="text-sky-300">ADMIN_PIN="pin-rahasia-anda"</code>{" "}
              di file <code className="text-sky-300">.env</code>, lalu jalankan ulang server.
            </p>
          </div>
        ) : pinConfigured === null && !unlocked ? (
          <div className="p-8 text-center text-xs text-slate-400">
            {error || "Memuat…"}
          </div>
        ) : !unlocked ? (
          <form onSubmit={submitPin} className="p-8 flex flex-col items-center gap-4">
            <div className="p-3 rounded-full bg-slate-800 text-sky-400">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-sm text-slate-300">
              Masukkan PIN admin untuk mengelola media.
            </p>
            <input
              type="password"
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-56 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-center tracking-widest focus:outline-none focus:border-sky-500"
              placeholder="PIN"
            />
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold cursor-pointer"
            >
              Buka
            </button>
          </form>
        ) : (
          <>
            {/* Tab */}
            <div className="px-6 pt-4 flex gap-2">
              {(
                [
                  ["image", "Foto", ImageIcon],
                  ["audio", "Audio", Music],
                  ["footer", "Pesan Footer", Megaphone],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  onClick={() => {
                    setTab(key);
                    setConfirmId(null);
                    setError("");
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer transition-colors ${
                    tab === key
                      ? "bg-sky-600 border-sky-500 text-white"
                      : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                  {key !== "footer" && (
                    <span className="text-xs opacity-80">
                      ({items.filter((i) => i.kind === key).length})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {tab === "footer" ? (
              <FooterPanel
                runningText={runningText}
                urgentMessages={urgentMessages}
                onFooterChange={onFooterChange}
                authHeaders={authHeaders}
              />
            ) : (
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Area upload */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  uploadFiles(e.dataTransfer.files);
                }}
                onClick={() => !uploading && fileRef.current?.click()}
                className={`rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                  dragOver
                    ? "border-sky-400 bg-sky-500/10"
                    : "border-slate-700 hover:border-slate-500 bg-slate-950/60"
                }`}
              >
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept={mediaTab === "image" ? "image/*" : "audio/*"}
                  className="hidden"
                  onChange={(e) => e.target.files && uploadFiles(e.target.files)}
                />
                {uploading ? (
                  <div className="flex items-center justify-center gap-2 text-sm text-sky-300">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="truncate">Mengunggah {uploading}…</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-6 h-6 mx-auto mb-2 text-sky-400" />
                    <p className="text-sm font-semibold text-slate-200">
                      Klik atau seret {mediaTab === "image" ? "foto" : "audio"} ke
                      sini
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {mediaTab === "image"
                        ? `JPG, PNG, WEBP, GIF • maks. ${MAX_IMAGE_MB} MB per file`
                        : `MP3, WAV, OGG, M4A, AAC • maks. ${MAX_AUDIO_MB} MB per file`}
                    </p>
                  </>
                )}
              </div>

              {notice && (
                <div className="text-xs px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  {notice}
                </div>
              )}
              {error && (
                <div className="flex gap-2 text-xs px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 whitespace-pre-line">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Daftar yang diunggah */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300">
                  {mediaTab === "image" ? "Foto" : "Audio"} yang Ditambahkan (
                  {tabItems.length})
                </h4>

                {loading ? (
                  <p className="text-xs text-slate-500">Memuat…</p>
                ) : tabItems.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada {mediaTab === "image" ? "foto" : "audio"} yang
                    ditambahkan.
                  </p>
                ) : mediaTab === "image" ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {tabItems.map((it) => (
                      <div
                        key={it.id}
                        className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800"
                      >
                        <img
                          src={it.url}
                          alt={it.filename}
                          loading="lazy"
                          className="w-full h-28 object-cover"
                        />
                        <div className="p-2 space-y-1.5">
                          <p className="text-[11px] text-slate-300 truncate" title={it.filename}>
                            {it.filename}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-slate-500">
                              {formatSize(it.size)}
                            </span>
                            <DeleteControl
                              confirming={confirmId === it.id}
                              onAsk={() => setConfirmId(it.id)}
                              onCancel={() => setConfirmId(null)}
                              onConfirm={() => deleteItem(it)}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {tabItems.map((it) => (
                      <div
                        key={it.id}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3"
                      >
                        <div className="min-w-0 sm:w-56">
                          <p className="text-xs text-slate-200 truncate" title={it.filename}>
                            {it.filename}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {formatSize(it.size)}
                          </p>
                        </div>
                        <audio
                          controls
                          preload="none"
                          src={it.url}
                          className="flex-1 h-9 min-w-0"
                        />
                        <DeleteControl
                          confirming={confirmId === it.id}
                          onAsk={() => setConfirmId(it.id)}
                          onCancel={() => setConfirmId(null)}
                          onConfirm={() => deleteItem(it)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Berkas bawaan */}
              {defaults.length > 0 && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/50">
                  <button
                    onClick={() => setShowDefaults((v) => !v)}
                    className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    <span>
                      {mediaTab === "image" ? "Foto" : "Audio"} Bawaan Sistem (
                      {defaults.length - hiddenCount} tampil
                      {hiddenCount > 0 ? `, ${hiddenCount} disembunyikan` : ""})
                    </span>
                    {showDefaults ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {showDefaults && (
                    <div className="px-4 pb-4 space-y-1.5 max-h-72 overflow-y-auto">
                      {defaults.map((src) => {
                        const hidden = hiddenDefaults.includes(src);
                        return (
                          <div
                            key={src}
                            className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-slate-900"
                          >
                            {mediaTab === "image" ? (
                              <img
                                src={src}
                                alt=""
                                loading="lazy"
                                className={`w-12 h-9 object-cover rounded ${
                                  hidden ? "opacity-30 grayscale" : ""
                                }`}
                              />
                            ) : (
                              <Music className="w-5 h-5 text-slate-500 mx-3.5" />
                            )}
                            <span
                              className={`flex-1 text-[11px] truncate ${
                                hidden ? "text-slate-600 line-through" : "text-slate-300"
                              }`}
                            >
                              {baseName(src)}
                            </span>
                            <button
                              onClick={() => toggleDefault(src, !hidden)}
                              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 cursor-pointer"
                            >
                              {hidden ? (
                                <>
                                  <Eye className="w-3 h-3" /> Tampilkan
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3" /> Sembunyikan
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const DEFAULT_RUNNING_TEXT =
  "Selamat Datang di Kantor Guru dan Tenaga Kependidikan (KGTK) Provinsi Gorontalo • Jam Pelayanan: Senin - Jumat 08.00 s/d 16.00 WITA • Mengabdi dengan Hati, Melayani dengan Integritas";

function FooterPanel({
  runningText,
  urgentMessages,
  onFooterChange,
  authHeaders,
}: {
  runningText: string;
  urgentMessages: UrgentMessage[];
  onFooterChange: (runningText: string, urgentMessages: UrgentMessage[]) => void;
  authHeaders: (extra?: Record<string, string>) => Record<string, string>;
}) {
  const [editText, setEditText] = useState(runningText);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState<"urgent" | "important">("urgent");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const persist = async (rt: string, msgs: UrgentMessage[], okMsg: string) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/media/footer", {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ runningText: rt, urgentMessages: msgs }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      onFooterChange(rt, msgs);
      setNotice(okMsg);
      window.setTimeout(() => setNotice(""), 3500);
      return true;
    } catch (e: any) {
      setError(e?.message || "Gagal menyimpan pesan footer.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editText.trim()) return;
    persist(editText.trim(), urgentMessages, "Teks berjalan disimpan.");
  };

  const addUrgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const msg: UrgentMessage = {
      id: Date.now(),
      title: title.trim(),
      content: content.trim(),
      priority,
    };
    const ok = await persist(runningText, [msg, ...urgentMessages], "Pesan merah ditambahkan.");
    if (ok) {
      setTitle("");
      setContent("");
    }
  };

  const removeUrgent = (id: number) =>
    persist(
      runningText,
      urgentMessages.filter((m) => m.id !== id),
      "Pesan merah dihapus.",
    );

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5">
      {notice && (
        <div className="text-xs px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
          {notice}
        </div>
      )}
      {error && (
        <div className="flex gap-2 text-xs px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Teks berjalan utama */}
      <form
        onSubmit={saveText}
        className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
      >
        <label className="text-xs font-bold text-slate-200 block">
          Teks Berjalan Utama di Footer
        </label>
        <textarea
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          rows={3}
          maxLength={1000}
          required
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs leading-relaxed focus:outline-none focus:border-sky-500"
          placeholder="Masukkan kalimat yang akan berjalan di footer..."
        />
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setEditText(DEFAULT_RUNNING_TEXT)}
            className="text-[11px] text-sky-400 hover:underline cursor-pointer"
          >
            Gunakan Teks Standar KGTK
          </button>
          <button
            type="submit"
            disabled={busy}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Simpan & Terapkan
          </button>
        </div>
      </form>

      {/* Pesan merah */}
      <div className="p-4 rounded-xl bg-slate-950 border border-rose-900/40 space-y-3">
        <h4 className="text-xs font-bold text-rose-300">
          Pesan Merah Berjalan (Penting / Urgent)
        </h4>
        <form onSubmit={addUrgent} className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul pesan..."
              maxLength={120}
              required
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as "urgent" | "important")}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-rose-300 text-xs font-bold focus:outline-none focus:border-rose-500"
            >
              <option value="urgent">URGENT</option>
              <option value="important">PENTING</option>
            </select>
          </div>
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Isi pesan..."
            maxLength={500}
            required
            className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
          />
          <button
            type="submit"
            disabled={busy}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer ml-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Pesan
          </button>
        </form>

        <div className="space-y-2 pt-2 border-t border-slate-800">
          <span className="text-[11px] font-semibold text-slate-400 block">
            Pesan Aktif ({urgentMessages.length})
          </span>
          {urgentMessages.length === 0 && (
            <p className="text-xs text-slate-500">Belum ada pesan merah.</p>
          )}
          {urgentMessages.map((msg) => (
            <div
              key={msg.id}
              className="p-2.5 rounded-lg bg-slate-900 border border-rose-500/30 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 truncate">
                <strong className="text-rose-300 mr-1.5">
                  [{msg.priority === "urgent" ? "URGENT" : "PENTING"}] {msg.title}
                </strong>
                <span className="text-slate-400">— {msg.content}</span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => removeUrgent(msg.id)}
                className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer shrink-0"
                title="Hapus"
                aria-label="Hapus pesan"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DeleteControl({
  confirming,
  onAsk,
  onCancel,
  onConfirm,
}: {
  confirming: boolean;
  onAsk: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (confirming) {
    return (
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onConfirm}
          className="px-2 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-[11px] font-bold text-white cursor-pointer"
        >
          Hapus
        </button>
        <button
          onClick={onCancel}
          className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 cursor-pointer"
        >
          Batal
        </button>
      </div>
    );
  }
  return (
    <button
      onClick={onAsk}
      className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer shrink-0"
      title="Hapus"
      aria-label="Hapus"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
