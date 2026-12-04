/**
 * Backend Google Sheets untuk Progress Tracker SNBT (Ceklist Progress Inten KS)
 * Tempel seluruh isi file ini ke Google Apps Script yang terikat ke Google Sheet kamu,
 * lalu Deploy sebagai Web App (Execute as: Me, Who has access: Anyone).
 *
 * Sheet yang dipakai (dibuat otomatis saat pertama kali dijalankan):
 * - "Siswa"    : Nama | Kelas | Guru | Waktu
 * - "Progress" : Nama | Mapel | TO | Item | Kerja | Kaji | Skor | Guru | Waktu
 * - "Catatan"  : Nama | Mapel | TO | Catatan | Guru | Waktu
 */

const SHEETS = {
  Siswa: ["Nama", "Kelas", "Guru", "Waktu"],
  Progress: ["Nama", "Mapel", "TO", "Item", "Kerja", "Kaji", "Skor", "Guru", "Waktu"],
  Catatan: ["Nama", "Mapel", "TO", "Catatan", "Guru", "Waktu"],
};

function getSheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(SHEETS[name]);
  }
  return sh;
}
function setup() { Object.keys(SHEETS).forEach(getSheet_); }
function rows_(name) {
  const sh = getSheet_(name);
  const data = sh.getDataRange().getValues();
  return { sh, data: data.slice(1) }; // tanpa header
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const siswa = rows_("Siswa").data.filter(r => r[0]).map(r => ({ nama: r[0], kelas: r[1] }));
    const progress = rows_("Progress").data.filter(r => r[0]).map(r => ({
      nama: r[0], mapel: r[1], to: Number(r[2]), item: r[3],
      kerja: r[4] === true || r[4] === "TRUE" || r[4] === "Ya",
      kaji: r[5] === true || r[5] === "TRUE" || r[5] === "Ya",
      skor: r[6] === "" || r[6] === null ? "" : String(r[6]),
    }));
    const catatan = rows_("Catatan").data.filter(r => r[0]).map(r => ({
      nama: r[0], mapel: r[1], to: Number(r[2]), catatan: r[3],
    }));
    return json_({ ok: true, students: siswa, progress, catatan, updatedAt: new Date().toISOString() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    const now = new Date();
    if (body.action === "addStudents") {
      const { sh, data } = rows_("Siswa");
      const existing = new Set(data.map(r => String(r[0]).toLowerCase()));
      (body.students || []).forEach(s => {
        if (s.nama && !existing.has(String(s.nama).toLowerCase())) {
          sh.appendRow([s.nama, s.kelas || "", body.guru || "", now]);
          existing.add(String(s.nama).toLowerCase());
        }
      });
    } else if (body.action === "deleteStudent") {
      ["Siswa", "Progress", "Catatan"].forEach(name => {
        const { sh, data } = rows_(name);
        for (let i = data.length - 1; i >= 0; i--) {
          if (String(data[i][0]) === String(body.nama)) sh.deleteRow(i + 2);
        }
      });
    } else if (body.action === "saveCell") {
      const { sh, data } = rows_("Progress");
      const key = r => [r[0], r[1], Number(r[2]), r[3]].join("|");
      const target = [body.nama, body.mapel, Number(body.to), body.item].join("|");
      const row = [body.nama, body.mapel, Number(body.to), body.item, !!body.kerja, !!body.kaji, body.skor === "" ? "" : Number(body.skor), body.guru || "", now];
      let found = -1;
      data.forEach((r, i) => { if (key(r) === target) found = i; });
      if (found >= 0) sh.getRange(found + 2, 1, 1, row.length).setValues([row]);
      else sh.appendRow(row);
    } else if (body.action === "saveCatatan") {
      const { sh, data } = rows_("Catatan");
      const key = r => [r[0], r[1], Number(r[2])].join("|");
      const target = [body.nama, body.mapel, Number(body.to)].join("|");
      const row = [body.nama, body.mapel, Number(body.to), body.catatan || "", body.guru || "", now];
      let found = -1;
      data.forEach((r, i) => { if (key(r) === target) found = i; });
      if (found >= 0) sh.getRange(found + 2, 1, 1, row.length).setValues([row]);
      else sh.appendRow(row);
    } else {
      return json_({ ok: false, error: "action tidak dikenal" });
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
