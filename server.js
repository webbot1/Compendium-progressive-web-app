#!/usr/bin/env node
/*
  Compendium Sync Server (Node.js, без зависимостей)
  Запуск: node server.js
  Порт: PORT=8081 node server.js (по умолчанию 8080)
  Раздаёт HTML со свежайшим маркером сборки из той же папки (и favicon-192/512.png, sw.js), база в sync_db.json

  v4: добавлены шаблоны заметок:
   - POST /api/push принимает {notes, deleted, templates, tplDeleted}
   - GET /api/pull отдаёт {notes, tombstones, templates, tplTombstones}

  v5: добавлены напоминания:
   - POST /api/push принимает {reminders, remDeleted}
   - GET /api/pull отдаёт {reminders, remTombs}
   - слияние по id, побеждает более новый (поле upd)

  v3: контракт выровнен с клиентом приложения:
   - GET /api/ping и /api/sync -> {ok, server, notes, notesCount}
   - GET /api/pull -> {ok, notes: [...], tombstones: {id: время}, notesCount}
   - POST /api/push -> {ok, total, totalNotes, counts, ...}
*/
"use strict";

var http = require("http");
var fs = require("fs");
var path = require("path");
var os = require("os");

var PORT = parseInt(process.env.PORT || "8080", 10) || 8080;
var DB_FILE = path.join(__dirname, "sync_db.json");

// Выбор HTML-файла: среди кандидатов берём тот, что содержит самый свежий
// маркер сборки (plannerNN), при равенстве — самый новый по времени изменения.
// Так сервер всегда отдаёт актуальную версию, даже если файл называется по-старому.
var HTML_FILE = (function () {
  var candidates = ["Compendium.html", "Florilegium.html", "Singularity.html"];
  var found = [];
  for (var i = 0; i < candidates.length; i++) {
    var p = path.join(__dirname, candidates[i]);
    try {
      if (!fs.existsSync(p)) continue;
      var head = fs.readFileSync(p).slice(0, 4096).toString("utf8");
      var mm = head.match(/planner(\d+)/);
      found.push({ p: p, score: mm ? parseInt(mm[1], 10) : 0, mtime: fs.statSync(p).mtimeMs });
    } catch (e) {}
  }
  if (found.length) {
    found.sort(function (a, b) { return (b.score - a.score) || (b.mtime - a.mtime); });
    return found[0].p;
  }
  return path.join(__dirname, "Singularity.html");
})();

// Статические файлы рядом с server.js (service worker и иконка)
var STATIC_FILES = {
  "/sw.js": { file: "sw.js", type: "application/javascript; charset=utf-8" },
  "/favicon-192.png": { file: "favicon-192.png", type: "image/png" },
  "/favicon-512.png": { file: "favicon-512.png", type: "image/png" },
  "/apple-touch-icon.png": { file: "favicon-192.png", type: "image/png" }
};

// ---------- База ----------
function loadDb() {
  var db = { notes: [], deleted: [], templates: [], tplDeleted: [], reminders: [], remDeleted: [], savedAt: null };
  try {
    if (fs.existsSync(DB_FILE)) {
      var raw = fs.readFileSync(DB_FILE, "utf8");
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed.notes)) db.notes = parsed.notes;
      if (Array.isArray(parsed.deleted)) db.deleted = parsed.deleted;
      if (parsed.savedAt) db.savedAt = parsed.savedAt;
      if (Array.isArray(parsed.templates)) db.templates = parsed.templates;
      if (Array.isArray(parsed.tplDeleted)) db.tplDeleted = parsed.tplDeleted;
      if (Array.isArray(parsed.reminders)) db.reminders = parsed.reminders;
      if (Array.isArray(parsed.remDeleted)) db.remDeleted = parsed.remDeleted;
    }
  } catch (e) {
    console.error("[db] Не удалось прочитать " + DB_FILE + ": " + e.message);
  }
  return db;
}

var db = loadDb();

function saveDb() {
  db.savedAt = new Date().toISOString();
  try {
    var tmp = DB_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmp, DB_FILE);
  } catch (e) {
    console.error("[db] Ошибка записи: " + e.message);
  }
}

function timeOf(n) {
  return (n && (n.updated || n.updatedAt || n.created || 0)) || 0;
}

