// Progress Tracker SNBT — TO 1–7 | Diisi oleh guru mapel
// Mapel: 1) TPS SNBT (PU, PPU, PBM, PK)
//        2) Literasi Bahasa Indonesia — Saintek (Bio, Fis, Kim), Soshum (Sej, Geo, Sos, Eko), Sastra
// Data tersimpan lokal di browser guru (localStorage). Tanpa server, tanpa akun.

const KEY = "prosus-inten-snbt-progress-v2";
const OLD_KEY = "prosus-inten-tps-progress-v1";
const TOS = [1, 2, 3, 4, 5, 6, 7];

/* === Koneksi Google Sheets (mode LIVE) ===
   Tempel URL Web App Apps Script di antara tanda kutip di bawah ini.
   Selama masih kosong, aplikasi berjalan mode lokal (data hanya di perangkat ini). */
const APPS_SCRIPT_URL = "";
const serverMode = APPS_SCRIPT_URL.length > 10;
let lastLocalEditAt = 0;

const MAPELS = {
  tps: {
    label: "TPS SNBT",
    info: "<b>TPS SNBT</b> — 4 subtes: <b>PU</b> Penalaran Umum • <b>PPU</b> Pengetahuan & Pemahaman Umum • <b>PBM</b> Pemahaman Bacaan & Menulis • <b>PK</b> Pengetahuan Kuantitatif",
    groups: [{ label: "TPS SNBT", items: [
      { code: "PU", name: "Penalaran Umum" }, { code: "PPU", name: "Pengetahuan & Pemahaman Umum" },
      { code: "PBM", name: "Pemahaman Bacaan & Menulis" }, { code: "PK", name: "Pengetahuan Kuantitatif" },
    ]}],
  },
  lbi: {
    label: "Literasi Bahasa Indonesia",
    info: "<b>Literasi Bahasa Indonesia</b> — bacaan dibagi 3 kelompok: <b>Saintek</b> (Bio, Fis, Kim) • <b>Soshum</b> (Sej, Geo, Sos, Eko) • <b>Sastra</b>",
    groups: [
      { label: "SAINTEK", items: [{ code: "BIO", name: "Biologi" }, { code: "FIS", name: "Fisika" }, { code: "KIM", name: "Kimia" }] },
      { label: "SOSHUM", items: [{ code: "SEJ", name: "Sejarah" }, { code: "GEO", name: "Geografi" }, { code: "SOS", name: "Sosiologi" }, { code: "EKO", name: "Ekonomi" }] },
      { label: "SASTRA", items: [{ code: "SASTRA", name: "Sastra" }] },
    ],
  },
};
const itemsOf = mk => MAPELS[mk].groups.flatMap(g => g.items.map(i => i.code));

const emptyTo = mk => Object.fromEntries(itemsOf(mk).map(c => [c, { kerja: false, kaji: false, skor: "" }]));
const emptyProg = () => Object.fromEntries(Object.keys(MAPELS).map(mk => [mk, Object.fromEntries(TOS.map(t => [t, emptyTo(mk)]))]));
const emptyCatatan = () => Object.fromEntries(Object.keys(MAPELS).map(mk => [mk, Object.fromEntries(TOS.map(t => [t, ""]))]));
const emptyStudent = (nama = "", kelas = "") => ({ nama, kelas, prog: emptyProg(), catatan: emptyCatatan() });
const defaultState = () => ({ guru: "", kelasAmpu: "", tanggal: "", currentMapel: "tps", currentTo: 1, students: [] });

let state = load();
function load() {
  try {
    const raw = localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY);
    if (!raw) return defaultState();
    const s = { ...defaultState(), ...JSON.parse(raw) };
    // Migrasi format lama (hanya TPS, field student.to) ke format baru
    s.students = (s.students || []).map(st => {
      const base = emptyStudent(st.nama || "", st.kelas || "");
      if (st.prog) { base.prog = { ...base.prog, ...st.prog }; }
      else if (st.to) { TOS.forEach(t => { if (st.to[t]) base.prog.tps[t] = { ...base.prog.tps[t], ...st.to[t] }; }); }
      if (st.catatan) {
        if (typeof st.catatan[1] === "string" || typeof st.catatan["1"] === "string") TOS.forEach(t => base.catatan.tps[t] = st.catatan[t] || "");
        else Object.keys(MAPELS).forEach(mk => { if (st.catatan[mk]) base.catatan[mk] = { ...base.catatan[mk], ...st.catatan[mk] }; });
      }
      return base;
    });
    return s;
  } catch { return defaultState(); }
}
function persistOnly() { localStorage.setItem(KEY, JSON.stringify(state)); }
function save() { persistOnly(); renderAll(false); }

