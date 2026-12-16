import express, { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

/**
 * API pengelolaan media (foto & audio) yang disimpan di DALAM folder project:
 *
 *   uploads/images/   <- foto yang ditambahkan lewat popup
 *   uploads/audio/    <- audio yang ditambahkan lewat popup
 *   data/hidden-defaults.json <- daftar berkas bawaan (public/) yang disembunyikan
 *   data/footer.json          <- teks berjalan & pesan merah footer
 *
 *  GET    /api/media/config        -> info apakah ADMIN_PIN sudah dikonfigurasi
 *  GET    /api/media               -> daftar media tambahan
 *  GET    /api/media/files/:kind/:name -> isi file (mendukung Range untuk audio)
 *  POST   /api/media?kind=         -> upload 1 file (body = isi file mentah)
 *  DELETE /api/media?kind=&name=   -> hapus file
 *  GET    /api/media/footer        -> teks berjalan & pesan merah footer
 *  PUT    /api/media/footer        -> simpan teks berjalan & pesan merah footer
 *  GET    /api/media/hidden        -> berkas bawaan yang disembunyikan
 *  POST   /api/media/hidden        -> sembunyikan berkas bawaan   {src}
 *  DELETE /api/media/hidden        -> tampilkan lagi berkas bawaan {src}
 *
 * PIN admin (WAJIB untuk mengubah apa pun): isi ADMIN_PIN di .env. Semua
 * perubahan wajib mengirim header x-admin-pin yang cocok. Bila ADMIN_PIN
 * kosong, semua perubahan ditolak. Membaca (GET) tetap terbuka karena layar
 * display membutuhkannya.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const UPLOAD_DIRS = {
  image: path.join(ROOT, "uploads", "images"),
  audio: path.join(ROOT, "uploads", "audio"),
} as const;
const DATA_DIR = path.join(ROOT, "data");
const HIDDEN_FILE = path.join(DATA_DIR, "hidden-defaults.json");
const FOOTER_FILE = path.join(DATA_DIR, "footer.json");

for (const dir of [...Object.values(UPLOAD_DIRS), DATA_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_AUDIO_BYTES = 40 * 1024 * 1024; // 40 MB

const IMAGE_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};
const AUDIO_EXT: Record<string, string> = {
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "audio/aac": ".aac",
  "audio/webm": ".webm",
};
const ALLOWED_FILE_EXT = /\.(jpe?g|png|webp|gif|mp3|wav|ogg|m4a|aac|webm)$/i;

type Kind = "image" | "audio";
const isKind = (k: unknown): k is Kind => k === "image" || k === "audio";

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// Ambil ADMIN_PIN dari environment (spasi / tanda kutip di ujung diabaikan)
export function getAdminPin() {
  return (process.env.ADMIN_PIN || "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .trim();
}

// Pembatasan percobaan PIN salah: 5 kali gagal -> terkunci 5 menit (per alamat IP)
const MAX_FAILS = 5;
const LOCK_MS = 5 * 60 * 1000;
const fails = new Map<string, { count: number; lockedUntil: number }>();

function requirePin(req: Request, res: Response, next: NextFunction) {
  const pin = getAdminPin();
  if (!pin) {
    return res.status(403).json({
      error: "ADMIN_PIN belum diisi di file .env. Isi dulu lalu jalankan ulang server.",
    });
  }

  const ip = req.ip || "unknown";
  const rec = fails.get(ip);
  if (rec && rec.lockedUntil > Date.now()) {
    const mins = Math.ceil((rec.lockedUntil - Date.now()) / 60000);
    return res.status(429).json({
      error: `Terlalu banyak percobaan salah. Coba lagi dalam ${mins} menit.`,
    });
  }

  const sent = String(req.header("x-admin-pin") || "");
  if (!sent || !safeEqual(sent, pin)) {
    const count = (rec && rec.lockedUntil <= Date.now() ? rec.count : rec?.count || 0) + 1;
    fails.set(ip, {
      count: count >= MAX_FAILS ? 0 : count,
      lockedUntil: count >= MAX_FAILS ? Date.now() + LOCK_MS : 0,
    });
    return res.status(401).json({ error: "PIN salah." });
  }

  fails.delete(ip);
  next();
}

function readHidden(): string[] {
  try {
    const data = JSON.parse(fs.readFileSync(HIDDEN_FILE, "utf8"));
    return Array.isArray(data) ? data.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeHidden(list: string[]) {
  const tmp = HIDDEN_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2));
  fs.renameSync(tmp, HIDDEN_FILE);
}

// Nama file di disk: <waktu>-<acak>-<nama asli yang dibersihkan>
function makeStoredName(original: string, ext: string) {
  const base = path
    .basename(original, path.extname(original))
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60) || "file";
  return `${Date.now()}-${crypto.randomBytes(3).toString("hex")}-${base}${ext}`;
}

function displayName(stored: string) {
  return stored.replace(/^\d+-[0-9a-f]{6}-/, "");
}

function isSafeName(name: string) {
  return (
    name === path.basename(name) &&
    !name.startsWith(".") &&
    ALLOWED_FILE_EXT.test(name)
  );
}

export const mediaRouter = express.Router();

mediaRouter.get("/config", (_req, res) => {
  res.json({ pinConfigured: Boolean(getAdminPin()) });
});

mediaRouter.get("/check-pin", requirePin, (_req, res) => {
  res.json({ ok: true });
});

mediaRouter.get("/", (_req, res) => {
  const out: unknown[] = [];
  for (const kind of ["image", "audio"] as Kind[]) {
    const dir = UPLOAD_DIRS[kind];
    for (const name of fs.readdirSync(dir)) {
      if (!isSafeName(name)) continue;
      const st = fs.statSync(path.join(dir, name));
      if (!st.isFile()) continue;
      out.push({
        id: `${kind}/${name}`,
        kind,
        name,
        filename: displayName(name),
        url: `/api/media/files/${kind}/${encodeURIComponent(name)}`,
        size: st.size,
        created_at: st.mtime.toISOString(),
      });
    }
  }
  (out as { created_at: string }[]).sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  );
  res.json(out);
});

mediaRouter.get("/footer", (_req, res) => {
  try {
    res.json(JSON.parse(fs.readFileSync(FOOTER_FILE, "utf8")));
  } catch {
    res.json({}); // belum pernah disimpan -> pakai nilai bawaan di App
  }
});

mediaRouter.put("/footer", requirePin, express.json(), (req, res) => {
  const { runningText, urgentMessages } = req.body || {};
  if (typeof runningText !== "string" || !runningText.trim() || runningText.length > 1000) {
    return res.status(400).json({ error: "Teks berjalan wajib diisi (maks. 1000 karakter)." });
  }
  if (!Array.isArray(urgentMessages) || urgentMessages.length > 50) {
    return res.status(400).json({ error: "Daftar pesan merah tidak valid (maks. 50)." });
  }
  const clean = [];
  for (const m of urgentMessages) {
    if (
      !m ||
      typeof m.id !== "number" ||
      typeof m.title !== "string" ||
      typeof m.content !== "string" ||
      (m.priority !== "urgent" && m.priority !== "important")
    ) {
      return res.status(400).json({ error: "Format pesan merah tidak valid." });
    }
    clean.push({
      id: m.id,
      title: m.title.slice(0, 120),
      content: m.content.slice(0, 500),
      priority: m.priority,
    });
  }
  try {
    const tmp = FOOTER_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify({ runningText: runningText.trim(), urgentMessages: clean }, null, 2));
    fs.renameSync(tmp, FOOTER_FILE);
    res.json({ ok: true });
  } catch (err) {
    console.error("[media] gagal menyimpan footer", err);
    res.status(500).json({ error: "Gagal menyimpan pesan footer." });
  }
});

mediaRouter.get("/hidden", (_req, res) => {
  res.json(readHidden());
});

mediaRouter.post("/hidden", requirePin, express.json(), (req, res) => {
  const src = String(req.body?.src || "");
  if (!/^\/(images|audio)\/[^\\]+$/.test(src) || src.includes("..")) {
    return res.status(400).json({ error: "Berkas bawaan tidak valid." });
  }
  const list = readHidden();
  if (!list.includes(src)) list.push(src);
  writeHidden(list);
  res.json({ ok: true });
});

mediaRouter.delete("/hidden", requirePin, express.json(), (req, res) => {
  const src = String(req.body?.src || "");
  writeHidden(readHidden().filter((s) => s !== src));
  res.json({ ok: true });
});

// Sajikan file (sendFile otomatis mendukung Range/seek untuk audio)
mediaRouter.get("/files/:kind/:name", (req, res) => {
  const { kind, name } = req.params;
  if (!isKind(kind) || !isSafeName(name)) return res.status(400).end();
  const filePath = path.join(UPLOAD_DIRS[kind], name);
  if (!fs.existsSync(filePath)) return res.status(404).send("File tidak ditemukan");
  res.sendFile(filePath, { maxAge: "1h" });
});

mediaRouter.post(
  "/",
  requirePin,
  express.raw({ type: () => true, limit: MAX_AUDIO_BYTES + 1024 }),
  (req, res) => {
    const kind = req.query.kind;
    if (!isKind(kind)) {
      return res.status(400).json({ error: "Jenis media harus image atau audio." });
    }

    let original = "tanpa-nama";
    try {
      original = decodeURIComponent(String(req.header("x-filename") || original));
    } catch {
      /* pakai nama bawaan */
    }

    const mime = String(req.header("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    const ext = (kind === "image" ? IMAGE_EXT : AUDIO_EXT)[mime];
    if (!ext) {
      return res.status(415).json({
        error:
          kind === "image"
            ? "Format foto harus JPG, PNG, WEBP, atau GIF."
            : "Format audio harus MP3, WAV, OGG, M4A, atau AAC.",
      });
    }

    const body = req.body as Buffer;
    if (!Buffer.isBuffer(body) || body.length === 0) {
      return res.status(400).json({ error: "File kosong." });
    }
    const limit = kind === "image" ? MAX_IMAGE_BYTES : MAX_AUDIO_BYTES;
    if (body.length > limit) {
      return res.status(413).json({
        error: `Ukuran file maksimal ${Math.round(limit / 1024 / 1024)} MB.`,
      });
    }

    try {
      const name = makeStoredName(original, ext);
      fs.writeFileSync(path.join(UPLOAD_DIRS[kind], name), body);
      res.status(201).json({ id: `${kind}/${name}`, kind, filename: displayName(name) });
    } catch (err) {
      console.error("[media] gagal menyimpan file", err);
      res.status(500).json({ error: "Gagal menyimpan file ke folder uploads." });
    }
  },
);

mediaRouter.delete("/", requirePin, (req, res) => {
  const kind = req.query.kind;
  const name = String(req.query.name || "");
  if (!isKind(kind) || !isSafeName(name)) {
    return res.status(400).json({ error: "Permintaan tidak valid." });
  }
  const filePath = path.join(UPLOAD_DIRS[kind], name);
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.json({ ok: true });
  } catch (err) {
    console.error("[media] gagal menghapus file", err);
    res.status(500).json({ error: "Gagal menghapus file." });
  }
});