function deletedAtOf(id) {
  for (var i = 0; i < db.deleted.length; i++) {
    if (db.deleted[i].id === id) return db.deleted[i].at;
  }
  return null;
}

// Слияние: новая правка побеждает, могилки не воскрешаются
function mergeNotes(incoming, changedIds) {
  var merged = 0, added = 0, skipped = 0;
  for (var i = 0; i < incoming.length; i++) {
    var n = incoming[i];
    if (!n || !n.id) { skipped++; continue; }
    var tomb = deletedAtOf(n.id);
    if (tomb && timeOf(n) <= tomb) { skipped++; continue; }
    var idx = -1;
    for (var j = 0; j < db.notes.length; j++) {
      if (db.notes[j].id === n.id) { idx = j; break; }
    }
    if (idx === -1) {
      db.notes.push(n);
      changedIds[n.id] = "add";
      added++;
    } else {
      var old = db.notes[idx];
      if (timeOf(n) > timeOf(old)) {
        db.notes[idx] = n;
        changedIds[n.id] = "upd";
        merged++;
      } else {
        skipped++;
      }
    }
  }
  return { added: added, merged: merged, skipped: skipped };
}

// ---------- Шаблоны ----------
function tplDeletedAt(id, name, kind) {
  for (var i = 0; i < db.tplDeleted.length; i++) {
    var d = db.tplDeleted[i];
    if (d.id === id || (d.name === name && d.kind === kind)) return d.at;
  }
  return null;
}

function tplTombsMap() {
  var m = {};
  for (var i = 0; i < db.tplDeleted.length; i++) m[db.tplDeleted[i].id] = db.tplDeleted[i].at;
  return m;
}

// Слияние шаблонов: по id, при совпадении имени+типа побеждает более новый (created)
function mergeTemplates(incoming) {
  var added = 0, updated = 0, skipped = 0;
  if (!Array.isArray(incoming)) return { added: added, updated: updated, skipped: skipped };
  for (var i = 0; i < incoming.length; i++) {
    var t = incoming[i];
    if (!t || !t.id || !t.name || !t.kind) { skipped++; continue; }
    var tomb = tplDeletedAt(t.id, t.name, t.kind);
    if (tomb && Number(t.created || 0) <= tomb) { skipped++; continue; }
    var idx = -1;
    for (var j = 0; j < db.templates.length; j++) {
      if (db.templates[j].id === t.id) { idx = j; break; }
    }
    if (idx === -1) {
      var byName = -1;
      for (var k = 0; k < db.templates.length; k++) {
        if (db.templates[k].name === t.name && db.templates[k].kind === t.kind) { byName = k; break; }
      }
      if (byName !== -1) {
        if (Number(t.created || 0) > Number(db.templates[byName].created || 0)) { db.templates[byName] = t; updated++; }
        else skipped++;
      } else {
        db.templates.push(t);
        added++;
      }
    } else {
      if (Number(t.created || 0) > Number(db.templates[idx].created || 0)) { db.templates[idx] = t; updated++; }
      else skipped++;
    }
  }
  return { added: added, updated: updated, skipped: skipped };
}

// ---------- Напоминания ----------
function remTombsMap() {
  var m = {};
  for (var i = 0; i < db.remDeleted.length; i++) m[db.remDeleted[i].id] = db.remDeleted[i].at;
  return m;
}

// Слияние напоминаний: по id, побеждает более новый (поле upd)
function mergeReminders(incoming) {
  var added = 0, updated = 0, skipped = 0;
  if (!Array.isArray(incoming)) return { added: added, updated: updated, skipped: skipped };
  for (var i = 0; i < incoming.length; i++) {
    var r = incoming[i];
    if (!r || !r.id) { skipped++; continue; }
    var tomb = null;
    for (var t = 0; t < db.remDeleted.length; t++) if (db.remDeleted[t].id === r.id) { tomb = db.remDeleted[t]; break; }
    if (tomb && Number(r.upd || 0) <= tomb.at) { skipped++; continue; }
    var idx = -1;
    for (var j = 0; j < db.reminders.length; j++) if (db.reminders[j].id === r.id) { idx = j; break; }
    if (idx === -1) { db.reminders.push(r); added++; }
    else if (Number(r.upd || 0) > Number(db.reminders[idx].upd || 0)) { db.reminders[idx] = r; updated++; }
    else skipped++;
  }
  return { added: added, updated: updated, skipped: skipped };
}