const mk = () => state.currentMapel;
const items = () => itemsOf(mk());
function progressOf(st, mapel, to) {
  const list = itemsOf(mapel); let done = 0;
  list.forEach(c => { const cell = st.prog[mapel][to][c]; if (cell.kerja) done++; if (cell.kaji) done++; });
  return Math.round(done / (list.length * 2) * 100);
}
function statusOf(st, mapel, to) { const p = progressOf(st, mapel, to); return p === 0 ? "belum" : p === 100 ? "selesai" : "proses"; }
function avgScore(st, mapel, to) {
  const vals = itemsOf(mapel).map(c => parseFloat(st.prog[mapel][to][c].skor)).filter(v => !isNaN(v));
  return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
}

const $ = id => document.getElementById(id);
[["inpGuru", "guru"], ["inpKelasAmpu", "kelasAmpu"], ["inpTanggal", "tanggal"]].forEach(([id, key]) => {
  $(id).value = state[key] || "";
  $(id).addEventListener("input", e => { state[key] = e.target.value; persistOnly(); renderTableStatsOnly(); });
});
function renderTableStatsOnly() { /* statistik dirender ulang ringan */ renderTable(); }

function renderMapelTabs() {
  $("mapelTabs").innerHTML = "";
  Object.entries(MAPELS).forEach(([key, m]) => {
    const b = document.createElement("button");
    b.className = "to-tab" + (mk() === key ? " active" : "");
    b.textContent = key === "tps" ? "🎯 TPS SNBT" : "📖 Literasi Bahasa Indonesia";
    b.addEventListener("click", () => { state.currentMapel = key; save(); });
    $("mapelTabs").appendChild(b);
  });
  $("mapelInfo").innerHTML = MAPELS[mk()].info;
  ["mapelLabel1", "mapelLabel2", "mapelLabel3"].forEach(id => $(id).textContent = MAPELS[mk()].label);
}
function renderTabs() {
  $("toTabs").innerHTML = "";
  TOS.forEach(t => {
    const b = document.createElement("button");
    b.className = "to-tab" + (state.currentTo === t ? " active" : "");
    b.textContent = "TO " + t;
    b.addEventListener("click", () => { state.currentTo = t; save(); });
    $("toTabs").appendChild(b);
  });
  $("currentToLabel").textContent = state.currentTo;
}
function renderHead() {
  const groups = MAPELS[mk()].groups;
  const totalCols = items().length * 3;
  $("thead").innerHTML = `
    <tr>
      <th rowspan="3">No</th><th rowspan="3" class="left">NAMA SISWA</th><th rowspan="3">KELAS</th>
      ${groups.map(g => `<th colspan="${g.items.length * 3}" class="group-head">${g.label}</th>`).join("")}
      <th rowspan="3">PROGRES</th><th rowspan="3">STATUS</th><th rowspan="3" class="left">CATATAN GURU</th><th rowspan="3" class="no-print"></th>
    </tr>
    <tr>${groups.flatMap(g => g.items.map(i => `<th colspan="3">${i.code}<br><small>${i.name}</small></th>`)).join("")}</tr>
    <tr>${items().map(() => `<th class="mini">Kerja</th><th class="mini">Kaji</th><th class="mini">Skor</th>`).join("")}</tr>`;
  return totalCols + 6;
}
function renderTable() {
  const colspan = renderHead();
  const q = $("inpSearch").value.trim().toLowerCase(), f = $("selFilter").value;
  const to = state.currentTo, mapel = mk();
  const tbody = $("tbody"); tbody.innerHTML = "";
  let shown = 0;
  state.students.forEach((st, i) => {
    if (q && !(st.nama + " " + st.kelas).toLowerCase().includes(q)) return;
    if (f !== "all" && statusOf(st, mapel, to) !== f) return;
    shown++;
    const tr = document.createElement("tr");
    const ed = canEdit();
    const cells = items().map(c => {
      const cell = st.prog[mapel][to][c];
      return `<td class="${cell.kerja ? "cell-done" : ""}"><input type="checkbox" data-k="kerja" data-s="${c}" ${cell.kerja ? "checked" : ""} ${ed ? "" : "disabled"}></td>
              <td class="${cell.kaji ? "cell-done" : ""}"><input type="checkbox" data-k="kaji" data-s="${c}" ${cell.kaji ? "checked" : ""} ${ed ? "" : "disabled"}></td>
              <td><input class="score" type="number" min="0" max="1000" placeholder="—" data-s="${c}" value="${cell.skor}" ${ed ? "" : "disabled"}></td>`;
    }).join("");
    const p = progressOf(st, mapel, to), status = statusOf(st, mapel, to);
    tr.innerHTML = `<td>${shown}</td>
      <td class="left"><input class="name" value="${esc(st.nama)}" placeholder="Nama siswa" ${ed && !serverMode ? "" : "disabled"}></td>
      <td><input class="kelas" value="${esc(st.kelas)}" placeholder="Kelas" ${ed && !serverMode ? "" : "disabled"}></td>
      ${cells}
      <td class="prog">${p}%</td>
      <td><span class="badge ${status}">${status === "selesai" ? "✅ Selesai" : status === "proses" ? "⏳ Proses" : "Belum"}</span></td>
      <td class="left"><input class="note" placeholder="Catatan guru…" value="${esc(st.catatan[mapel][to] || "")}" ${ed ? "" : "disabled"}></td>
      <td class="no-print">${ed ? `<button class="del" title="Hapus siswa">✕</button>` : ""}</td>`;
    tr.querySelector(".name").addEventListener("input", e => { st.nama = e.target.value; persistOnly(); renderSummary(); renderMatrix(); });
    tr.querySelector(".kelas").addEventListener("input", e => { st.kelas = e.target.value; persistOnly(); });
    tr.querySelector(".note").addEventListener("input", e => { st.catatan[mapel][to] = e.target.value; lastLocalEditAt = Date.now(); persistOnly(); queueSaveCatatan(st, mapel, to); });
    tr.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.addEventListener("change", e => { st.prog[mapel][to][e.target.dataset.s][e.target.dataset.k] = e.target.checked; lastLocalEditAt = Date.now(); save(); queueSaveCell(st, mapel, to, e.target.dataset.s); }));
    tr.querySelectorAll(".score").forEach(inp => inp.addEventListener("input", e => { st.prog[mapel][to][e.target.dataset.s].skor = e.target.value; lastLocalEditAt = Date.now(); persistOnly(); renderSummary(); queueSaveCell(st, mapel, to, e.target.dataset.s); }));
    const delBtn = tr.querySelector(".del");
    if (delBtn) delBtn.addEventListener("click", () => { if (confirm(`Hapus ${st.nama || "siswa ini"} beserta semua progress-nya?`)) { state.students.splice(i, 1); save(); if (serverMode) apiPost({ action: "deleteStudent", nama: st.nama, guru: currentTeacher() }); } });
    tbody.appendChild(tr);
  });
  if (!state.students.length) tbody.innerHTML = `<tr><td colspan="${colspan}" class="hint">Belum ada siswa. Tambahkan nama siswa di panel di atas — daftar yang sama berlaku untuk semua mapel & TO.</td></tr>`;
  else if (!shown) tbody.innerHTML = `<tr><td colspan="${colspan}" class="hint">Tidak ada siswa yang cocok dengan pencarian / filter.</td></tr>`;

  const n = state.students.length;
  const selesai = state.students.filter(s => statusOf(s, mapel, to) === "selesai").length;
  const proses = state.students.filter(s => statusOf(s, mapel, to) === "proses").length;
  const scores = state.students.map(s => avgScore(s, mapel, to)).filter(v => v !== null);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : "—";
  $("toStats").innerHTML = `
    <div class="stat">${MAPELS[mapel].label} — TO ${to} — Siswa<br><b>${n}</b></div>
    <div class="stat">✅ Selesai semua<br><b>${selesai} / ${n}</b></div>
    <div class="stat">⏳ Sedang proses<br><b>${proses}</b></div>
    <div class="stat">Belum mulai<br><b>${n - selesai - proses}</b></div>
    <div class="stat">Rata-rata skor<br><b>${avg}</b></div>
    <div class="stat">Diisi oleh guru<br><b>${esc(state.guru) || "—"}</b></div>`;
}
function renderSummary() {
  const mapel = mk();
  $("summaryCards").innerHTML = TOS.map(t => {
    const n = state.students.length;
    const selesai = state.students.filter(s => statusOf(s, mapel, t) === "selesai").length;
    const pct = n ? Math.round(selesai / n * 100) : 0;
    return `<div class="card">TO ${t}<b>${selesai}/${n}</b>siswa selesai<div class="bar"><i style="width:${pct}%"></i></div>${pct}%</div>`;
  }).join("");
}
function renderMatrix() {
  const mapel = mk(), mb = $("matrixBody"); mb.innerHTML = "";
  state.students.forEach(st => {
    const total = Math.round(TOS.reduce((a, t) => a + progressOf(st, mapel, t), 0) / TOS.length);
    mb.innerHTML += `<tr><td class="left">${esc(st.nama) || "—"}</td>${TOS.map(t => `<td>${progressOf(st, mapel, t)}%</td>`).join("")}<td class="prog">${total}%</td></tr>`;
  });
  if (!state.students.length) mb.innerHTML = `<tr><td colspan="9" class="hint">Belum ada siswa.</td></tr>`;
}
function renderAll(tabs = true) { renderMapelTabs(); if (tabs) renderTabs(); else renderTabs(); renderTable(); renderSummary(); renderMatrix(); }

