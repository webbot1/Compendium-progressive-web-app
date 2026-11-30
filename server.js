#!/usr/bin/env node
/*
  Singularity Sync Server (Node.js, без зависимостей)
  Запуск: node server.js
  Порт: PORT=8081 node server.js (по умолчанию 8080)
  Раздаёт Singularity.html из той же папки и хранит базу в sync_db.json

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
var HTML_FILE = path.join(__dirname, "Singularity.html");

// ---------- База ----------
function loadDb() {
  var db = { notes: [], deleted: [], savedAt: null };
  try {
    if (fs.existsSync(DB_FILE)) {
      var raw = fs.readFileSync(DB_FILE, "utf8");
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed.notes)) db.notes = parsed.notes;
      if (Array.isArray(parsed.deleted)) db.deleted = parsed.deleted;
      if (parsed.savedAt) db.savedAt = parsed.savedAt;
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

// ---------- HTTP ----------
function setCORS(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res, code, obj) {
  var body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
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

function serveHtml(res) {
  fs.readFile(HTML_FILE, function (err, data) {
    if (err) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<html><body style='font-family:sans-serif;padding:2em'>"
        + "<h2>Singularity Sync Server</h2>"
        + "<p>Сервер работает, но файл <b>Singularity.html</b> не найден рядом с server.js.</p>"
        + "<p>Положите приложение в ту же папку и перезапустите сервер.</p>"
        + "</body></html>");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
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

        saveDb();
        sendJson(res, 200, {
          ok: true,
          serverTime: Date.now(),
          counts: { added: stats.added, merged: stats.merged, skipped: stats.skipped, tombs: addedTombs },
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
      version: 3,
      serverTime: Date.now(),
      notes: db.notes.length,
      notesCount: db.notes.length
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
      notesCount: db.notes.length
    });
    return;
  }

  if (url === "/api/db" || url === "/api/pull/db") {
    serveDbFile(res);
    return;
  }

  serveHtml(res);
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
  console.log("Singularity Sync Server v3 запущен");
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
