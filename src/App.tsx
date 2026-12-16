/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { ImageDisplay, ImageItem } from "./components/ImageDisplay.tsx";
import { VideoDisplay, VideoItem } from "./components/VideoDisplay.tsx";
import { Footer, UrgentMessage } from "./components/Footer.tsx";
import { DisplayHeader } from "./components/DisplayHeader.tsx";
import {
  MediaManagerModal,
  DbMediaItem,
} from "./components/MediaManagerModal.tsx";
import { DisplaySetting } from "./types/index.ts";
import {
  ChevronLeft,
  ChevronRight,
  Settings,
  Plus,
  Trash2,
  Edit2,
  Check,
  RefreshCw,
} from "lucide-react";

// ====================================================================
// DATA TERPASANG LANGSUNG DALAM KODE PROGRAM (TANPA DATABASE MYSQL)
// ====================================================================

// 1. Daftar Gambar (public/images/)
export const DEFAULT_IMAGES: ImageItem[] = [
  {
    id: "img-1",
    src: "/images/ibumentriwapres.jpeg",
    title: "Gambar Informasi Pelayanan KGTK 1",
    duration: 12,
  },
  {
    id: "img-1",
    src: "/images/ibuola.jpeg",
    title: "Gambar Informasi Pelayanan KGTK 1",
    duration: 12,
  },
  {
    id: "img-2",
    src: "/images/ibuelviyen.jpeg",
    title: "Gambar Informasi Pelayanan KGTK 1",
    duration: 12,
  },
  {
    id: "img-3",
    src: "/images/ibusarini.jpeg",
    title: "Gambar Informasi Pelayanan KGTK 1",
    duration: 12,
  },

  {
    id: "img-3",
    src: "/images/serbukasubi.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-4",
    src: "/images/kamis21.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-5",
    src: "/images/kamis2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-6",
    src: "/images/kamis3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },

  {
    id: "img-6",
    src: "/images/tim.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-6",
    src: "/images/upacara3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-7",
    src: "/images/gambar3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-36",
    src: "/images/gambar4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-8",
    src: "/images/gambar6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-9",
    src: "/images/gambar8.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-9",
    src: "/images/ukk.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-10",
    src: "/images/sosialmedia.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-11",
    src: "/images/stem1.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-12",
    src: "/images/stem2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-13",
    src: "/images/stem3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-14",
    src: "/images/stem4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-15",
    src: "/images/stem5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-16",
    src: "/images/stem6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-17",
    src: "/images/gambar10.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-18",
    src: "/images/kesehatan.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-19",
    src: "/images/kegiatan11.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-20",
    src: "/images/kegiatan2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-21",
    src: "/images/kegiatan3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-22",
    src: "/images/kegiatan4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-23",
    src: "/images/kegiatan5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-24",
    src: "/images/kegiatan6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-25",
    src: "/images/kegiatan7.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-26",
    src: "/images/kegiatan8.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-28",
    src: "/images/kegiatan9.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-40",
    src: "/images/kegiatan10.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-41",
    src: "/images/kegiatan15.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-42",
    src: "/images/kegiatan16.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-43",
    src: "/images/kegiatan17.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-44",
    src: "/images/kegiatan18.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-45",
    src: "/images/kegiatan19.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-46",
    src: "/images/info1.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-31",
    src: "/images/info2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-32",
    src: "/images/info3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-33",
    src: "/images/info4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-34",
    src: "/images/info5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-35",
    src: "/images/info6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-36",
    src: "/images/info7.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-37",
    src: "/images/info8.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-38",
    src: "/images/info9.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-39",
    src: "/images/info10.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-40",
    src: "/images/info11.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-41",
    src: "/images/info12.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-62",
    src: "/images/habibi1.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-41",
    src: "/images/habibi2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-42",
    src: "/images/habibi3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-43",
    src: "/images/habibi4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-44",
    src: "/images/habibi5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-45",
    src: "/images/habibi6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-48",
    src: "/images/apresiasi.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-49",
    src: "/images/apresiasi2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-50",
    src: "/images/apresiasi1.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-51",
    src: "/images/apresiasi4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-52",
    src: "/images/apresiasi5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-53",
    src: "/images/apresiasi6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-54",
    src: "/images/keg1.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-55",
    src: "/images/keg2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-56",
    src: "/images/keg3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-57",
    src: "/images/keg4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-58",
    src: "/images/keg5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-59",
    src: "/images/keg6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-60",
    src: "/images/keg7.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-61",
    src: "/images/keg8.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-62",
    src: "/images/keg9.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-63",
    src: "/images/keg10.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-64",
    src: "/images/keg11.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-65",
    src: "/images/keg12.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-66",
    src: "/images/keg13.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-67",
    src: "/images/keg14.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-68",
    src: "/images/keg15.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-69",
    src: "/images/keg16.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-70",
    src: "/images/keg17.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-71",
    src: "/images/keg18.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-72",
    src: "/images/post1 (1).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-73",
    src: "/images/post1 (2).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-74",
    src: "/images/post1 (3).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-75",
    src: "/images/post1 (4).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-76",
    src: "/images/post1 (5).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-77",
    src: "/images/post1 (6).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-78",
    src: "/images/post1 (7).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-79",
    src: "/images/post1 (8).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-80",
    src: "/images/post1 (9).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-81",
    src: "/images/post1 (10).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-82",
    src: "/images/post1 (11).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/post1 (12).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-85",
    src: "/images/post1 (13).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/post1 (14).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-82",
    src: "/images/post1 (15).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-82",
    src: "/images/post1 (16).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-82",
    src: "/images/post1 (17).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-82",
    src: "/images/post1 (18).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-83",
    src: "/images/aps.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/aps2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/aps3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/aps4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/ini1.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/ini2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/ini3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/ini4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/ini5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/ini6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/pra.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/pra2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-84",
    src: "/images/pra3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-85",
    src: "/images/simobalajari.JPEG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/new1.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/new2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/new3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/bcks.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/bcks2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/bcks3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/periode2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/periode2 (2).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/periode2 (3).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/periode2 (4).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/periode2 (5).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/periode2 (6).jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/new4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/new.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/new5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/web1.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/web6.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/web7.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/web2.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/web3.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/web4.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/web5.JPG",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/satu.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/dua.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/tiga.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/empat.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/lima.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/enam.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/tujuh.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/delapan.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/sembilan.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/sepuluh.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/a.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/a1.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/aa.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/a2.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/a3.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/a4.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/a5.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/a6.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
  {
    id: "img-86",
    src: "/images/a7.jpeg",
    title: "Gambar Transformasi Pendidikan Gorontalo 3",
    duration: 12,
  },
];

// 2. Daftar Video (public/videos/)
const DEFAULT_VIDEOS: VideoItem[] = [
  // {
  //   id: "vid-1",
  //   src: "/videos/selamatdatang.mp4",
  //   title: "Video Profil Pelayanan KGTK Gorontalo 1",
  //   duration: 10,
  // },
];

// 3. Pesan Footer: Teks Berjalan & Pesan Merah Berjalan
export const DEFAULT_RUNNING_TEXT =
  "Selamat Datang di Kantor Guru dan Tenaga Kependidikan (KGTK) Provinsi Gorontalo • Bersama Mengabdi Membangun Karakter Guru Bangsa • Jam Pelayanan Kantor: Senin - Jumat Pukul 08.00 s/d 16.00 WITA • Mengabdi dengan Hati, Melayani dengan Integritas";

export const DEFAULT_URGENT_MESSAGES: UrgentMessage[] = [
  {
    id: 1,
    title: "Seminar Nasional",
    content:
      "Seminar Nasional Hari Guru KGTK Gorontalo akan diselenggarakan pada tanggal 14 November 2026 di Aula Kantor Bahasa Provinsi Gorontalo",
    priority: "important",
  },
];

// Audio bawaan (public/audio/). Audio tambahan diunggah lewat halaman /admin dan disimpan di folder uploads/.
export const DEFAULT_AUDIOS = ["/audio/audio2.mpeg"];

type PlaylistItem =
  | { type: "video"; data: VideoItem }
  | { type: "image"; data: ImageItem };

export default function App() {
  // Pemutar backsound yang tetap berjalan saat slide berganti
  const backsoundRef = useRef<HTMLAudioElement | null>(null);

  // Menyimpan posisi audio yang sedang diputar
  const audioIndexRef = useRef(0);
  const audioListRef = useRef<string[]>(DEFAULT_AUDIOS);

  // Media tambahan dari folder uploads/ (project) + berkas bawaan yang disembunyikan
  const [dbMedia, setDbMedia] = useState<DbMediaItem[]>([]);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [hiddenDefaults, setHiddenDefaults] = useState<string[]>([]);

  const loadMedia = useCallback(async () => {
    try {
      const [mediaRes, hiddenRes] = await Promise.all([
        fetch("/api/media"),
        fetch("/api/media/hidden"),
      ]);
      // Ganti state hanya bila isinya berubah (menghindari render ulang tiap polling)
      const same = (a: unknown, b: unknown) =>
        JSON.stringify(a) === JSON.stringify(b);
      if (mediaRes.ok) {
        const next = await mediaRes.json();
        setDbMedia((prev) => (same(prev, next) ? prev : next));
      }
      if (hiddenRes.ok) {
        const next = await hiddenRes.json();
        setHiddenDefaults((prev) => (same(prev, next) ? prev : next));
      }
    } catch (err) {
      console.warn("Gagal memuat media tambahan:", err);
    }
  }, []);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  // Muat pesan footer yang tersimpan (data/footer.json); bila belum ada, pakai nilai bawaan
  const loadFooter = useCallback(async () => {
    try {
      const res = await fetch("/api/media/footer");
      if (!res.ok) return;
      const data: any = await res.json();
      if (typeof data.runningText === "string" && data.runningText) {
        setRunningText(data.runningText);
      }
      if (Array.isArray(data.urgentMessages)) {
        setUrgentMessages((prev) =>
          JSON.stringify(prev) === JSON.stringify(data.urgentMessages)
            ? prev
            : data.urgentMessages,
        );
      }
    } catch (err) {
      console.warn("Gagal memuat pesan footer:", err);
    }
  }, []);

  // Muat saat dibuka, lalu segarkan otomatis tiap 60 detik agar perubahan dari
  // halaman /admin tampil di layar TV tanpa perlu refresh manual.
  useEffect(() => {
    loadFooter();
    const timer = setInterval(() => {
      loadMedia();
      loadFooter();
    }, 60_000);
    return () => clearInterval(timer);
  }, [loadMedia, loadFooter]);

  // State data utama (diinisialisasi langsung dari data konstan dalam program)
  const [videos] = useState<VideoItem[]>(DEFAULT_VIDEOS);
  const images = useMemo<ImageItem[]>(
    () => [
      ...DEFAULT_IMAGES.filter((img) => !hiddenDefaults.includes(img.src)),
      ...dbMedia
        .filter((m) => m.kind === "image")
        .map((m) => ({
          id: `db-${m.id}`,
          src: m.url,
          title: m.filename,
          duration: 12,
        })),
    ],
    [dbMedia, hiddenDefaults],
  );
  const audioList = useMemo<string[]>(
    () => [
      ...DEFAULT_AUDIOS.filter((src) => !hiddenDefaults.includes(src)),
      ...dbMedia
        .filter((m) => m.kind === "audio")
        .map((m) => m.url),
    ],
    [dbMedia, hiddenDefaults],
  );
  const [runningText, setRunningText] = useState<string>(DEFAULT_RUNNING_TEXT);
  const [urgentMessages, setUrgentMessages] = useState<UrgentMessage[]>(
    DEFAULT_URGENT_MESSAGES,
  );

  // Pengaturan display header
  const [settings] = useState<DisplaySetting>({
    office_name: "Kantor Guru dan Tenaga Kependidikan",
    office_subname: "Provinsi Gorontalo",
    office_address:
      "Jl. Achmad Nadjamuddin No. 12, Kota Gorontalo, Gorontalo 96115",
    slide_interval_seconds: 12,
    enable_audio_chime: true,
    running_text: runningText,
    theme_color: "#0284c7",
    media_view_mode: "cinematic",
    auto_play_video: true,
    video_sound_muted: false,
  });

  // Susun urutan rotasi slide: Gambar dan Video berselang-seling atau berurutan
  const playlist: PlaylistItem[] = [
    ...videos.map((vid) => ({ type: "video" as const, data: vid })),
    ...images.map((img) => ({ type: "image" as const, data: img })),
  ];

  // State navigasi slide
  const [currentIndex, setCurrentIndex] = useState(0);
  // Menyimpan mode tampilan masing-masing media berdasarkan ID.
  // Default setiap media adalah "cover" / Mode Penuh.
  const [mediaFitModes, setMediaFitModes] = useState<
    Record<string, "cover" | "contain">
  >({});
  const [isPaused, setIsPaused] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // Edit Footer Form State
  const [editRunningText, setEditRunningText] = useState(runningText);
  const [newUrgentTitle, setNewUrgentTitle] = useState("");
  const [newUrgentContent, setNewUrgentContent] = useState("");
  const [newUrgentPriority, setNewUrgentPriority] = useState<
    "urgent" | "important"
  >("urgent");

  const totalSlides = playlist.length;
  const currentSlide = playlist[currentIndex % (totalSlides || 1)];

  // Timer otomatis untuk GAMBAR saja.
  // Video berpindah berdasarkan event onEnded.
  useEffect(() => {
    if (
      isPaused ||
      isAdminModalOpen ||
      isMediaModalOpen ||
      totalSlides <= 1 ||
      currentSlide?.type === "video"
    ) {
      return;
    }

    const durationSec =
      currentSlide?.data.duration || settings.slide_interval_seconds || 12;

    const intervalMs = durationSec * 1000;
    const tickRate = 100;
    const increment = (tickRate / intervalMs) * 100;

    const timer = setInterval(() => {
      setSlideProgress((prev) => {
        if (prev >= 100) {
          setCurrentIndex((curr) => (curr + 1) % totalSlides);
          return 0;
        }

        return prev + increment;
      });
    }, tickRate);

    return () => clearInterval(timer);
  }, [
    isPaused,
    isAdminModalOpen,
    isMediaModalOpen,
    totalSlides,
    currentSlide,
    settings.slide_interval_seconds,
  ]);

  // Navigasi keyboard (Panah Kiri/Kanan, Spasi pause)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAdminModalOpen || isMediaModalOpen) return;
      if (e.key === "ArrowRight") {
        setCurrentIndex((prev) => (prev + 1) % totalSlides);
        setSlideProgress(0);
      } else if (e.key === "ArrowLeft") {
        setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
        setSlideProgress(0);
      } else if (e.key === " " && e.target === document.body) {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAdminModalOpen, isMediaModalOpen, totalSlides]);

  const handleNextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
    setSlideProgress(0);
  };

  // Kontrol hidup/mati backsound
  const handleToggleBacksound = async () => {
    const audio = backsoundRef.current;

    if (!audio || !audio.getAttribute("src")) return;

    if (audio.paused) {
      try {
        await audio.play();
        setAudioMuted(false);
      } catch (error) {
        console.error("Backsound gagal diputar:", error);
      }
    } else {
      audio.pause();
      setAudioMuted(true);
    }
  };

  const handlePrevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
    setSlideProgress(0);
  };

  // Simpan perubahan pesan footer langsung dalam state
  const handleSaveFooterSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setRunningText(editRunningText);
    setIsAdminModalOpen(false);
  };

  const handleAddUrgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrgentTitle.trim()) return;
    const newMsg: UrgentMessage = {
      id: Date.now(),
      title: newUrgentTitle.trim(),
      content: newUrgentContent.trim() || "...",
      priority: newUrgentPriority,
    };
    setUrgentMessages((prev) => [newMsg, ...prev]);
    setNewUrgentTitle("");
    setNewUrgentContent("");
  };

  const handleDeleteUrgent = (id: number) => {
    setUrgentMessages((prev) => prev.filter((m) => m.id !== id));
  };

  useEffect(() => {
    const audio = backsoundRef.current;
    if (!audio) return;

    const putarAudioBerikutnya = () => {
      const daftarAudio = audioListRef.current;
      if (daftarAudio.length === 0) return;
      audioIndexRef.current = (audioIndexRef.current + 1) % daftarAudio.length;

      audio.src = daftarAudio[audioIndexRef.current];
      audio.load();

      audio.play().catch((error) => {
        console.warn("Audio berikutnya gagal diputar:", error);
      });
    };

    audio.addEventListener("ended", putarAudioBerikutnya);

    return () => {
      audio.removeEventListener("ended", putarAudioBerikutnya);
    };
  }, []);

  // Sinkronkan pemutar backsound saat daftar audio berubah (tambah / hapus / sembunyikan)
  useEffect(() => {
    audioListRef.current = audioList;
    const audio = backsoundRef.current;
    if (!audio) return;

    if (audioList.length === 0) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      return;
    }

    const current = audio.getAttribute("src");
    if (current && audioList.includes(current)) {
      audioIndexRef.current = audioList.indexOf(current);
      return;
    }

    // Audio yang sedang dipakai sudah dihapus / belum ada -> pakai audio pertama
    const wasPlaying = !audio.paused;
    audioIndexRef.current = 0;
    audio.src = audioList[0];
    audio.load();
    if (wasPlaying) {
      audio.play().catch((error) => {
        console.warn("Audio gagal diputar:", error);
      });
    }
  }, [audioList]);

  return (
    <div className="relative w-screen h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      {/* Pemutar musik latar */}

      <audio ref={backsoundRef} loop={false} preload="auto" />
      {/* 1. HEADER (Identitas Kantor, Jam & Cuaca Gorontalo, Kontrol) */}
      <DisplayHeader
        settings={settings}
        onOpenAdmin={() => {
          setEditRunningText(runningText);
          setIsAdminModalOpen(true);
        }}
        onLogoClick={() => setIsMediaModalOpen(true)}
        audioMuted={audioMuted}
        onToggleMute={handleToggleBacksound}
        activeSlideIndex={currentIndex % (totalSlides || 1)}
        totalSlides={totalSlides}
        slideProgress={slideProgress}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
      />

      {/* 2. MAIN DISPLAY STAGE (Panggung Penayang Gambar & Video) */}
      <main className="relative flex-1 min-h-0 w-full p-0 m-0 overflow-hidden bg-black flex items-center justify-center">
        {totalSlides === 0 ? (
          <div className="text-center p-8 text-slate-400">
            <p className="text-base font-semibold">
              Tidak ada media yang terpasang.
            </p>
          </div>
        ) : currentSlide.type === "image" ? (
          <ImageDisplay
            key={currentSlide.data.id}
            item={currentSlide.data}
            fitMode={mediaFitModes[currentSlide.data.id] ?? "contain"} // Default mode setiap media adalah "cover" / "contain" Mode Penuh.
            onFitModeChange={(mode) => {
              setMediaFitModes((prev) => ({
                ...prev,
                [currentSlide.data.id]: mode,
              }));
            }}
          />
        ) : (
          <VideoDisplay
            key={currentSlide.data.id}
            item={currentSlide.data}
            isPaused={isPaused}
            onTogglePause={() => setIsPaused((p) => !p)}
            onVideoEnded={handleNextSlide}
            fitMode={mediaFitModes[currentSlide.data.id] ?? "contain"}
            onFitModeChange={(mode) => {
              setMediaFitModes((prev) => ({
                ...prev,
                [currentSlide.data.id]: mode,
              }));
            }}
          />
        )}

        {/* Tombol Panah Navigasi Layar (Transparan, Muncul saat Hover) */}
        {totalSlides > 1 && (
          <>
            <button
              onClick={handlePrevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/40 hover:bg-slate-900/80 text-white/40 hover:text-white backdrop-blur-sm border border-slate-700/30 transition-all opacity-0 hover:opacity-100 focus:opacity-100 cursor-pointer z-20"
              title="Media Sebelumnya"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              onClick={handleNextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/40 hover:bg-slate-900/80 text-white/40 hover:text-white backdrop-blur-sm border border-slate-700/30 transition-all opacity-0 hover:opacity-100 focus:opacity-100 cursor-pointer z-20"
              title="Media Berikutnya"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </main>

      {/* 3. FOOTER (Teks Berjalan & Pesan Merah di Bagian Bawah Layar) */}
      <Footer runningText={runningText} urgentMessages={urgentMessages} />

      {/* Popup admin (klik logo KGTK) - wajib login PIN */}
      {isMediaModalOpen && (
        <MediaManagerModal
          defaultImages={DEFAULT_IMAGES.map((img) => img.src)}
          defaultAudios={DEFAULT_AUDIOS}
          hiddenDefaults={hiddenDefaults}
          runningText={runningText}
          urgentMessages={urgentMessages}
          onFooterChange={(text, msgs) => {
            setRunningText(text);
            setUrgentMessages(msgs);
          }}
          onClose={() => setIsMediaModalOpen(false)}
          onChanged={loadMedia}
        />
      )}

      {/* 4. MODAL PENGATURAN PESAN FOOTER (Kelola Langsung Tanpa MySQL) */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl text-slate-100">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Pengaturan Pesan Footer Layar
                  </h3>
                  <p className="text-xs text-slate-400">
                    Data dipasang langsung dalam kode program tanpa database
                    MySQL.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsAdminModalOpen(false)}
                className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Form Teks Berjalan Utama */}
              <form
                onSubmit={handleSaveFooterSettings}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
              >
                <label className="text-xs font-bold text-slate-200 block">
                  Teks Berjalan Utama di Footer:
                </label>
                <textarea
                  value={editRunningText}
                  onChange={(e) => setEditRunningText(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs leading-relaxed focus:outline-none focus:border-sky-500"
                  placeholder="Masukkan kalimat yang akan berjalan di footer..."
                  required
                />
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setEditRunningText(
                        "Selamat Datang di Kantor Guru dan Tenaga Kependidikan (KGTK) Provinsi Gorontalo • Jam Pelayanan: Senin - Jumat 08.00 s/d 16.00 WITA • Mengabdi dengan Hati, Melayani dengan Integritas",
                      )
                    }
                    className="text-[11px] text-sky-400 hover:underline cursor-pointer"
                  >
                    Gunakan Teks Standar KGTK
                  </button>

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Terapkan ke Layar</span>
                  </button>
                </div>
              </form>

              {/* Form Tambah Pesan Merah */}
              <div className="p-4 rounded-xl bg-slate-950 border border-rose-900/40 space-y-3">
                <h4 className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                  <span>Kelola Pesan Merah Berjalan (Penting):</span>
                </h4>

                <form onSubmit={handleAddUrgent} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={newUrgentTitle}
                      onChange={(e) => setNewUrgentTitle(e.target.value)}
                      placeholder="Judul pesan merah..."
                      className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                      required
                    />
                    <select
                      value={newUrgentPriority}
                      onChange={(e) =>
                        setNewUrgentPriority(e.target.value as any)
                      }
                      className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-rose-300 text-xs font-bold focus:outline-none focus:border-rose-500"
                    >
                      <option value="urgent">[URGENT]</option>
                      <option value="PENTING">[PENTING]</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    value={newUrgentContent}
                    onChange={(e) => setNewUrgentContent(e.target.value)}
                    placeholder="Isi pesan yang berjalan..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                    required
                  />

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all cursor-pointer shadow ml-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Pesan Merah</span>
                  </button>
                </form>

                {/* List Pesan Merah */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400 block">
                    Daftar Pesan Merah Aktif ({urgentMessages.length}):
                  </span>
                  {urgentMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="p-2.5 rounded-lg bg-slate-900 border border-rose-500/30 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="truncate">
                        <strong className="text-rose-300 mr-1.5">
                          [{msg.priority.toUpperCase()}]: {msg.title}
                        </strong>
                        <span className="text-slate-400">— {msg.content}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteUrgent(msg.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Info Berkas Media Langsung */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400 space-y-1.5">
                <strong className="text-slate-200 block">
                  Struktur Berkas Media Langsung:
                </strong>
                <p>
                  • Gambar dibaca dari direktori:{" "}
                  <code className="text-sky-300 font-mono">public/images/</code>{" "}
                  (gambar1.jpg, gambar2.jpg, gambar3.jpg)
                </p>
                <p>
                  • Video dibaca dari direktori:{" "}
                  <code className="text-sky-300 font-mono">public/videos/</code>{" "}
                  (video1.mp4, video2.mp4)
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