$("btnAdd").addEventListener("click", () => {
  const nama = $("inpNama").value.trim(); if (!nama) return alert("Isi nama siswa dulu.");
  const kelas = $("inpKelas").value.trim();
  state.students.push(emptyStudent(nama, kelas)); $("inpNama").value = ""; save();
  if (serverMode) apiPost({ action: "addStudents", students: [{ nama, kelas }], guru: currentTeacher() });
});
$("btnBulk").addEventListener("click", () => {
  const added = [];
  $("bulkText").value.split("\n").map(l => l.trim()).filter(Boolean).forEach(l => {
    const [nama, kelas = ""] = l.split(";").map(x => x.trim());
    if (nama && !state.students.some(s => s.nama.toLowerCase() === nama.toLowerCase())) { state.students.push(emptyStudent(nama, kelas)); added.push({ nama, kelas }); }
  });
  $("bulkText").value = ""; save();
  if (serverMode && added.length) apiPost({ action: "addStudents", students: added, guru: currentTeacher() });
});
$("inpSearch").addEventListener("input", () => renderTable());
$("selFilter").addEventListener("change", () => renderTable());

$("btnPrint").addEventListener("click", () => window.print());
$("btnExport").addEventListener("click", () => download(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }), "progress-snbt-to1-7.json"));
$("btnCsv").addEventListener("click", () => {
  const head = ["Nama", "Kelas", "Guru", "Mapel",
    ...Object.keys(MAPELS).flatMap(mp => TOS.flatMap(t => itemsOf(mp).flatMap(c => [`${MAPELS[mp].label} TO${t} ${c} Kerja`, `${MAPELS[mp].label} TO${t} ${c} Kaji`, `${MAPELS[mp].label} TO${t} ${c} Skor`]).concat([`${MAPELS[mp].label} TO${t} Progres%`, `${MAPELS[mp].label} TO${t} Catatan`])))];
  const rows = state.students.map(st => [st.nama, st.kelas, state.guru, "",
    ...Object.keys(MAPELS).flatMap(mp => TOS.flatMap(t => [...itemsOf(mp).flatMap(c => { const cell = st.prog[mp][t][c]; return [cell.kerja ? "Ya" : "Tidak", cell.kaji ? "Ya" : "Tidak", cell.skor]; }), progressOf(st, mp, t), st.catatan[mp][t] || ""]))]);
  // Kolom Mapel diisi per blok di header; baris data memakai blok TPS lalu LBI berurutan.
  const csv = [head, ...rows].map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  download(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }), "progress-snbt-to1-7.csv");
});
$("fileImport").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { try { localStorage.setItem(KEY, t); state = load(); ["inpGuru", "inpKelasAmpu", "inpTanggal"].forEach((id, i) => $(id).value = [state.guru, state.kelasAmpu, state.tanggal][i] || ""); save(); alert("Data berhasil diimpor."); } catch { alert("File tidak valid."); } });
});
$("btnReset").addEventListener("click", () => { if (confirm("Hapus semua data progress?")) { state = defaultState(); persistOnly(); location.reload(); } });
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href); }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

