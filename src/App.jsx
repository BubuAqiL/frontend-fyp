import React, { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";
import LoginModal from "./LoginModal";
import AdminDashboard from "./AdminDashboard";

const FLOORS = [
  { id: "5", label: "L5", name: "Tingkat 5", rank: 6 },
  { id: "4", label: "L4", name: "Tingkat 4", rank: 5 },
  { id: "3", label: "L3", name: "Tingkat 3", rank: 4 },
  { id: "2", label: "L2", name: "Tingkat 2", rank: 3 },
  { id: "1", label: "L1", name: "Tingkat 1", rank: 2 },
  { id: "Bawah", label: "G", name: "Aras Bawah", rank: 1 },
];

const CATEGORY_META = {
  Academic: { fill: "#0284c7", dot: "bg-sky-500" },
  Administration: { fill: "#d97706", dot: "bg-amber-500" },
  Facility: { fill: "#059669", dot: "bg-emerald-500" },
  Lab: { fill: "#9333ea", dot: "bg-purple-500" },
};

const STATUS_BADGE = {
  Available: {
    icon: "✅",
    style: "bg-emerald-500/10 border-emerald-500/40 text-emerald-400",
  },
  "Under Construction": {
    icon: "🚧",
    style: "bg-amber-500/10 border-amber-500/40 text-amber-400",
    fill: "#f59e0b",
    tag: "🚧 CONST.",
  },
  Maintenance: {
    icon: "🛠️",
    style: "bg-orange-500/10 border-orange-500/40 text-orange-400",
    fill: "#ea580c",
    tag: "🛠️ MAINT.",
  },
  Closed: {
    icon: "🔒",
    style: "bg-red-500/10 border-red-500/40 text-red-400",
    fill: "#dc2626",
    tag: "🔒 CLOSED",
  },
};

const MAIN_CORRIDOR_Y = 37;

const RAW_ROOMS = {
  Bawah: [
    ["g_imac", "LAB i-MAC", "Lab i-MAC", "Lab", 24, 43, 12, 17],
    ["g_umum", "MAKMAL UMUM", "Makmal Umum", "Lab", 37, 43, 34, 7.5],
    [
      "g_lab1",
      "LAB 1",
      "Makmal Komputer 1 (Lab 1)",
      "Lab",
      37,
      51.5,
      10.6,
      8.5,
    ],
    [
      "g_lab2",
      "LAB 2",
      "Makmal Komputer 2 (Lab 2)",
      "Lab",
      48.7,
      51.5,
      10.6,
      8.5,
    ],
    [
      "g_lab3",
      "LAB 3",
      "Makmal Komputer 3 (Lab 3)",
      "Lab",
      60.4,
      51.5,
      10.6,
      8.5,
    ],
    ["g_lab4", "LAB 4", "Makmal Komputer 4 (Lab 4)", "Lab", 72, 43, 11, 17],
  ],
  1: [
    ["l1_surau_m", "SURAU (M)", "Prayer Room (Male)", "Facility", 4, 4, 19, 12],
    ["l1_abl_m", "ABLUTION-M", "Ablution Area (Male)", "Facility", 4, 17, 8, 9],
    ["l1_cbe", "LAB CBE", "Lab CBE", "Lab", 24, 4, 28, 12],
    [
      "l1_lib_main",
      "LIBRARY",
      "Main Library (Upper Wing)",
      "Facility",
      53,
      4,
      43,
      14,
    ],
    [
      "l1_lib_hall",
      "LIB-HALL",
      "Library Reading Hall",
      "Facility",
      43,
      19,
      20,
      14,
    ],
    [
      "l1_mutiara",
      "BM MUTIARA",
      "Bilik Mesyuarat Mutiara",
      "Administration",
      4,
      43,
      22,
      17,
    ],
    ["l1_csr4", "CSR4", "Bilik CSR 4", "Academic", 31, 43, 9, 8],
    ["l1_csr2", "CSR2", "Bilik CSR 2", "Academic", 41, 43, 9, 8],
    ["l1_csr3", "CSR3", "Bilik CSR 3", "Academic", 31, 52, 9, 8],
    ["l1_csr1", "CSR1", "Bilik CSR 1", "Academic", 41, 52, 9, 8],
    [
      "l1_entrance",
      "ENTRANCE",
      "Main Entrance (Level 1)",
      "Facility",
      53,
      43,
      13,
      8,
    ],
    [
      "l1_abl_f",
      "ABLUTION-F",
      "Ablution Area (Female)",
      "Facility",
      88,
      41,
      8,
      8,
    ],
    [
      "l1_surau_f",
      "SURAU (F)",
      "Prayer Room (Female)",
      "Facility",
      75,
      50,
      21,
      10,
    ],
  ],
  2: [
    [
      "l2_kualiti",
      "KUALITI",
      "Unit Jaminan Kualiti",
      "Administration",
      4,
      4,
      10,
      21,
    ],
    [
      "l2_igs",
      "IGS",
      "Institute of Graduate Studies (IGS)",
      "Administration",
      15,
      4,
      12,
      10,
    ],
    ["l2_taska", "SIM. TASKA", "Bilik Simulasi Taska", "Lab", 29, 4, 14, 10],
    [
      "l2_kaunselor",
      "KAUNSELOR",
      "Unit Kaunseling",
      "Administration",
      44,
      4,
      13,
      10,
    ],
    [
      "l2_sakit",
      "BILIK SAKIT",
      "Bilik Sakit / Sick Bay",
      "Facility",
      58,
      4,
      9,
      10,
    ],
    [
      "l2_bkr1",
      "BKR",
      "Bahagian Kemasukan & Rekod (BKR)",
      "Administration",
      68,
      4,
      28,
      10,
    ],
    [
      "l2_igs_lounge",
      "IGS LOUNGE",
      "IGS Student Lounge",
      "Facility",
      15,
      15,
      12,
      10,
    ],
    [
      "l2_hep",
      "HEP",
      "Hal Ehwal Pelajar (HEP)",
      "Administration",
      28,
      15,
      14,
      10,
    ],
    [
      "l2_mpp",
      "MPP",
      "Majlis Perwakilan Pelajar (MPP)",
      "Administration",
      43,
      15,
      8,
      10,
    ],
    ["l2_std_sq", "STD SQUARE", "Student Square", "Facility", 52, 15, 8, 10],
    ["l2_lab12", "LAB 12", "Makmal Komputer 12 (Lab 12)", "Lab", 61, 15, 7, 10],
    ["l2_fail", "BILIK FAIL", "Bilik Fail", "Administration", 69, 15, 8, 10],
    [
      "l2_bkr2",
      "BKR-ADMIN",
      "Pejabat Operasi BKR",
      "Administration",
      78,
      15,
      18,
      10,
    ],
    [
      "l2_caes1",
      "CAES (N)",
      "CAES Office (North)",
      "Administration",
      15,
      41,
      11,
      9.5,
    ],
    ["l2_nilam", "DEWAN NILAM", "Dewan Nilam", "Academic", 27, 41, 21, 9.5],
    [
      "l2_lab13",
      "LAB 13",
      "Makmal Komputer 13 (Lab 13)",
      "Lab",
      49,
      41,
      7.5,
      9.5,
    ],
    [
      "l2_lab14",
      "LAB 14",
      "Makmal Komputer 14 (Lab 14)",
      "Lab",
      57.5,
      41,
      7.5,
      9.5,
    ],
    ["l2_smart", "SMART CR", "Smart Classroom", "Academic", 66, 41, 10, 9.5],
    ["l2_bahasa", "LAB BAHASA", "Lab Bahasa-LG", "Lab", 77, 41, 10, 9.5],
    ["l2_muzik", "BILIK MUZIK", "Bilik Muzik", "Facility", 88, 41, 8, 9.5],
    [
      "l2_feha",
      "FEHA",
      "Faculty of Education, Humanities & Arts (FEHA)",
      "Administration",
      4,
      51.5,
      11,
      9.5,
    ],
    [
      "l2_caes2",
      "CAES",
      "Centre for Advancement in Education & Student (CAES)",
      "Administration",
      16,
      51.5,
      32,
      9.5,
    ],
    [
      "l2_lab11",
      "LAB 11",
      "Makmal Komputer 11 (Lab 11)",
      "Lab",
      49,
      51.5,
      8,
      9.5,
    ],
    ["l2_repair", "REPAIR LAB", "Computer Repair Lab", "Lab", 58, 51.5, 6, 9.5],
    ["l2_jamuan", "B. JAMUAN", "Bilik Jamuan", "Facility", 65, 51.5, 6, 9.5],
    [
      "l2_lab10",
      "LAB 10",
      "Makmal Komputer 10 (Lab 10)",
      "Lab",
      72,
      51.5,
      8,
      9.5,
    ],
    [
      "l2_lab15",
      "LAB 15",
      "Makmal Komputer 15 (Lab 15)",
      "Lab",
      81,
      51.5,
      8,
      9.5,
    ],
    [
      "l2_studio",
      "STUDIO",
      "Multimedia & Recording Studio",
      "Lab",
      90,
      51.5,
      6,
      9.5,
    ],
  ],
  3: [
    [
      "l3_fcom",
      "FCOM",
      "Faculty of Computing & Multimedia (FCOM)",
      "Administration",
      4,
      4,
      12,
      21,
    ],
    ["l3_mock", "MOCK TEACH", "Bilik Mock Teaching", "Academic", 17, 4, 10, 11],
    ["l3_cr35", "CR3.5", "Classroom CR3.5", "Academic", 17, 16, 10, 9],
    [
      "l3_ws_n",
      "WS PENSYARAH-N",
      "Work Station Pensyarah (North Wing)",
      "Academic",
      30,
      4,
      46,
      12,
    ],
    ["l3_lt37", "LT3.7", "Lecture Theatre LT3.7", "Academic", 78, 4, 18, 10],
    [
      "l3_ws_e",
      "WS PENSYARAH-E",
      "Work Station Pensyarah (East Wing)",
      "Academic",
      76,
      15,
      13,
      10,
    ],
    [
      "l3_ws_w",
      "WS PENSYARAH-W",
      "Work Station Pensyarah (West Wing)",
      "Academic",
      14,
      41,
      24,
      10,
    ],
    [
      "l3_rehat",
      "RUANG REHAT",
      "Ruang Rehat Pensyarah",
      "Facility",
      39,
      41,
      11,
      10,
    ],
    ["l3_cr311", "CR3.11", "Classroom CR3.11", "Academic", 51, 41, 9, 10],
    ["l3_cr38", "CR3.8", "Classroom CR3.8", "Academic", 61, 41, 8, 10],
    ["l3_cr39", "CR3.9", "Classroom CR3.9", "Academic", 70, 41, 8, 10],
    ["l3_cr310", "CR3.10", "Classroom CR3.10", "Academic", 79, 41, 8, 10],
    [
      "l3_exam",
      "GERAKAN EXAM",
      "Bilik Gerakan Exam",
      "Administration",
      88,
      41,
      8,
      10,
    ],
    [
      "l3_ws_s",
      "WS PENSYARAH-S",
      "Work Station Pensyarah (South Wing)",
      "Academic",
      4,
      52,
      83,
      9,
    ],
    ["l3_stor", "STOR-L3", "Stor Tingkat 3", "Facility", 88, 52, 8, 9],
  ],
  4: [
    ["l4_cr42", "CR4.2", "Classroom CR4.2", "Academic", 4, 4, 8, 11],
    ["l4_cr43", "CR4.3", "Classroom CR4.3", "Academic", 13, 4, 7, 10],
    ["l4_cr44", "CR4.4", "Classroom CR4.4", "Academic", 21, 4, 7, 10],
    ["l4_cr45", "CR4.5", "Classroom CR4.5", "Academic", 30, 4, 6.5, 10],
    ["l4_cr46", "CR4.6", "Classroom CR4.6", "Academic", 37.2, 4, 6.5, 10],
    ["l4_cr47", "CR4.7", "Classroom CR4.7", "Academic", 44.4, 4, 6.5, 10],
    ["l4_cr48", "CR4.8", "Classroom CR4.8", "Academic", 51.6, 4, 6.5, 10],
    ["l4_cr49", "CR4.9", "Classroom CR4.9", "Academic", 58.8, 4, 6.5, 10],
    ["l4_cr410", "CR4.10", "Classroom CR4.10", "Academic", 66, 4, 6.5, 10],
    ["l4_cr411", "CR4.11", "Classroom CR4.11", "Academic", 73.2, 4, 6.5, 10],
    ["l4_cr412", "CR4.12", "Classroom CR4.12", "Academic", 80.4, 4, 6.5, 10],
    ["l4_cr413", "CR4.13", "Classroom CR4.13", "Academic", 87.6, 4, 8.4, 10],
    ["l4_cr41", "CR4.1", "Classroom CR4.1", "Academic", 4, 16, 8, 9],
    ["l4_lr41", "LR4.1", "LR4.1 Drawing Studio", "Lab", 13, 15, 14, 10],
    ["l4_lr42", "LR4.2", "Lecture Room LR4.2", "Academic", 29, 15, 9, 10],
    ["l4_lr43", "LR4.3", "Lecture Room LR4.3", "Academic", 39, 15, 9, 10],
    ["l4_lr44", "LR4.4", "Lecture Room LR4.4", "Academic", 49, 15, 9, 10],
    ["l4_lr45", "LR4.5", "Lecture Room LR4.5", "Academic", 61, 15, 8.5, 10],
    ["l4_lr46", "LR4.6", "Lecture Room LR4.6", "Academic", 70.5, 15, 8.5, 10],
    ["l4_cr428", "CR4.28", "Classroom CR4.28", "Academic", 80, 15, 9, 10],
    [
      "l4_tecn",
      "TECN",
      "Technical Office (Tecn)",
      "Administration",
      90,
      15,
      6,
      10,
    ],
    ["l4_cr427", "CR4.27", "Classroom CR4.27", "Academic", 17, 41, 9, 9.5],
    ["l4_lr412", "LR4.12", "Lecture Room LR4.12", "Academic", 27, 41, 9.5, 9.5],
    [
      "l4_lr411",
      "LR4.11",
      "Lecture Room LR4.11",
      "Academic",
      37.5,
      41,
      9.5,
      9.5,
    ],
    ["l4_lr410", "LR4.10", "Lecture Room LR4.10", "Academic", 48, 41, 9.5, 9.5],
    ["l4_lr49", "LR4.9", "Lecture Room LR4.9", "Academic", 60, 41, 8.5, 9.5],
    ["l4_lr48", "LR4.8", "Lecture Room LR4.8", "Academic", 69.5, 41, 8.5, 9.5],
    ["l4_lr47", "LR4.7", "Lecture Room LR4.7", "Academic", 79, 41, 9, 9.5],
    ["l4_cr414", "CR4.14", "Classroom CR4.14", "Academic", 89, 41, 7, 9.5],
    ["l4_cr426", "CR4.26", "Classroom CR4.26", "Academic", 4, 51.5, 8, 9.5],
    ["l4_cr425", "CR4.25", "Classroom CR4.25", "Academic", 13, 51.5, 7.5, 9.5],
    [
      "l4_cr424",
      "CR4.24",
      "Classroom CR4.24",
      "Academic",
      21.3,
      51.5,
      7.5,
      9.5,
    ],
    [
      "l4_cr423",
      "CR4.23",
      "Classroom CR4.23",
      "Academic",
      29.6,
      51.5,
      7.5,
      9.5,
    ],
    [
      "l4_cr422",
      "CR4.22",
      "Classroom CR4.22",
      "Academic",
      37.9,
      51.5,
      7.5,
      9.5,
    ],
    [
      "l4_coop",
      "COOP",
      "Koperasi UPTM (COOP)",
      "Facility",
      46.2,
      51.5,
      13,
      9.5,
    ],
    ["l4_cr419", "CR4.19", "Classroom CR4.19", "Academic", 60, 51.5, 7.2, 9.5],
    ["l4_cr418", "CR4.18", "Classroom CR4.18", "Academic", 68, 51.5, 7.2, 9.5],
    ["l4_cr417", "CR4.17", "Classroom CR4.17", "Academic", 76, 51.5, 6.2, 9.5],
    ["l4_cr416", "CR4.16", "Classroom CR4.16", "Academic", 83, 51.5, 6.2, 9.5],
    ["l4_cr415", "CR4.15", "Classroom CR4.15", "Academic", 90, 51.5, 6, 9.5],
  ],
  5: [
    [
      "l5_fbass",
      "FBASS",
      "Faculty of Business, Accountancy & Social Sciences (FBASS)",
      "Administration",
      4,
      4,
      19,
      12,
    ],
    [
      "l5_ips",
      "IPS",
      "Institute of Professional Studies (IPS)",
      "Administration",
      12,
      17,
      11,
      8,
    ],
    ["l5_tahfiz", "TAHFIZ", "Pusat Tahfiz", "Academic", 30, 4, 8, 10],
    ["l5_cr56", "CR5.6", "Classroom CR5.6", "Academic", 39, 4, 7.5, 10],
    ["l5_cr57", "CR5.7", "Classroom CR5.7", "Academic", 47.5, 4, 7.5, 10],
    ["l5_cr58", "CR5.8", "Classroom CR5.8", "Academic", 56, 4, 7.5, 10],
    ["l5_cr59", "CR5.9", "Classroom CR5.9", "Academic", 28, 15, 8.2, 10],
    ["l5_cr510", "CR5.10", "Classroom CR5.10", "Academic", 37, 15, 8.2, 10],
    ["l5_cr511", "CR5.11", "Classroom CR5.11", "Academic", 46, 15, 8.2, 10],
    ["l5_cr512", "CR5.12", "Classroom CR5.12", "Academic", 55, 15, 8.5, 10],
    ["l5_lt51", "LT5.1", "Lecture Theatre LT5.1", "Academic", 65, 4, 12, 21],
    ["l5_cisco", "LAB CISCO", "Lab Cisco Networking", "Lab", 78, 4, 9, 16],
    ["l5_cr525", "CR5.25", "Classroom CR5.25", "Academic", 88, 4, 8, 16],
    ["l5_cr524", "CR5.24", "Classroom CR5.24", "Academic", 28, 41, 8, 9.5],
    ["l5_cr523", "CR5.23", "Classroom CR5.23", "Academic", 36.8, 41, 8, 9.5],
    ["l5_cr522", "CR5.22", "Classroom CR5.22", "Academic", 45.6, 41, 8, 9.5],
    ["l5_cr521", "CR5.21", "Classroom CR5.21", "Academic", 54.4, 41, 8, 9.5],
    ["l5_cr520", "CR5.20", "Classroom CR5.20", "Academic", 63.2, 41, 8, 9.5],
    ["l5_cr519", "CR5.19", "Classroom CR5.19", "Academic", 72, 41, 8, 9.5],
    ["l5_lr52", "LR5.2", "Lecture Room LR5.2", "Academic", 11, 51.5, 15, 9.5],
    ["l5_cr513", "CR5.13", "Classroom CR5.13", "Academic", 27, 51.5, 7.5, 9.5],
    [
      "l5_cr514",
      "CR5.14",
      "Classroom CR5.14",
      "Academic",
      35.3,
      51.5,
      7.5,
      9.5,
    ],
    [
      "l5_cr515",
      "CR5.15",
      "Classroom CR5.15",
      "Academic",
      43.6,
      51.5,
      7.5,
      9.5,
    ],
    [
      "l5_cr516",
      "CR5.16",
      "Classroom CR5.16",
      "Academic",
      51.9,
      51.5,
      7.5,
      9.5,
    ],
    [
      "l5_cr517",
      "CR5.17",
      "Classroom CR5.17",
      "Academic",
      60.2,
      51.5,
      7.5,
      9.5,
    ],
    [
      "l5_cr518",
      "CR5.18",
      "Classroom CR5.18",
      "Academic",
      68.5,
      51.5,
      7.5,
      9.5,
    ],
    ["l5_lr54", "LR5.4", "Lecture Room LR5.4", "Academic", 78, 51.5, 10, 9.5],
    ["l5_lr53", "LR5.3", "Lecture Room LR5.3", "Academic", 89, 48, 7, 13],
  ],
};

const QUICK_PINS = [
  { id: "l1_entrance", icon: "🚪", label: "Main Entrance", sub: "Tingkat 1" },
  {
    id: "lift-12-Bawah",
    icon: "🛗",
    label: "Lift 1 & 2 Lobby",
    sub: "Aras Bawah (West)",
  },
  {
    id: "lift-34-Bawah",
    icon: "🛗",
    label: "Lift 3 & 4 Lobby",
    sub: "Aras Bawah (East)",
  },
  { id: "l2_std_sq", icon: "🏛️", label: "Student Square", sub: "Tingkat 2" },
];

const GUIDE_STEPS = [
  {
    title: 'Pinpoint "You Are Here"',
    desc: "Spot the nearest room sign or lift lobby beside you—or scan a campus QR sticker—to anchor your starting position (A).",
  },
  {
    title: "Search & Check Room Status",
    desc: "Type any room code (e.g., CR5.6, LAB 12) or tap a room on the map to inspect live availability.",
  },
  {
    title: "Switch Floors & 3D/2D Views",
    desc: "Use the floor dock to switch levels (G–L5), toggle 3D isometric or 2D flat view, and re-center on yourself.",
  },
  {
    title: "Turn-by-Turn Navigation",
    desc: "Pick your destination (B), choose Lift or Stairs, and follow the animated guide across floors.",
  },
];

const BASE_LAYOUTS = Object.entries(RAW_ROOMS).flatMap(([floor, list]) => {
  const rooms = list.map(([id, code, name, category, x, y, w, h]) => ({
    id,
    code,
    name,
    category,
    floor,
    x,
    y,
    w,
    h,
  }));
  const core = [
    {
      id: `toilet-l-${floor}`,
      code: "TOILET-L",
      name: `Toilet (West Wing) - L${floor}`,
      category: "Facility",
      floor,
      x: 3.5,
      y: 27,
      w: 7.5,
      h: 6,
    },
    {
      id: `lift-12-${floor}`,
      code: "LIFT 1&2",
      name: `Lift 1 & 2 (Level ${floor})`,
      category: "Facility",
      floor,
      x: 12,
      y: 27,
      w: 9,
      h: 6,
    },
    {
      id: `lift-34-${floor}`,
      code: "LIFT 3&4",
      name: `Lift 3 & 4 (Level ${floor})`,
      category: "Facility",
      floor,
      x: 79,
      y: 27,
      w: 9,
      h: 6,
    },
    {
      id: `toilet-r-${floor}`,
      code: "TOILET-R",
      name: `Toilet (East Wing) - L${floor}`,
      category: "Facility",
      floor,
      x: 89,
      y: 27,
      w: 7.5,
      h: 6,
    },
  ];
  return [...rooms, ...core];
});

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeFloor, setActiveFloor] = useState("Bawah");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [dbLocations, setDbLocations] = useState([]);

  // Responsive & UI Controls
  const [is3D, setIs3D] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 640,
  );
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [clickedRoom, setClickedRoom] = useState(null);
  const [hoveredRoom, setHoveredRoom] = useState(null);

  // Onboarding & QR Modal State
  const [showGuide, setShowGuide] = useState(true);
  const [guideStep, setGuideStep] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrBaseUrl, setQrBaseUrl] = useState(() =>
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:5173",
  );
  const [qrPinRoomId, setQrPinRoomId] = useState("");
  const [copiedQr, setCopiedQr] = useState(false);

  // Navigation State
  const [startLoc, setStartLoc] = useState(null);
  const [destLoc, setDestLoc] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [useLift, setUseLift] = useState(true);
  const [avatarPos, setAvatarPos] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");

  const animRef = useRef(null);
  const searchInputRef = useRef(null);
  const qrAppliedRef = useRef(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    axios
      .get("/api/locations")
      .then((res) => Array.isArray(res.data) && setDbLocations(res.data))
      .catch((err) => console.error("Error fetching locations:", err));
  }, [currentUser]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setShowGuide(false);
        setShowQrModal(false);
        setClickedRoom(null);
        setSearchFocused(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allRooms = useMemo(() => {
    const dbMap = new Map(dbLocations.map((l) => [`${l.code}-${l.floor}`, l]));
    return BASE_LAYOUTS.map((room) => {
      const live = dbMap.get(`${room.code}-${room.floor}`);
      const floorName =
        FLOORS.find((f) => f.id === room.floor)?.name || room.floor;
      return {
        ...room,
        status: live?.status || "Available",
        name: live?.name || room.name,
        description:
          live?.description ||
          `Official UPTM ${room.category} space on ${floorName}.`,
      };
    });
  }, [dbLocations]);

  // Auto-pin "You Are Here" when scanned from a location QR code (?start=room_id)
  useEffect(() => {
    if (!currentUser || qrAppliedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const startParam = params.get("start");
    if (startParam) {
      const matched = allRooms.find(
        (r) =>
          r.id.toLowerCase() === startParam.toLowerCase() ||
          r.code.toLowerCase() === startParam.toLowerCase(),
      );
      if (matched) {
        setStartLoc(matched);
        setActiveFloor(matched.floor);
        setShowGuide(false);
        qrAppliedRef.current = true;
      }
    }
  }, [currentUser, allRooms]);

  const getLift = (floor, refX = 50) => {
    const code = refX >= 50 ? "LIFT 3&4" : "LIFT 1&2";
    return (
      allRooms.find((r) => r.floor === floor && r.code === code) || {
        x: refX >= 50 ? 79 : 12,
        y: 27,
        w: 9,
        h: 6,
        code,
      }
    );
  };

  const routeInfo = useMemo(() => {
    if (!startLoc || !destLoc) return null;
    const f1 = FLOORS.find((f) => f.id === startLoc.floor);
    const f2 = FLOORS.find((f) => f.id === destLoc.floor);
    const diff = (f2?.rank || 1) - (f1?.rank || 1);
    const lift = getLift(startLoc.floor, startLoc.x);
    const via = useLift ? lift.code : "Fire Exit Stairs";
    const instruction =
      diff === 0
        ? "Walk along main corridor to destination"
        : `Take ${via} ${diff > 0 ? "UP" : "DOWN"} ${Math.abs(diff)} level(s) to ${f2?.name}`;
    const dist = Math.abs(diff) * 110 + 65;
    return {
      time: `${Math.ceil(dist / 70)} min`,
      dist: `${dist} m`,
      instruction,
    };
  }, [startLoc, destLoc, useLift, allRooms]);

  const generatedQrUrl = useMemo(() => {
    const cleanBase = qrBaseUrl.trim().replace(/\/+$/, "");
    return qrPinRoomId
      ? `${cleanBase}/?start=${encodeURIComponent(qrPinRoomId)}`
      : cleanBase;
  }, [qrBaseUrl, qrPinRoomId]);

  const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(generatedQrUrl)}`;

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    const hasStartParam = Boolean(
      new URLSearchParams(window.location.search).get("start"),
    );
    setGuideStep(0);
    setShowGuide(
      !hasStartParam && localStorage.getItem("uptm_tutorial_seen") !== "true",
    );
  };

  const closeGuide = () => {
    if (dontShowAgain) localStorage.setItem("uptm_tutorial_seen", "true");
    setShowGuide(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    if (animRef.current) clearInterval(animRef.current);
    setCurrentUser(null);
    setStartLoc(null);
    setDestLoc(null);
    setClickedRoom(null);
    setIsNavigating(false);
    qrAppliedRef.current = false;
  };

  if (!currentUser) return <LoginModal onLoginSuccess={handleLoginSuccess} />;
  if (currentUser.role === "admin" || currentUser.role === "super_admin") {
    return <AdminDashboard user={currentUser} onLogout={handleLogout} />;
  }

  const quickPin = (id) => {
    const target = allRooms.find((r) => r.id === id);
    if (target) {
      setStartLoc(target);
      setActiveFloor(target.floor);
      setClickedRoom(target);
      setZoom(1);
    }
    closeGuide();
  };

  const locateMe = () => {
    if (!startLoc) {
      setGuideStep(0);
      setShowGuide(true);
      return;
    }
    setActiveFloor(startLoc.floor);
    setZoom(1);
    setClickedRoom(startLoc);
  };

  const swapLocations = () => {
    if (!startLoc && !destLoc) return;
    const prevStart = startLoc;
    setStartLoc(destLoc);
    setDestLoc(prevStart);
    if (destLoc) setActiveFloor(destLoc.floor);
  };

  const resetRoute = () => {
    if (animRef.current) clearInterval(animRef.current);
    setIsNavigating(false);
    setAvatarPos(null);
    setStatusMsg("");
    setStartLoc(null);
    setDestLoc(null);
  };

  const copyQrLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedQrUrl);
      setCopiedQr(true);
      setTimeout(() => setCopiedQr(false), 2000);
    } catch {
      alert(`Copy this URL: ${generatedQrUrl}`);
    }
  };

  const q = search.toLowerCase().trim();
  const searchResults = q
    ? allRooms
        .filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.code.toLowerCase().includes(q),
        )
        .slice(0, 8)
    : [];

  const floorRooms = allRooms.filter((r) => {
    if (r.floor !== activeFloor) return false;
    const catOk = category === "All" || r.category === category;
    const searchOk =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const getWaypoints = (a, b) => {
    if (!a || !b) return [];
    const ax = a.x + a.w / 2,
      ay = a.y + a.h / 2;
    const bx = b.x + b.w / 2,
      by = b.y + b.h / 2;
    return [
      { x: ax, y: ay },
      { x: ax, y: MAIN_CORRIDOR_Y },
      { x: bx, y: MAIN_CORRIDOR_Y },
      { x: bx, y: by },
    ];
  };

  const runAnimation = (pts, floor, msg, done) => {
    let leg = 0,
      step = 0;
    const stepsPerLeg = 20;
    setStatusMsg(msg);
    animRef.current = setInterval(() => {
      step++;
      const p1 = pts[leg],
        p2 = pts[leg + 1];
      if (!p1 || !p2) {
        clearInterval(animRef.current);
        return done?.();
      }
      const t = step / stepsPerLeg;
      setAvatarPos({
        x: p1.x + (p2.x - p1.x) * t,
        y: p1.y + (p2.y - p1.y) * t,
        floor,
      });
      if (step >= stepsPerLeg) {
        step = 0;
        if (++leg >= pts.length - 1) {
          clearInterval(animRef.current);
          done?.();
        }
      }
    }, 32);
  };

  const startNavigation = () => {
    if (!startLoc || !destLoc) return;
    if (["Under Construction", "Closed"].includes(destLoc.status)) {
      alert(`Cannot navigate: ${destLoc.name} is currently ${destLoc.status}.`);
      return;
    }
    if (animRef.current) clearInterval(animRef.current);
    setIsNavigating(true);
    if (isMobile) setDockCollapsed(true);
    setActiveFloor(startLoc.floor);

    if (startLoc.floor === destLoc.floor) {
      runAnimation(
        getWaypoints(startLoc, destLoc),
        startLoc.floor,
        `Walking from ${startLoc.code} to ${destLoc.name}...`,
        () => setStatusMsg(`Arrived at ${destLoc.name}!`),
      );
    } else {
      const sLift = getLift(startLoc.floor, startLoc.x);
      const dLift = getLift(destLoc.floor, startLoc.x);
      runAnimation(
        getWaypoints(startLoc, sLift),
        startLoc.floor,
        `Heading to ${sLift.code} on Floor ${startLoc.floor}...`,
        () => {
          setStatusMsg(`Taking ${sLift.code} to Floor ${destLoc.floor}...`);
          setTimeout(() => {
            setActiveFloor(destLoc.floor);
            runAnimation(
              getWaypoints(dLift, destLoc),
              destLoc.floor,
              `Exiting ${dLift.code}, walking to ${destLoc.name}...`,
              () => setStatusMsg(`Arrived at ${destLoc.name}!`),
            );
          }, 1000);
        },
      );
    }
  };

  const stopNavigation = () => {
    if (animRef.current) clearInterval(animRef.current);
    setIsNavigating(false);
    setAvatarPos(null);
    setStatusMsg("");
  };

  const activeLift = startLoc ? getLift(activeFloor, startLoc.x) : null;
  const activeRoutePts =
    startLoc && destLoc
      ? startLoc.floor === activeFloor && destLoc.floor === activeFloor
        ? getWaypoints(startLoc, destLoc)
        : startLoc.floor === activeFloor
          ? getWaypoints(startLoc, activeLift)
          : destLoc.floor === activeFloor
            ? getWaypoints(activeLift, destLoc)
            : []
      : [];

  const mapTransform = is3D
    ? `scale(${zoom}) rotateX(${isMobile ? 44 : 52}deg) rotateZ(${isMobile ? -22 : -28}deg)`
    : `scale(${zoom})`;

  return (
    <div className="h-[100dvh] w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans select-none touch-manipulation relative flex items-center justify-center">
      {/* 1. RESPONSIVE TOP WAYFINDING, SEARCH & ACTION DOCK */}
      <aside className="fixed top-2.5 left-2.5 right-2.5 sm:right-auto sm:top-4 sm:left-4 z-30 sm:w-96 flex flex-col gap-1.5">
        <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-3 shadow-2xl space-y-2">
          {/* Header Row (Includes Mobile Quick Actions + Collapse Toggle) */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-xs sm:text-sm font-black tracking-tight text-white flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
                UPTM Campus Directory
              </h1>
              <p className="text-[10px] text-slate-400 truncate">
                {FLOORS.find((f) => f.id === activeFloor)?.name} •{" "}
                {is3D ? "3D" : "2D"}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {(startLoc || destLoc) && (
                <button
                  onClick={resetRoute}
                  className="text-[10px] text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded-lg font-bold cursor-pointer"
                >
                  Reset
                </button>
              )}
              <button
                onClick={() => {
                  setQrPinRoomId(startLoc?.id || "");
                  setShowQrModal(true);
                }}
                title="Generate QR Code"
                className="text-[10px] bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 px-2 py-1 rounded-lg font-bold cursor-pointer"
              >
                📱 QR
              </button>
              <button
                onClick={() => {
                  setGuideStep(0);
                  setShowGuide(true);
                }}
                title="How to Use"
                className="sm:hidden text-[10px] bg-amber-500/20 border border-amber-500/40 text-amber-300 px-2 py-1 rounded-lg font-bold cursor-pointer"
              >
                ❓
              </button>
              <button
                onClick={handleLogout}
                className="sm:hidden text-[10px] bg-slate-800 text-slate-200 px-2 py-1 rounded-lg font-bold cursor-pointer"
              >
                Exit
              </button>
              <button
                onClick={() => setDockCollapsed((c) => !c)}
                title={dockCollapsed ? "Expand Controls" : "Minimize Controls"}
                className="sm:hidden text-[10px] bg-slate-800 text-slate-300 px-2 py-1 rounded-lg font-bold cursor-pointer"
              >
                {dockCollapsed ? "▼" : "▲"}
              </button>
            </div>
          </div>

          {/* Collapsible Body on Mobile, Always Open on Tablet/Desktop */}
          <div
            className={`${dockCollapsed ? "hidden sm:block" : "block"} space-y-2`}
          >
            {/* Search Input */}
            <div className="relative">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search room (e.g., CR5.6, LIBRARY)..."
                value={search}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-950/90 border border-slate-800 focus:border-blue-500 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
              {searchFocused && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 max-h-52 overflow-y-auto">
                  {searchResults.map((r) => (
                    <button
                      key={r.id}
                      onMouseDown={() => {
                        setActiveFloor(r.floor);
                        setClickedRoom(r);
                        setSearch("");
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-800 flex items-center justify-between border-b border-slate-800/60 last:border-0 cursor-pointer"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-bold text-white truncate">
                          {r.code}{" "}
                          <span className="font-normal text-slate-300">
                            • {r.name}
                          </span>
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Floor {r.floor} • {r.category}
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-blue-400 shrink-0">
                        Go →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* A <-> B Origin & Destination */}
            <div className="flex items-center gap-1.5">
              <div className="flex-1 space-y-1.5 min-w-0">
                <div
                  className={`flex items-center bg-slate-950/90 rounded-xl px-2.5 py-1.5 border ${!startLoc ? "border-blue-500/60 ring-2 ring-blue-500/20" : "border-slate-800"}`}
                >
                  <span className="text-[9px] font-black uppercase bg-blue-600/25 text-blue-400 px-1.5 py-0.5 rounded mr-2 shrink-0">
                    Here (A)
                  </span>
                  <select
                    className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer truncate"
                    value={startLoc?.id || ""}
                    onChange={(e) => {
                      const found =
                        allRooms.find((r) => r.id === e.target.value) || null;
                      setStartLoc(found);
                      if (found) setActiveFloor(found.floor);
                    }}
                  >
                    <option value="" className="bg-slate-900">
                      Pin nearest location...
                    </option>
                    {allRooms.map((r) => (
                      <option
                        key={`a-${r.id}`}
                        value={r.id}
                        className="bg-slate-900"
                      >
                        [{r.code}] {r.name} (L{r.floor})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center bg-slate-950/90 rounded-xl px-2.5 py-1.5 border border-slate-800">
                  <span className="text-[9px] font-black uppercase bg-red-600/25 text-red-400 px-1.5 py-0.5 rounded mr-2 shrink-0">
                    Dest (B)
                  </span>
                  <select
                    className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer truncate"
                    value={destLoc?.id || ""}
                    onChange={(e) => {
                      const found =
                        allRooms.find((r) => r.id === e.target.value) || null;
                      setDestLoc(found);
                      if (found) {
                        setActiveFloor(found.floor);
                        setClickedRoom(found);
                      }
                    }}
                  >
                    <option value="" className="bg-slate-900">
                      Select destination...
                    </option>
                    {allRooms.map((r) => (
                      <option
                        key={`b-${r.id}`}
                        value={r.id}
                        className="bg-slate-900"
                      >
                        [{r.code}] {r.name} (L{r.floor})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={swapLocations}
                title="Swap Start & Destination"
                className="h-14 w-8 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-xs text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                ⇅
              </button>
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
              {["All", ...Object.keys(CATEGORY_META)].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    category === cat
                      ? "bg-white text-slate-950 shadow"
                      : "bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800/80"
                  }`}
                >
                  {CATEGORY_META[cat] && (
                    <span
                      className={`w-2 h-2 rounded-full ${CATEGORY_META[cat].dot}`}
                    ></span>
                  )}
                  {cat === "Administration" ? "Admin" : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step Prompt Pill */}
        {!showGuide && !showQrModal && (!startLoc || !destLoc) && (
          <div className="bg-slate-900/90 backdrop-blur-xl border border-blue-500/30 rounded-xl px-3 py-1.5 text-[11px] text-slate-300 flex items-center justify-between gap-2 shadow-xl">
            <span className="truncate">
              {!startLoc ? (
                <>
                  <strong className="text-blue-400">Step 1:</strong> Tap nearest
                  room/lift to pin{" "}
                  <strong className="text-white">You Are Here</strong>.
                </>
              ) : (
                <>
                  <strong className="text-amber-400">Step 2:</strong> At{" "}
                  <strong className="text-white">{startLoc.code}</strong>. Tap{" "}
                  <strong className="text-white">Destination (B)</strong>.
                </>
              )}
            </span>
            {!startLoc && (
              <button
                onClick={() => {
                  setGuideStep(0);
                  setShowGuide(true);
                }}
                className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 cursor-pointer"
              >
                Quick Pin
              </button>
            )}
          </div>
        )}
      </aside>

      {/* 2. TOP-RIGHT DESKTOP/TABLET USER & QR HUD */}
      <div className="hidden sm:flex fixed top-4 right-4 z-30 items-center gap-2">
        {startLoc && (
          <button
            onClick={locateMe}
            className="bg-slate-900/90 backdrop-blur-xl border border-blue-500/40 hover:border-blue-400 px-3 py-2 rounded-2xl shadow-xl flex items-center gap-2 text-xs cursor-pointer transition"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <span className="text-slate-300">
              Here: <strong className="text-white">{startLoc.code}</strong> (L
              {startLoc.floor})
            </span>
          </button>
        )}

        <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 px-3 py-1.5 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs">
          <button
            onClick={() => {
              setGuideStep(0);
              setShowGuide(true);
            }}
            className="text-amber-300 hover:text-amber-200 font-bold cursor-pointer flex items-center gap-1"
          >
            <span>❓</span> Guide
          </button>
          <span className="h-3.5 w-[1px] bg-slate-800"></span>
          <span className="font-bold text-slate-200 hidden md:inline">
            {currentUser.name}
          </span>
          <button
            onClick={handleLogout}
            className="bg-slate-800 hover:bg-red-600/80 text-slate-200 hover:text-white px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* 3. RESPONSIVE FLOOR & VIEW DOCK (Positioned Above Bottom Netlify Badge) */}
      <div
        className={`fixed left-2.5 sm:left-4 ${startLoc && destLoc ? "bottom-32" : "bottom-16"} sm:bottom-6 z-20 flex flex-row sm:flex-col items-center gap-2`}
      >
        <div className="bg-slate-900/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden flex flex-row sm:flex-col shrink-0">
          {FLOORS.map((f) => {
            const isHere = startLoc?.floor === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setActiveFloor(f.id)}
                title={isHere ? `You Are Here (${f.name})` : f.name}
                className={`relative w-8 h-9 sm:w-10 sm:h-9 text-xs font-black cursor-pointer transition border-r sm:border-r-0 sm:border-b border-slate-800/70 last:border-0 ${
                  activeFloor === f.id
                    ? "bg-red-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {f.label}
                {isHere && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop/Tablet View & Zoom Controls */}
        <div className="hidden sm:flex flex-col items-center gap-2">
          <button
            onClick={() => setIs3D(!is3D)}
            className={`w-10 h-10 rounded-2xl shadow-xl border text-[10px] font-black cursor-pointer transition flex items-center justify-center ${
              is3D
                ? "bg-amber-500 text-slate-950 border-amber-400"
                : "bg-slate-900/90 text-slate-300 border-white/10"
            }`}
          >
            {is3D ? "3D" : "2D"}
          </button>

          <button
            onClick={locateMe}
            title="Center on You Are Here"
            className="w-10 h-10 rounded-2xl shadow-xl border border-blue-500/40 bg-slate-900/90 hover:bg-blue-600/20 text-blue-400 text-xs font-black cursor-pointer transition flex items-center justify-center"
          >
            📍
          </button>

          <div className="bg-slate-900/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/10 p-1 flex flex-col items-center">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.2, 2.2))}
              className="w-8 h-7 text-slate-300 hover:text-white font-bold cursor-pointer"
            >
              ＋
            </button>
            <button
              onClick={() => setZoom(1)}
              className="w-8 h-6 text-[10px] text-slate-400 hover:text-white cursor-pointer"
            >
              1x
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.2, 0.7))}
              className="w-8 h-7 text-slate-300 hover:text-white font-bold cursor-pointer"
            >
              －
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Right-Side View & Zoom Controls (Above Bottom-Right Badge) */}
      <div
        className={`sm:hidden fixed right-2.5 ${startLoc && destLoc ? "bottom-32" : "bottom-16"} z-20 flex flex-col items-center gap-1.5`}
      >
        <button
          onClick={() => setIs3D(!is3D)}
          className={`w-9 h-9 rounded-2xl shadow-xl border text-[10px] font-black cursor-pointer transition flex items-center justify-center ${
            is3D
              ? "bg-amber-500 text-slate-950 border-amber-400"
              : "bg-slate-900/90 text-slate-300 border-white/10"
          }`}
        >
          {is3D ? "3D" : "2D"}
        </button>

        <button
          onClick={locateMe}
          title="Center on You Are Here"
          className="w-9 h-9 rounded-2xl shadow-xl border border-blue-500/40 bg-slate-900/90 text-blue-400 text-xs font-black cursor-pointer transition flex items-center justify-center"
        >
          📍
        </button>

        <div className="bg-slate-900/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/10 p-1 flex flex-col items-center">
          <button
            onClick={() => setZoom((z) => Math.min(z + 0.2, 2.2))}
            className="w-7 h-7 text-slate-300 hover:text-white font-bold cursor-pointer"
          >
            ＋
          </button>
          <button
            onClick={() => setZoom(1)}
            className="w-7 h-6 text-[10px] text-slate-400 hover:text-white cursor-pointer"
          >
            1x
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(z - 0.2, 0.7))}
            className="w-7 h-7 text-slate-300 hover:text-white font-bold cursor-pointer"
          >
            －
          </button>
        </div>
      </div>

      {/* 4. RESPONSIVE INTERACTIVE 3D/2D ISOMETRIC FLOOR PLAN */}
      <div
        className="relative max-w-5xl w-full px-2 sm:px-10 md:px-14 transition-transform duration-500 ease-out mt-16 sm:mt-0"
        style={{
          transform: mapTransform,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className={`relative w-full rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 transition-all duration-500 ${
            is3D
              ? "shadow-[20px_20px_50px_rgba(0,0,0,0.85)] sm:shadow-[30px_30px_60px_rgba(0,0,0,0.85)] border-b-4 border-r-4 sm:border-b-8 sm:border-r-8 border-slate-800 bg-slate-900/95"
              : "bg-slate-900 border border-slate-800 shadow-2xl"
          }`}
        >
          <svg viewBox="0 0 100 65" className="w-full h-auto overflow-visible">
            <rect
              x="2"
              y="2"
              width="96"
              height="61"
              rx="4"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="0.7"
            />
            <rect
              x="4"
              y="34.5"
              width="92"
              height="5"
              rx="1.5"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="0.25"
            />
            <line
              x1="4"
              y1="37"
              x2="96"
              y2="37"
              stroke="#64748b"
              strokeWidth="0.35"
              strokeDasharray="1.5 1"
            />
            <text
              x="50"
              y="37.4"
              fill="#94a3b8"
              fontSize="1.1"
              fontWeight="bold"
              textAnchor="middle"
            >
              PELAN LANTAI{" "}
              {FLOORS.find((f) => f.id === activeFloor)?.name.toUpperCase()}
            </text>

            {floorRooms.map((room) => {
              const isStart = startLoc?.id === room.id;
              const isDest =
                destLoc?.id === room.id || clickedRoom?.id === room.id;
              const isHovered = hoveredRoom?.id === room.id;
              const statusCfg =
                STATUS_BADGE[room.status] || STATUS_BADGE.Available;
              const fill =
                statusCfg.fill ||
                CATEGORY_META[room.category]?.fill ||
                "#0284c7";
              const fontSize =
                room.w < 7.5 ? "0.85" : room.w < 10 ? "1.0" : "1.15";

              return (
                <g
                  key={room.id}
                  onMouseEnter={() => setHoveredRoom(room)}
                  onMouseLeave={() => setHoveredRoom(null)}
                  onClick={() => {
                    setClickedRoom(room);
                    if (!startLoc) setStartLoc(room);
                    else if (startLoc.id !== room.id) setDestLoc(room);
                  }}
                  className="cursor-pointer"
                >
                  {is3D && (
                    <rect
                      x={room.x + 0.5}
                      y={room.y + 0.5}
                      width={room.w}
                      height={room.h}
                      rx="1.2"
                      fill="#020617"
                      opacity="0.65"
                    />
                  )}
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.w}
                    height={room.h}
                    rx="1.2"
                    fill={fill}
                    stroke={
                      isStart
                        ? "#60a5fa"
                        : isDest
                          ? "#f43f5e"
                          : isHovered
                            ? "#ffffff"
                            : "#0f172a"
                    }
                    strokeWidth={
                      isStart || isDest || isHovered ? "0.9" : "0.25"
                    }
                    opacity={isHovered ? 0.92 : 1}
                  />
                  <text
                    x={room.x + room.w / 2}
                    y={room.y + room.h / 2 + (statusCfg.tag ? -0.6 : 0.35)}
                    fill="#ffffff"
                    fontSize={fontSize}
                    fontWeight="bold"
                    textAnchor="middle"
                    className="pointer-events-none"
                  >
                    {room.code}
                  </text>
                  {statusCfg.tag && (
                    <text
                      x={room.x + room.w / 2}
                      y={room.y + room.h / 2 + 1.4}
                      fill="#ffffff"
                      fontSize="0.72"
                      fontWeight="black"
                      textAnchor="middle"
                      className="pointer-events-none"
                    >
                      {statusCfg.tag}
                    </text>
                  )}
                </g>
              );
            })}

            {activeRoutePts.length > 1 && (
              <polyline
                points={activeRoutePts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke={isNavigating ? "#ef4444" : "#38bdf8"}
                strokeWidth={isNavigating ? "1.1" : "0.75"}
                strokeDasharray="1.5 1"
                opacity={isNavigating ? 1 : 0.75}
                className={isNavigating ? "animate-pulse" : ""}
              />
            )}
          </svg>

          {/* "YOU ARE HERE" Radar Beacon */}
          {startLoc?.floor === activeFloor && (
            <div
              style={{
                top: `${((startLoc.y + startLoc.h / 2) / 65) * 100}%`,
                left: `${startLoc.x + startLoc.w / 2}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-full z-30 pointer-events-none flex flex-col items-center"
            >
              <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[8px] sm:text-[9px] font-black uppercase shadow-lg border border-blue-200 whitespace-nowrap animate-bounce">
                📍 YOU ARE HERE
              </span>
              <div className="relative flex items-center justify-center mt-1">
                <span className="absolute w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-500/50 animate-ping"></span>
                <span className="relative flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-blue-600 border-2 border-white text-white text-[8px] sm:text-[9px] font-black">
                  A
                </span>
              </div>
            </div>
          )}

          {/* Destination Pin (B) */}
          {destLoc?.floor === activeFloor && (
            <div
              style={{
                top: `${((destLoc.y + destLoc.h / 2) / 65) * 100}%`,
                left: `${destLoc.x + destLoc.w / 2}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none flex flex-col items-center"
            >
              <span className="px-1.5 py-0.5 mb-0.5 rounded-full bg-red-600 text-white text-[7px] sm:text-[8px] font-black uppercase border border-red-200">
                DEST
              </span>
              <span className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-red-600 border-2 border-white text-white text-[9px] sm:text-[10px] font-black shadow-xl animate-bounce">
                B
              </span>
            </div>
          )}

          {/* Walking Avatar */}
          {isNavigating && avatarPos?.floor === activeFloor && (
            <div
              style={{
                top: `${(avatarPos.y / 65) * 100}%`,
                left: `${avatarPos.x}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none transition-all duration-75 ease-linear"
            >
              <span className="absolute -inset-1.5 rounded-full bg-amber-400/40 animate-ping"></span>
              <div className="relative bg-slate-950 border-2 border-amber-400 p-1 rounded-full text-xs shadow-xl">
                🚶‍♂️
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Hover Tooltip */}
      {hoveredRoom && !clickedRoom && !isMobile && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 bg-slate-900/95 backdrop-blur-md border border-white/10 px-3.5 py-1.5 rounded-full text-xs shadow-xl pointer-events-none flex items-center gap-2">
          <span className="font-mono font-bold text-blue-400">
            {hoveredRoom.code}
          </span>
          <span className="text-white font-semibold">{hoveredRoom.name}</span>
          <span className="text-[10px] text-slate-400">
            • {hoveredRoom.status}
          </span>
        </div>
      )}

      {/* 5. RESPONSIVE ROOM INSPECTOR (Bottom Sheet on Mobile, Floating Drawer on Tablet/Desktop) */}
      {clickedRoom && (
        <div className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:right-4 sm:top-16 sm:bottom-auto z-40 bg-slate-900/95 backdrop-blur-xl border-t sm:border border-white/15 w-full sm:w-80 p-4 pb-6 sm:pb-4 rounded-t-3xl sm:rounded-2xl shadow-2xl text-xs space-y-3">
          <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto sm:hidden mb-1"></div>
          <div className="flex justify-between items-start border-b border-slate-800 pb-2.5">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="bg-red-600/20 text-red-400 border border-red-500/30 font-mono font-bold px-2 py-0.5 rounded text-[10px]">
                  {clickedRoom.code}
                </span>
                {startLoc?.id === clickedRoom.id && (
                  <span className="bg-blue-600 text-white font-black px-2 py-0.5 rounded text-[10px]">
                    📍 HERE
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-white mt-1">
                {clickedRoom.name}
              </h3>
              <p className="text-[11px] text-slate-400">
                Floor {clickedRoom.floor} • {clickedRoom.category}
              </p>
            </div>
            <button
              onClick={() => setClickedRoom(null)}
              className="text-slate-400 hover:text-white bg-slate-800 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex items-center justify-between font-bold ${STATUS_BADGE[clickedRoom.status]?.style}`}
          >
            <span>
              {STATUS_BADGE[clickedRoom.status]?.icon} {clickedRoom.status}
            </span>
            <span className="text-[10px] opacity-75 font-mono">Sesi 0423</span>
          </div>

          <p className="text-slate-300 leading-relaxed bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 text-[11px]">
            {clickedRoom.description}
          </p>

          <div className="flex gap-2 pt-1">
            <button
              onClick={() => {
                setStartLoc(clickedRoom);
                setClickedRoom(null);
              }}
              className="flex-1 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 py-2.5 sm:py-2 rounded-xl font-bold cursor-pointer transition text-[11px]"
            >
              📍 I Am Here
            </button>
            <button
              onClick={() => {
                setDestLoc(clickedRoom);
                setClickedRoom(null);
              }}
              className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2.5 sm:py-2 rounded-xl font-bold cursor-pointer transition text-[11px]"
            >
              Go Here (B)
            </button>
          </div>
        </div>
      )}

      {/* 6. RESPONSIVE BOTTOM WAYFINDING BAR */}
      {startLoc && destLoc && !clickedRoom && (
        <div className="fixed bottom-3 sm:bottom-5 left-2.5 right-2.5 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-30 bg-slate-900/95 backdrop-blur-xl px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl shadow-2xl border border-white/10 flex items-center justify-between gap-3 sm:gap-6 sm:max-w-xl sm:w-[90%]">
          <div className="min-w-0">
            <p className="text-xs font-black text-white truncate">
              {routeInfo?.time} ({routeInfo?.dist}){" "}
              <span className="text-slate-400 font-semibold">
                • {destLoc.code}
              </span>
            </p>
            <p className="text-[10px] sm:text-[11px] font-semibold text-red-400 mt-0.5 truncate">
              {statusMsg || routeInfo?.instruction}
            </p>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-slate-300">
              <span>Lift</span>
              <input
                type="checkbox"
                className="sr-only peer"
                checked={useLift}
                onChange={(e) => setUseLift(e.target.checked)}
              />
              <div className="w-8 h-4 bg-slate-700 rounded-full peer peer-checked:bg-red-600 relative after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4"></div>
            </label>
            <button
              onClick={isNavigating ? stopNavigation : startNavigation}
              className="bg-red-600 hover:bg-red-500 text-white font-black px-4 sm:px-5 py-2 rounded-full text-xs cursor-pointer shadow-lg transition"
            >
              {isNavigating ? "Stop" : "🚶 Go"}
            </button>
          </div>
        </div>
      )}

      {/* 7. SMART QR CODE GENERATOR MODAL */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 max-w-md w-full rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92dvh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Mobile &amp; Tablet Access
                </span>
                <h2 className="text-base font-black text-white mt-0.5">
                  Scan QR to Open Directory
                </h2>
              </div>
              <button
                onClick={() => setShowQrModal(false)}
                className="text-slate-400 hover:text-white bg-slate-800 w-7 h-7 rounded-full text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* QR Preview Card */}
            <div className="bg-white rounded-2xl p-4 flex flex-col items-center text-center shadow-inner">
              <img
                src={qrImageSrc}
                alt="UPTM Directory QR Code"
                className="w-44 h-44 sm:w-48 sm:h-48 object-contain"
              />
              <p className="text-slate-900 font-black text-xs mt-2">
                UPTM Campus 3D Interactive Map
              </p>
              <p className="text-slate-600 text-[10px] font-semibold">
                {qrPinRoomId
                  ? `Auto-Pins "You Are Here": ${allRooms.find((r) => r.id === qrPinRoomId)?.name || qrPinRoomId}`
                  : "Opens Campus Directory Home"}
              </p>
            </div>

            {/* Customize QR Base URL (For Phone Wi-Fi Testing) & Auto-Pin Checkpoint */}
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Auto-Pin "You Are Here" on Scan (Optional):
                </label>
                <select
                  value={qrPinRoomId}
                  onChange={(e) => setQrPinRoomId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">General Link (User picks location)</option>
                  {allRooms.map((r) => (
                    <option key={`qr-${r.id}`} value={r.id}>
                      [{r.code}] {r.name} (Floor {r.floor})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Web URL (Replace localhost with your PC Wi-Fi IP for phone
                  scan):
                </label>
                <input
                  type="text"
                  value={qrBaseUrl}
                  onChange={(e) => setQrBaseUrl(e.target.value)}
                  placeholder="http://192.168.x.x:5173"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={copyQrLink}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer transition"
              >
                {copiedQr ? "✓ Link Copied!" : "📋 Copy Link"}
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer transition"
              >
                🖨️ Print QR Poster
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. 4-STEP NEW USER ONBOARDING MODAL */}
      {showGuide && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 max-w-md w-full rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                  Step {guideStep + 1} of {GUIDE_STEPS.length} • New User Guide
                </span>
                <h2 className="text-base font-black text-white mt-0.5">
                  {GUIDE_STEPS[guideStep].title}
                </h2>
              </div>
              <button
                onClick={closeGuide}
                className="text-slate-400 hover:text-white bg-slate-800 w-7 h-7 rounded-full text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex gap-1.5">
              {GUIDE_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setGuideStep(idx)}
                  className={`h-1.5 flex-1 rounded-full cursor-pointer transition ${
                    idx === guideStep
                      ? "bg-blue-500"
                      : idx < guideStep
                        ? "bg-emerald-500"
                        : "bg-slate-800"
                  }`}
                />
              ))}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 border border-slate-800 p-3.5 rounded-2xl">
              {GUIDE_STEPS[guideStep].desc}
            </p>

            {guideStep === 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400 mb-2">
                  Quick-Pin Nearest Landmark:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_PINS.map((qp) => (
                    <button
                      key={qp.id}
                      onClick={() => quickPin(qp.id)}
                      className="bg-slate-800 hover:bg-blue-600/20 border border-slate-700 hover:border-blue-500/50 p-2.5 rounded-xl text-left transition cursor-pointer"
                    >
                      <p className="font-bold text-white text-[11px]">
                        {qp.icon} {qp.label}
                      </p>
                      <p className="text-[10px] text-slate-400">{qp.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <label className="flex items-center gap-2 text-[11px] text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dontShowAgain}
                  onChange={(e) => setDontShowAgain(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-800"
                />
                <span>Don't show again</span>
              </label>

              <div className="flex gap-2">
                {guideStep > 0 && (
                  <button
                    onClick={() => setGuideStep((s) => s - 1)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-xl text-xs cursor-pointer"
                  >
                    Back
                  </button>
                )}
                <button
                  onClick={() =>
                    guideStep < GUIDE_STEPS.length - 1
                      ? setGuideStep((s) => s + 1)
                      : closeGuide()
                  }
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-1.5 rounded-xl text-xs cursor-pointer"
                >
                  {guideStep < GUIDE_STEPS.length - 1
                    ? "Next →"
                    : "Explore Map ✓"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