// ---------- HTTP ----------
function setCORS(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res, code, obj) {
  var body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(body);
}

function readBody(req, cb) {
  var chunks = [];
  var size = 0;
  req.on("data", function (c) {
    size += c.length;
    if (size > 50 * 1024 * 1024) { req.destroy(); return; }
    chunks.push(c);
  });
  req.on("end", function () {
    cb(Buffer.concat(chunks).toString("utf8"));
  });
  req.on("error", function () { cb(""); });
}

function serveHtml(req, res) {
  fs.stat(HTML_FILE, function (statErr, st) {
    var etag = statErr ? null : ('"' + st.size + '-' + st.mtimeMs.toString(36) + '"');
    if (etag && req.headers["if-none-match"] === etag) {
      res.writeHead(304, { "Cache-Control": "no-cache", "ETag": etag });
      res.end();
      return;
    }
    fs.readFile(HTML_FILE, function (err, data) {
      if (err) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
        res.end("<html><body style='font-family:sans-serif;padding:2em'>"
          + "<h2>Compendium Sync Server</h2>"
          + "<p>Сервер работает, но файл <b>Compendium.html</b> не найден рядом с server.js.</p>"
          + "<p>Положите приложение в ту же папку и перезапустите сервер.</p>"
          + "</body></html>");
        return;
      }
      var headers = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" };
      if (etag) { headers["ETag"] = etag; headers["Last-Modified"] = st.mtime.toUTCString(); }
      res.writeHead(200, headers);
      res.end(data);
    });
  });
}

// Отдаёт файл базы синхронизации (резервная копия)
function serveDbFile(res) {
  fs.readFile(DB_FILE, function (err, data) {
    if (err) {
      sendJson(res, 200, { ok: true, notes: [], tombstones: {}, templates: [], tplTombstones: [], reminders: [], remTombs: {}, remDeleted: [], notesCount: 0 });
      return;
    }
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sync_db.json"',
      "Cache-Control": "no-store"
    });
    res.end(data);
  });
}

function tombstonesMap() {
  var tombs = {};
  for (var i = 0; i < db.deleted.length; i++) tombs[db.deleted[i].id] = db.deleted[i].at;
  return tombs;
}