/* --- Menu Admin (akun per guru) ---
   Menu Export/Import/Cetak/Reset disembunyikan dari pengunjung biasa.
   - Hanya guru dalam daftar TEACHERS yang bisa membuat akun: pilih kode/nama guru, lalu buat PIN pribadi.
   - Daftar saat ini 16 guru (batas sistem maks. 18 akun — 2 slot tersisa untuk nama tambahan dari admin).
   - PIN disimpan sebagai hash SHA-256 per guru di perangkat itu; tidak ada PIN bawaan di kode.
   - Menu terbuka hanya selama sesi browser ini, terkunci lagi saat tab ditutup / tombol Kunci diklik.
   - Guru yang login tercatat otomatis sebagai Guru Pengisi.
   Catatan: situs statis tanpa login server — ini pengaman tampilan di perangkat, bukan keamanan tingkat server. */
const TEACHERS = ["YG", "BL", "OD", "ID", "ER", "SN", "DD", "FZ", "IN", "JM", "SI", "AK", "BQ", "SK", "Stefen", "Nita"];
const MAX_TEACHER_ACCOUNTS = 18;
const ACCOUNTS_KEY = "prosus-inten-snbt-teacher-accounts-v1";
const getAccounts = () => { try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {}; } catch { return {}; } };
const setAccounts = a => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(a));
async function hashPin(pin, teacher) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("inten-" + teacher + "-" + pin));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function setAdminVisible(v, teacher) {
  $("adminMenu").hidden = !v;
  $("btnAdmin").hidden = v;
  if (v) {
    if (teacher) {
      sessionStorage.setItem("adminTeacher", teacher);
      state.guru = teacher; $("inpGuru").value = teacher; persistOnly();
    }
  } else sessionStorage.removeItem("adminTeacher");
  renderTable();
}
/* Modal PIN di dalam halaman (bukan prompt() bawaan browser, yang sering tidak muncul di HP/webview) */
let pinMode = "enter"; // "create" | "enter" | "change" — create/enter ditentukan dari akun guru terpilih
function fillTeacherOptions(preselect) {
  const accounts = getAccounts();
  $("pinTeacher").innerHTML = TEACHERS.map(t =>
    `<option value="${t}" ${t === preselect ? "selected" : ""}>${t}${accounts[t] ? " — sudah terdaftar" : " — belum terdaftar"}</option>`).join("");
}
let resetArmed = false;
function refreshPinMode() {
  const teacher = $("pinTeacher").value, accounts = getAccounts();
  if (pinMode === "change") return;
  pinMode = accounts[teacher] ? "enter" : "create";
  resetArmed = false;
  $("pinConfirmWrap").hidden = pinMode === "enter";
  $("pinReset").hidden = pinMode !== "enter";
  $("pinReset").textContent = `Reset PIN guru ${teacher} (daftar ulang)`;
  $("pinTitle").textContent = pinMode === "create" ? "🔒 Daftar Akun Guru" : "🔒 Menu Admin Guru";
  $("pinDesc").textContent = pinMode === "create"
    ? `Guru ${teacher} belum punya akun di perangkat ini. Buat PIN pribadi (4–6 karakter). Terdaftar ${Object.keys(accounts).length} dari maks. ${MAX_TEACHER_ACCOUNTS} akun guru.`
    : `Masukkan PIN pribadi guru ${teacher} untuk membuka menu Export / Import / Cetak / Reset.`;
  $("pinSubmit").textContent = pinMode === "create" ? "Daftar & Buka Menu" : "Buka Menu Admin";
}
$("pinReset").addEventListener("click", () => {
  const teacher = $("pinTeacher").value, accounts = getAccounts(), msg = $("pinMsg");
  if (!resetArmed) {
    resetArmed = true;
    $("pinReset").textContent = `Yakin reset PIN ${teacher}? Tap sekali lagi untuk menghapus akunnya di perangkat ini`;
    msg.textContent = "Reset hanya menghapus akun/PIN di perangkat ini — data progress siswa tidak ikut terhapus.";
    return;
  }
  delete accounts[teacher]; setAccounts(accounts);
  if (sessionStorage.getItem("adminTeacher") === teacher) setAdminVisible(false);
  fillTeacherOptions(teacher); refreshPinMode();
  msg.textContent = `PIN guru ${teacher} sudah direset. Silakan buat PIN baru (4–6 karakter).`;
});
function openPinModal(mode) {
  const logged = sessionStorage.getItem("adminTeacher");
  fillTeacherOptions(mode === "change" && logged ? logged : undefined);
  if (mode === "change") {
    pinMode = "change";
    $("pinModal").hidden = false; $("pinMsg").textContent = "";
    ["pinOld", "pinInput", "pinConfirm"].forEach(id => $(id).value = "");
    $("pinTeacher").disabled = true;
    $("pinOldWrap").hidden = false; $("pinConfirmWrap").hidden = false; $("pinReset").hidden = true;
    $("pinTitle").textContent = "🔑 Ganti PIN";
    $("pinDesc").textContent = "Isi PIN lama, lalu PIN baru dua kali.";
    $("pinSubmit").textContent = "Ganti PIN";
  } else {
    pinMode = "enter";
    $("pinModal").hidden = false; $("pinMsg").textContent = "";
    ["pinOld", "pinInput", "pinConfirm"].forEach(id => $(id).value = "");
    $("pinTeacher").disabled = false;
    $("pinOldWrap").hidden = true;
    refreshPinMode();
  }
  setTimeout(() => $("pinInput").focus(), 50);
}
$("pinTeacher").addEventListener("change", refreshPinMode);
function closePinModal() { $("pinModal").hidden = true; }
$("pinCancel").addEventListener("click", closePinModal);
$("pinModal").addEventListener("click", e => { if (e.target === $("pinModal")) closePinModal(); });
$("pinSubmit").addEventListener("click", async () => {
  const pin = $("pinInput").value, msg = $("pinMsg"), teacher = $("pinTeacher").value, accounts = getAccounts();
  try {
    if (pinMode === "create") {
      if (!TEACHERS.includes(teacher)) { msg.textContent = "Kode guru tidak ada di daftar."; return; }
      if (Object.keys(accounts).length >= MAX_TEACHER_ACCOUNTS) { msg.textContent = "Kuota akun guru sudah penuh (maks. 18)."; return; }
      if (pin.length < 4 || pin.length > 6) { msg.textContent = "PIN harus 4–6 karakter."; return; }
      if (pin !== $("pinConfirm").value) { msg.textContent = "PIN dan ulangan PIN tidak sama."; return; }
      accounts[teacher] = await hashPin(pin, teacher); setAccounts(accounts);
      closePinModal(); setAdminVisible(true, teacher);
    } else if (pinMode === "change") {
      if (await hashPin($("pinOld").value, teacher) !== accounts[teacher]) { msg.textContent = "PIN lama salah."; return; }
      if (pin.length < 4 || pin.length > 6) { msg.textContent = "PIN baru harus 4–6 karakter."; return; }
      if (pin !== $("pinConfirm").value) { msg.textContent = "PIN baru dan ulangannya tidak sama."; return; }
      accounts[teacher] = await hashPin(pin, teacher); setAccounts(accounts);
      closePinModal();
    } else {
      if (await hashPin(pin, teacher) === accounts[teacher]) { closePinModal(); setAdminVisible(true, teacher); }
      else msg.textContent = "PIN salah, coba lagi.";
    }
  } catch { msg.textContent = "Gagal memproses PIN di browser ini."; }
});
["pinOld", "pinInput", "pinConfirm"].forEach(id => $(id).addEventListener("keydown", e => { if (e.key === "Enter") $("pinSubmit").click(); }));
$("btnAdmin").addEventListener("click", () => openPinModal("enter"));
$("btnLock").addEventListener("click", () => setAdminVisible(false));
$("btnChangePin").addEventListener("click", () => openPinModal("change"));
{ const t = sessionStorage.getItem("adminTeacher"); if (t && getAccounts()[t]) setAdminVisible(true, t); }

