import React, { useCallback, useEffect, useState } from "react";
import { MediaManagerModal } from "./components/MediaManagerModal.tsx";
import type { UrgentMessage } from "./components/Footer.tsx";
import {
  DEFAULT_IMAGES,
  DEFAULT_AUDIOS,
  DEFAULT_RUNNING_TEXT,
  DEFAULT_URGENT_MESSAGES,
} from "./App.tsx";

/**
 * Halaman admin (alamat: /admin) untuk mengelola foto, audio, dan pesan footer.
 * Wajib login dengan ADMIN_PIN. Layar display publik (/) tidak memiliki
 * tombol atau tautan apa pun menuju halaman ini.
 */
export default function AdminPage() {
  const [hiddenDefaults, setHiddenDefaults] = useState<string[]>([]);
  const [runningText, setRunningText] = useState(DEFAULT_RUNNING_TEXT);
  const [urgentMessages, setUrgentMessages] = useState<UrgentMessage[]>(
    DEFAULT_URGENT_MESSAGES,
  );

  useEffect(() => {
    document.title = "Admin - Digital Display KGTK";
    // Mencegah halaman admin diindeks mesin pencari
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  const loadHidden = useCallback(async () => {
    try {
      const res = await fetch("/api/media/hidden");
      if (res.ok) setHiddenDefaults(await res.json());
    } catch {
      /* abaikan */
    }
  }, []);

  useEffect(() => {
    loadHidden();
    fetch("/api/media/footer")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data: any) => {
        if (typeof data.runningText === "string" && data.runningText) {
          setRunningText(data.runningText);
        }
        if (Array.isArray(data.urgentMessages)) {
          setUrgentMessages(data.urgentMessages);
        }
      })
      .catch(() => {});
  }, [loadHidden]);

  return (
    <MediaManagerModal
      asPage
      defaultImages={DEFAULT_IMAGES.map((img) => img.src)}
      defaultAudios={DEFAULT_AUDIOS}
      hiddenDefaults={hiddenDefaults}
      runningText={runningText}
      urgentMessages={urgentMessages}
      onFooterChange={(text, msgs) => {
        setRunningText(text);
        setUrgentMessages(msgs);
      }}
      onChanged={loadHidden}
    />
  );
}