var server = http.createServer(function (req, res) {
  var url = (req.url || "/").split("?")[0];

  if (req.method === "OPTIONS") {
    setCORS(res);
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "POST") {
    setCORS(res);
    readBody(req, function (raw) {
      var payload = null;
      try { payload = JSON.parse(raw || "{}"); } catch (e) { payload = null; }
      if (!payload) { sendJson(res, 400, { ok: false, error: "bad json" }); return; }

      // Клиент может прислать {notes:[...]} или просто массив
      var incoming = Array.isArray(payload) ? payload : payload.notes;
      if (!Array.isArray(incoming)) incoming = [];

      var action = url.replace(/^\/api\//, "");

      if (action === "push" || action === "sync" || action === "merge") {
        var deletedIds = [];
        if (Array.isArray(payload.deletedIds)) deletedIds = payload.deletedIds;
        else if (Array.isArray(payload.deleted)) deletedIds = payload.deleted;

        var changedIds = {};
        var stats = mergeNotes(incoming, changedIds);

        // Могилки от клиента
        var addedTombs = 0;
        for (var i = 0; i < deletedIds.length; i++) {
          var did = (typeof deletedIds[i] === "object") ? deletedIds[i].id : deletedIds[i];
          if (!did) continue;
          var tomb = deletedAtOf(did);
          if (tomb) continue;
          db.deleted.push({ id: did, at: Date.now() });
          addedTombs++;
          // убрать живую копию, если была
          for (var j = db.notes.length - 1; j >= 0; j--) {
            if (db.notes[j].id === did) db.notes.splice(j, 1);
          }
          changedIds[did] = "del";
        }

        // Шаблоны от клиента
        var tplStats = mergeTemplates(payload.templates);
        var addedTplTombs = 0;
        if (Array.isArray(payload.tplDeleted)) {
          for (var ti = 0; ti < payload.tplDeleted.length; ti++) {
            var td = payload.tplDeleted[ti];
            if (!td || !td.id) continue;
            var at = Number(td.at || Date.now());
            var exT = null;
            for (var tj = 0; tj < db.tplDeleted.length; tj++) if (db.tplDeleted[tj].id === td.id) { exT = db.tplDeleted[tj]; break; }
            if (!exT) { db.tplDeleted.push({ id: td.id, name: td.name || "", kind: td.kind || "", at: at }); addedTplTombs++; }
            else if (at > exT.at) { exT.at = at; addedTplTombs++; }
            for (var tk = db.templates.length - 1; tk >= 0; tk--) {
              if (db.templates[tk].id === td.id) db.templates.splice(tk, 1);
            }
          }
        }

        // Напоминания от клиента
        var remStats = mergeReminders(payload.reminders);
        var addedRemTombs = 0;
        if (Array.isArray(payload.remDeleted)) {
          for (var ri = 0; ri < payload.remDeleted.length; ri++) {
            var rd = payload.remDeleted[ri];
            if (!rd || !rd.id) continue;
            var rat = Number(rd.at || Date.now());
            var exR = null;
            for (var rj = 0; rj < db.remDeleted.length; rj++) if (db.remDeleted[rj].id === rd.id) { exR = db.remDeleted[rj]; break; }
            if (!exR) { db.remDeleted.push({ id: rd.id, at: rat }); addedRemTombs++; }
            else if (rat > exR.at) { exR.at = rat; addedRemTombs++; }
            for (var rk = db.reminders.length - 1; rk >= 0; rk--) if (db.reminders[rk].id === rd.id) db.reminders.splice(rk, 1);
          }
        }

        saveDb();
        sendJson(res, 200, {
          ok: true,
          serverTime: Date.now(),
          counts: { added: stats.added, merged: stats.merged, skipped: stats.skipped, tombs: addedTombs },
          templatesCount: db.templates.length,
          tpl: { added: tplStats.added, updated: tplStats.updated, skipped: tplStats.skipped, tombs: addedTplTombs },
          rem: remStats,
          remindersCount: db.reminders.length,
          totalNotes: db.notes.length,
          total: db.notes.length,
          changedIds: changedIds
        });
        return;
      }

      sendJson(res, 404, { ok: false, error: "unknown action" });
    });
    return;
  }

  // GET
  setCORS(res);

  // Пинг: клиент-тестировщик связи читает поле notes
  if (url === "/api/ping" || url === "/ping" || url === "/api/sync") {
    sendJson(res, 200, {
      ok: true,
      server: "singularity-sync",
      version: 4,
      serverTime: Date.now(),
      notes: db.notes.length,
      notesCount: db.notes.length,
      remindersCount: db.reminders.length
    });
    return;
  }

  // Пулл: клиент ждёт массив заметок и могилки-карту
  if (url === "/api/pull") {
    sendJson(res, 200, {
      ok: true,
      serverTime: Date.now(),
      notes: db.notes,
      tombstones: tombstonesMap(),
      templates: db.templates,
      tplTombstones: tplTombsMap(),
      reminders: db.reminders,
      remTombs: remTombsMap(),
      notesCount: db.notes.length
    });
    return;
  }

  if (url === "/api/db" || url === "/api/pull/db") {
    serveDbFile(res);
    return;
  }

  var staticDef = STATIC_FILES[url];
  if (staticDef) {
    fs.readFile(path.join(__dirname, staticDef.file), function (err, data) {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("not found: " + staticDef.file);
        return;
      }
      res.writeHead(200, { "Content-Type": staticDef.type, "Cache-Control": "no-cache" });
      res.end(data);
    });
    return;
  }

  serveHtml(req, res);
});

server.listen(PORT, "0.0.0.0", function () {
  var nets = [];
  try {
    var ifs = os.networkInterfaces();
    for (var name in ifs) {
      for (var i = 0; i < ifs[name].length; i++) {
        var f = ifs[name][i];
        if (f.family === "IPv4" && !f.internal) nets.push("http://" + f.address + ":" + PORT);
      }
    }
  } catch (e) {}
  console.log("Compendium Sync Server v5 запущен");
  console.log("  Локально:  http://localhost:" + PORT);
  nets.forEach(function (u) { console.log("  В сети:    " + u); });
  console.log("  База:      " + DB_FILE);
});

process.on("SIGINT", function () {
  console.log("\nСохраняю базу и выхожу...");
  saveDb();
  process.exit(0);
});
process.on("SIGTERM", function () {
  saveDb();
  process.exit(0);
});