/* --- Hak edit & sinkronisasi Google Sheets --- */
function currentTeacher() { return sessionStorage.getItem("adminTeacher") || state.guru || ""; }
function canEdit() {
  if (!serverMode) return true; // mode lokal: seperti versi sebelumnya
  const t = sessionStorage.getItem("adminTeacher");
  return !!(t && getAccounts()[t]);
}
function applyEditGating() {
  const ed = canEdit();
  $("addPanel").hidden = serverMode && !ed;
  $("viewBanner").hidden = !serverMode || ed;
  $("btnRefresh").hidden = !serverMode;
  $("syncStatus").textContent = serverMode
    ? (ed ? `☁ Live (Sheets) — login sebagai guru ${currentTeacher()}` : "☁ Live (Sheets) — mode lihat saja")
    : "Mode lokal (belum terhubung Sheets)";
}
function setSync(text) { $("syncStatus").textContent = text; }
async function apiPost(payload) {
  if (!serverMode) return;
  setSync("⏳ Menyimpan ke Sheets…");
  try {
    const res = await fetch(APPS_SCRIPT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "server error");
    setSync(`☁ Tersimpan ke Sheets — ${new Date().toLocaleTimeString("id-ID")}`);
  } catch (e) { setSync("⚠ Gagal menyimpan ke Sheets — cek koneksi, lalu Refresh"); }
}
const debounceTimers = {};
function debounce(key, fn, ms = 900) { clearTimeout(debounceTimers[key]); debounceTimers[key] = setTimeout(fn, ms); }
function queueSaveCell(st, mapel, to, item) {
  if (!serverMode) return;
  const cell = st.prog[mapel][to][item];
  debounce(`cell|${st.nama}|${mapel}|${to}|${item}`, () => apiPost({ action: "saveCell", nama: st.nama, mapel, to, item, kerja: cell.kerja, kaji: cell.kaji, skor: cell.skor, guru: currentTeacher() }));
}
function queueSaveCatatan(st, mapel, to) {
  if (!serverMode) return;
  debounce(`note|${st.nama}|${mapel}|${to}`, () => apiPost({ action: "saveCatatan", nama: st.nama, mapel, to, catatan: st.catatan[mapel][to], guru: currentTeacher() }));
}
async function loadFromServer(manual) {
  if (!serverMode) return;
  if (Date.now() - lastLocalEditAt < 5000) return; // jangan timpa edit yang baru saja dibuat
  try {
    if (manual) setSync("⏳ Mengambil data terbaru…");
    const res = await fetch(APPS_SCRIPT_URL + "?action=getAll");
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "server error");
    const students = (data.students || []).map(s => emptyStudent(s.nama, s.kelas || ""));
    const byName = Object.fromEntries(students.map(s => [s.nama, s]));
    (data.progress || []).forEach(r => { const st = byName[r.nama]; if (st && st.prog[r.mapel] && st.prog[r.mapel][r.to] && r.item in st.prog[r.mapel][r.to]) st.prog[r.mapel][r.to][r.item] = { kerja: !!r.kerja, kaji: !!r.kaji, skor: r.skor ?? "" }; });
    (data.catatan || []).forEach(r => { const st = byName[r.nama]; if (st && st.catatan[r.mapel]) st.catatan[r.mapel][r.to] = r.catatan || ""; });
    state.students = students;
    persistOnly(); renderAll();
    setSync(`☁ Live (Sheets) — diperbarui ${new Date().toLocaleTimeString("id-ID")}${canEdit() ? " — guru " + currentTeacher() : " — mode lihat saja"}`);
  } catch (e) { if (manual) setSync("⚠ Gagal mengambil data — cek koneksi / URL Apps Script"); }
}
$("btnRefresh").addEventListener("click", () => { lastLocalEditAt = 0; loadFromServer(true); });

const _setAdminVisible = setAdminVisible;
setAdminVisible = function (v, teacher) { _setAdminVisible(v, teacher); applyEditGating(); renderAll(); };

renderAll();
applyEditGating();
if (serverMode) { loadFromServer(false); setInterval(() => loadFromServer(false), 30000); }
