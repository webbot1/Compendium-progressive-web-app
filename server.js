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

  v6: AI-эндпоинты /api/ai/* (Ollama: эмбеддинги, RAG-чат со стримом)

  v7 (aifix29):
   - Access-Control-Allow-Private-Network: true (Private Network Access, Chrome 130-141)
   - лимит тела POST поднят до 512 МБ
   - push принимает clearTombs: true — снимает все могилки (заметки/шаблоны/напоминания)
   - GET /api/stats — сколько заметок и могилок на сервере
   - каждый push пишется в консоль сервера

  v8 (aifix32):
   - mergeNotes отклоняет входящую заметку, чьё название уже занято другой живой заметкой:
     она не сохраняется, а возвращается клиенту в поле duplicates ответа push
   - могилки из push применяются ДО слияния — «заменить» освобождает название с первого раза
   - /api/stats и стартовый лог показывают число групп дубликатов в базе

  v10 (aifix36) — дельта-синхронизация:
   - POST /api/pull-delta: клиент присылает карту известных ему версий заметок
     {known: {id: updated}}; сервер отдаёт только те заметки, которых у клиента
     нет или у которых серверная версия новее — вся база больше не гоняется
     по сети при каждом цикле синхронизации
   - могилки, шаблоны и напоминания отдаются целиком (они компактны)
   - полный GET /api/pull сохранён: совместимость и ручной откат
*/
"use strict";

var http = require("http");
var fs = require("fs");
var path = require("path");
var os = require("os");

var PORT = parseInt(process.env.PORT || "8080", 10) || 8080;
var DB_FILE = path.join(__dirname, "sync_db.json");

// ---------- AI: Ollama ----------
var urlMod = require("url");
var AI_OLLAMA = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/+$/, "");
var AI_CHAT_MODEL = process.env.AI_CHAT_MODEL || "qwen2.5:1.5b";
var AI_EMBED_MODEL = process.env.AI_EMBED_MODEL || "bge-m3";
var AI_INDEX_FILE = path.join(__dirname, "ai_index.json");
var AI_CACHE_FILE = path.join(__dirname, "ai-index.json"); // кеш эмбеддингов клиентского локального индекса
var AI_TOPK = parseInt(process.env.AI_TOPK || "5", 10) || 5;
var AI_CHUNK = 700, AI_OVERLAP = 120, AI_MAXCHUNKS = 25;

function ollamaPost(apiPath, payload, timeoutMs, cb) {
  var data = Buffer.from(JSON.stringify(payload), "utf8");
  var u = urlMod.parse(AI_OLLAMA + apiPath);
  var req = http.request({
    hostname: u.hostname, port: u.port || 80, path: u.path, method: "POST",
    headers: { "Content-Type": "application/json", "Content-Length": data.length },
    timeout: timeoutMs || 120000
  }, function (r) {
    var chunks = [], size = 0;
    r.on("data", function (c) { size += c.length; if (size > 200e6) { r.destroy(); return; } chunks.push(c); });
    r.on("end", function () { cb(null, r.statusCode, Buffer.concat(chunks).toString("utf8")); });
  });
  req.on("timeout", function () { req.destroy(new Error("timeout")); });
  req.on("error", function (e) { cb(e, 0, null); });
  req.end(data);
  return req;
}

// Стрим ответа Ollama -> клиент (NDJSON Ollama превращаем в чистый текст)
function ollamaStream(apiPath, payload, res) {
  var data = Buffer.from(JSON.stringify(payload), "utf8");
  var u = urlMod.parse(AI_OLLAMA + apiPath);
  var req = http.request({
    hostname: u.hostname, port: u.port || 80, path: u.path, method: "POST",
    headers: { "Content-Type": "application/json", "Content-Length": data.length }
  }, function (r) {
    if (r.statusCode !== 200) { res.write("\n[Ошибка Ollama: HTTP " + r.statusCode + "]"); r.resume(); r.on("end", function () { res.end(); }); return; }
    var buf = "";
    r.on("data", function (c) {
      buf += c.toString("utf8");
      var nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        var line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
        if (!line) continue;
        var d = null; try { d = JSON.parse(line); } catch (e) { continue; }
        if (d && d.message && d.message.content) res.write(d.message.content);
        if (d && d.done) { res.end(); return; }
      }
    });
    r.on("end", function () { res.end(); });
    r.on("error", function () { try { res.end(); } catch (e2) {} });
  });
  req.on("error", function (e) { res.write("\n[Нет связи с Ollama: " + e.message + "]"); res.end(); });
  req.end(data);
  return req;
}

// Текст заметки (та же логика, что в приложении)
function aiNoteText(n) {
  var parts = [];
  if (n.isTableNote) {
    parts.push(n.title || "");
    parts.push((n.columns || []).join(" "));
    if (Array.isArray(n.rows)) for (var r = 0; r < n.rows.length; r++) parts.push((n.rows[r] || []).join(" "));
  } else {
    parts.push(n.title || "");
    var bs = n.blocks || [];
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (b && b.type === "table" && Array.isArray(b.rows)) {
        for (var rr = 0; rr < b.rows.length; rr++) parts.push((b.rows[rr] || []).join(" "));
      } else if (b && b.text) parts.push(b.text);
    }
  }
  if (n.noteText) parts.push(n.noteText);
  parts.push((n.tags || []).join(" "));
  return parts.join("\n");
}

function aiChunks(text) {
  var out = [], para = String(text || "").split(/\n\s*\n/), cur = "";
  function push() { if (cur.trim()) out.push(cur.trim().slice(0, AI_CHUNK)); cur = ""; }
  for (var i = 0; i < para.length; i++) {
    var p = para[i];
    if (!p.trim()) continue;
    if (p.length > AI_CHUNK) {
      push();
      for (var j = 0; j < p.length; j += AI_CHUNK - AI_OVERLAP) {
        var pc = p.slice(j, j + AI_CHUNK).trim();
        if (pc) out.push(pc);
      }
    } else if ((cur + "\n" + p).length > AI_CHUNK) { push(); cur = p; }
    else cur = cur ? cur + "\n" + p : p;
  }
  push();
  return out.slice(0, AI_MAXCHUNKS);
}

var aiIndex = null, aiBuilding = false, aiLastBuild = 0;
function aiSignature() {
  var sum = 0, mx = 0;
  for (var i = 0; i < db.notes.length; i++) {
    var t = Number(db.notes[i].updated || db.notes[i].created || 0);
    sum = (sum + t) % 9007199254740000; if (t > mx) mx = t;
  }
  return db.notes.length + ":" + sum + ":" + mx;
}
function aiIndexLoad() {
  try {
    if (!fs.existsSync(AI_INDEX_FILE)) return;
    var idx = JSON.parse(fs.readFileSync(AI_INDEX_FILE, "utf8"));
    if (idx && idx.model === AI_EMBED_MODEL && Array.isArray(idx.chunks)) aiIndex = idx;
  } catch (e) { aiIndex = null; }
}
function aiIndexSave() {
  try {
    var tmp = AI_INDEX_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(aiIndex), "utf8");
    fs.renameSync(tmp, AI_INDEX_FILE);
  } catch (e) { console.error("[ai] запись индекса: " + e.message); }
}
// ---------- Кеш эмбеддингов локального AI-индекса клиента ----------
function aiCacheGet() {
  try {
    if (!fs.existsSync(AI_CACHE_FILE)) return null;
    var b = JSON.parse(fs.readFileSync(AI_CACHE_FILE, "utf8"));
    if (b && b.format === "compendium-ai-cache" && b.entry && b.entry.data && Array.isArray(b.entry.data.items)) return b;
    return null;
  } catch (e) { return null; }
}

// Тело запроса без жёсткого лимита readBody (векторный кеш может весить десятки МБ)
function readBodyBig(req, limitBytes, cb) {
  var chunks = [], size = 0;
  req.on("data", function (c) {
    size += c.length;
    if (size > limitBytes) { req.destroy(); return; }
    chunks.push(c);
  });
  req.on("end", function () { cb(Buffer.concat(chunks).toString("utf8")); });
  req.on("error", function () { cb(""); });
}

function aiCachePush(req, res) {
  setCORS(res);
  readBodyBig(req, 150 * 1024 * 1024, function (raw) {
    var b = null;
    try { b = JSON.parse(raw || "{}"); } catch (e) { b = null; }
    b = b && b.bundle ? b.bundle : b;
    if (!b || !b.entry || !b.entry.data || !Array.isArray(b.entry.data.items)) {
      sendJson(res, 400, { ok: false, error: "bad bundle" });
      return;
    }
    var tmp = AI_CACHE_FILE + ".tmp";
    fs.writeFile(tmp, JSON.stringify(b), function (err) {
      if (err) { sendJson(res, 500, { ok: false, error: err.message }); return; }
      fs.rename(tmp, AI_CACHE_FILE, function (err2) {
        if (err2) { sendJson(res, 500, { ok: false, error: err2.message }); return; }
        console.log("[ai-cache] принят кеш: " + b.entry.data.items.length + " фрагментов, сигнатура " + (b.entry.data.sig || "?"));
        sendJson(res, 200, { ok: true, items: b.entry.data.items.length });
      });
    });
  });
}

function aiEmbedBatch(texts, cb) {
  ollamaPost("/api/embed", { model: AI_EMBED_MODEL, input: texts }, 300000, function (err, code, body) {
    if (err) return cb(err);
    var d = null; try { d = JSON.parse(body); } catch (e) {}
    if (code !== 200 || !d || !Array.isArray(d.embeddings)) return cb(new Error("embed HTTP " + code));
    cb(null, d.embeddings);
  });
}
function aiBuildIndex(done) {
  if (aiBuilding) { if (done) done(new Error("already building")); return; }
  if (Date.now() - aiLastBuild < 15000) { if (done) done(new Error("throttled")); return; }
  aiBuilding = true; aiLastBuild = Date.now();
  var sig = aiSignature(), chunks = [];
  for (var i = 0; i < db.notes.length; i++) {
    var n = db.notes[i], text = aiNoteText(n);
    if (!text.trim()) continue;
    var cs = aiChunks(text);
    for (var j = 0; j < cs.length; j++) chunks.push({ noteId: n.id, title: n.title || "", ts: Number(n.updated || n.created || 0), text: cs[j] });
  }
  if (!chunks.length) { aiIndex = { model: AI_EMBED_MODEL, dim: 0, sig: sig, chunks: [] }; aiIndexSave(); aiBuilding = false; if (done) done(null, 0); return; }
  function step(k) {
    if (k >= chunks.length) {
      aiIndex = { model: AI_EMBED_MODEL, dim: chunks[0].vec ? chunks[0].vec.length : 0, sig: sig, chunks: chunks };
      aiIndexSave(); aiBuilding = false;
      console.log("[ai] индекс готов: " + chunks.length + " фрагментов");
      if (done) done(null, chunks.length);
      return;
    }
    var batch = chunks.slice(k, k + 16);
    aiEmbedBatch(batch.map(function (c) { return "passage: " + c.text; }), function (err, vecs) {
      if (err) { aiBuilding = false; console.error("[ai] эмбеддинги недоступны: " + err.message); if (done) done(err); return; }
      for (var b = 0; b < batch.length; b++) batch[b].vec = vecs[b];
      step(k + batch.length);
    });
  }
  step(0);
}
function aiEnsureIndex(cb) {
  if (aiIndex && aiIndex.sig === aiSignature()) return cb();
  aiBuildIndex(function () { cb(); }); // при ошибке отвечаем старым индексом
}
function aiCos(a, b) {
  var s = 0, na = 0, nb = 0;
  for (var i = 0; i < a.length && i < b.length; i++) { s += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  var d = Math.sqrt(na) * Math.sqrt(nb);
  return d > 0 ? s / d : 0;
}
function aiSearch(vec, topK) {
  if (!aiIndex || !aiIndex.chunks.length) return [];
  var scored = [];
  for (var i = 0; i < aiIndex.chunks.length; i++) {
    if (!aiIndex.chunks[i].vec) continue;
    var t = aiCos(vec, aiIndex.chunks[i].vec);
    if (t > 0.2) scored.push({ i: i, s: t });
  }
  scored.sort(function (a, b) { return b.s - a.s; });
  var seen = {}, out = [];
  for (var k = 0; k < scored.length && out.length < topK; k++) {
    var c = aiIndex.chunks[scored[k].i];
    if ((seen[c.noteId] || 0) >= 2) continue; // не более 2 фрагментов с заметки
    seen[c.noteId]++;
    out.push({ noteId: c.noteId, title: c.title, score: Math.round(scored[k].s * 1000) / 1000, text: c.text });
  }
  return out;
}
function aiHandleChat(req, res, payload) {
  var q = String(payload.question || "").trim();
  if (!q) { sendJson(res, 400, { ok: false, error: "empty question" }); return; }
  aiEnsureIndex(function () {
    aiEmbedBatch(["query: " + q], function (err, vecs) {
      if (err) { sendJson(res, 503, { ok: false, error: "ollama_unreachable", detail: err.message }); return; }
      var hits = aiSearch(vecs[0], AI_TOPK);
      var ctx = hits.map(function (h, i) { return "[" + (i + 1) + "] Заметка: " + h.title + "\n" + h.text; }).join("\n\n");
      var sys = "Ты — ассистент личной базы заметок Compendium. Отвечай кратко и по делу на языке вопроса. Опирайся только на приведённый контекст; если данных недостаточно — честно скажи об этом. Не выдумывай факты.";
      var user = (ctx ? "Контекст из заметок:\n\n" + ctx + "\n\n" : "") + "Вопрос: " + q;
      res.writeHead(200, {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-AI-Sources": encodeURIComponent(JSON.stringify(hits.map(function (h) { return { noteId: h.noteId, title: h.title, score: h.score }; }))),
        "X-AI-Model": AI_CHAT_MODEL
      });
      var o = ollamaStream("/api/chat", {
        model: AI_CHAT_MODEL,
        messages: [{ role: "system", content: sys }, { role: "user", content: user }],
        stream: true
      }, res);
      o.on("error", function () { try { res.end(); } catch (e) {} });
    });
  });
}
function aiHandlePost(req, res, url) {
  setCORS(res);
  readBody(req, function (raw) {
    var payload = null;
    try { payload = JSON.parse(raw || "{}"); } catch (e) {}
    if (url === "/api/ai/chat") { aiHandleChat(req, res, payload || {}); return; }
    if (url === "/api/ai/embed") {
      var texts = Array.isArray(payload && payload.texts) ? payload.texts : (payload && payload.text ? [payload.text] : null);
      if (!texts || !texts.length || texts.length > 64) { sendJson(res, 400, { ok: false, error: "need text(s)" }); return; }
      aiEmbedBatch(texts, function (err, vecs) {
        if (err) { sendJson(res, 503, { ok: false, error: "ollama_unreachable", detail: err.message }); return; }
        sendJson(res, 200, { ok: true, model: AI_EMBED_MODEL, dim: vecs[0].length, vecs: vecs });
      });
      return;
    }
    if (url === "/api/ai/reindex") { aiBuildIndex(function (err, n) { if (err) sendJson(res, 503, { ok: false, error: err.message }); else sendJson(res, 200, { ok: true, chunks: n }); }); return; }
    sendJson(res, 404, { ok: false, error: "unknown ai action" });
  });
}


// Выбор HTML-файла: среди кандидатов берём тот, что содержит самый свежий
// маркер сборки (plannerNN), при равенстве — самый новый по времени изменения.
// Так сервер всегда отдаёт актуальную версию, даже если файл называется по-старому.
var HTML_FILE = (function () {
  var candidates = ["Compendium.html", "Florilegium.html", "Singularity.html", "index.html"];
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
aiIndexLoad();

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
  var duplicates = [];
  var nameIdx = {};
  for (var iN0 = 0; iN0 < db.notes.length; iN0++) {
    var n0 = db.notes[iN0];
    if (deletedAtOf(n0.id)) continue;
    var t0 = String(n0.title || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (t0) nameIdx[t0] = n0.id;
  }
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
      var t1 = String(n.title || "").trim().toLowerCase().replace(/\s+/g, " ");
      var holder = t1 ? nameIdx[t1] : null;
      if (holder && holder !== n.id) {
        skipped++;
        duplicates.push({ id: n.id, title: n.title || "", conflictWith: holder });
        try { console.warn("[dup] отклонён push: «" + (n.title || "") + "» уже занято (id " + holder + "), входящая id " + n.id); } catch (eW32) {}
        continue;
      }
      db.notes.push(n);
      if (t1) nameIdx[t1] = n.id;
      changedIds[n.id] = "add";
      added++;
    } else {
      var old = db.notes[idx];
      if (timeOf(n) > timeOf(old)) {
        var t2 = String(n.title || "").trim().toLowerCase().replace(/\s+/g, " ");
        if (t2) {
          var h2 = nameIdx[t2];
          if (h2 && h2 !== n.id) {
            skipped++;
            duplicates.push({ id: n.id, title: n.title || "", conflictWith: h2 });
            continue;
          }
          var tOld = String(old.title || "").trim().toLowerCase().replace(/\s+/g, " ");
          if (tOld !== t2) delete nameIdx[tOld];
          nameIdx[t2] = n.id;
        }
        db.notes[idx] = n;
        changedIds[n.id] = "upd";
        merged++;
      } else {
        skipped++;
      }
    }
  }
  return { added: added, merged: merged, skipped: skipped, duplicates: duplicates };
}

function dupGroupsCount() {
  var m = {}, c = 0;
  for (var i = 0; i < db.notes.length; i++) {
    if (deletedAtOf(db.notes[i].id)) continue;
    var t = String(db.notes[i].title || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (t) m[t] = (m[t] || 0) + 1;
  }
  for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k) && m[k] > 1) c++;
  return c;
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
  // Разрешаем приватным (локальным) адресатам отвечать публичной странице.
  // Нужен для Chrome 130–141 (Private Network Access); на Chrome 142+ не мешает.
  res.setHeader("Access-Control-Allow-Private-Network", "true");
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
    if (size > 512 * 1024 * 1024) { req.destroy(); return; }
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

// Дельта-выдача (v10): клиент присылает известные ему версии заметок
// {known: {id: updated}}. Отдаём только заметки, которых у клиента нет или
// у которых серверная версия новее; если серверная версия старее клиентской —
// не отдаём вовсе (клиент зальёт свою свежую на push). Могилки, шаблоны и
// напоминания отдаём целиком: они маленькие, а их логика слияния не меняется.
function pullDelta(res, payload) {
  var known = (payload && payload.known && typeof payload.known === "object") ? payload.known : {};
  var dnotes = [];
  for (var i = 0; i < db.notes.length; i++) {
    var n = db.notes[i];
    if (!n || !n.id) continue;
    var ver = Number(n.updated || n.created || 0);
    var kv = Object.prototype.hasOwnProperty.call(known, n.id) ? Number(known[n.id]) : -1;
    if (kv < ver) dnotes.push(n);
  }
  console.log("[delta] pull-delta: известных версий " + Object.keys(known).length + ", отдаю " + dnotes.length + " из " + db.notes.length + " заметок");
  sendJson(res, 200, {
    ok: true,
    delta: true,
    serverTime: Date.now(),
    notes: dnotes,
    tombstones: tombstonesMap(),
    templates: db.templates,
    tplTombstones: tplTombsMap(),
    reminders: db.reminders,
    remTombs: remTombsMap(),
    notesCount: db.notes.length
  });
}

var server = http.createServer(function (req, res) {
  var url = (req.url || "/").split("?")[0];
    if (req.method === "POST" && url.indexOf("/api/ai/") === 0) { aiHandlePost(req, res, url); return; }


  if (req.method === "POST" && url === "/api/ai-idx-push") { aiCachePush(req, res); return; }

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

      if (url === "/api/pull-delta") { pullDelta(res, payload); return; }

      // Клиент может прислать {notes:[...]} или просто массив
      var incoming = Array.isArray(payload) ? payload : payload.notes;
      if (!Array.isArray(incoming)) incoming = [];

      var action = url.replace(/^\/api\//, "");

      if (action === "push" || action === "sync" || action === "merge") {
        // clearTombs: клиент просит снять все отметки удаления (восстановление
        // после потерянных push-ов, когда пустой сервер с могилками стирал данные)
        var clearedTombs = 0, clearedTplTombs = 0, clearedRemTombs = 0;
        if (payload.clearTombs) {
          clearedTombs = db.deleted.length; db.deleted = [];
          clearedTplTombs = db.tplDeleted.length; db.tplDeleted = [];
          clearedRemTombs = db.remDeleted.length; db.remDeleted = [];
        }
        var deletedIds = [];
        if (Array.isArray(payload.deletedIds)) deletedIds = payload.deletedIds;
        else if (Array.isArray(payload.deleted)) deletedIds = payload.deleted;

        var changedIds = {};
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
        var stats = mergeNotes(incoming, changedIds);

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
        console.log("[push] \u043F\u0440\u0438\u043D\u044F\u0442\u043E: +" + stats.added + " \u043D\u043E\u0432\u044B\u0445, ~" + stats.merged + " \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u043E, " + stats.skipped + " \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E, \u043C\u043E\u0433\u0438\u043B\u043E\u043A: +" + addedTombs + (payload.clearTombs ? " (-" + clearedTombs + " \u0441\u043D\u044F\u0442\u043E)" : "") + ", \u0448\u0430\u0431\u043B\u043E\u043D\u043E\u0432 \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435: " + db.templates.length + ", \u0432\u0441\u0435\u0433\u043E \u0437\u0430\u043C\u0435\u0442\u043E\u043A: " + db.notes.length);
        sendJson(res, 200, {
          ok: true,
          serverTime: Date.now(),
          duplicates: stats.duplicates || [],
          counts: { added: stats.added, merged: stats.merged, skipped: stats.skipped, tombs: addedTombs, cleared: clearedTombs },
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

  // Диагностика: что реально лежит на сервере
  if (url === "/api/stats") {
    sendJson(res, 200, {
      ok: true,
      serverTime: Date.now(),
      notes: db.notes.length,
      deleted: db.deleted.length,
      dupGroups: dupGroupsCount(),
      tombSample: db.deleted.slice(0, 30).map(function (d) { return { id: d.id, at: d.at }; }),
      templates: db.templates.length,
      tplDeleted: db.tplDeleted.length,
      reminders: db.reminders.length,
      remDeleted: db.remDeleted.length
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

  // Кеш эмбеддингов локального индекса клиента
  if (url === "/api/ai-idx") {
    var cb = aiCacheGet();
    if (cb) sendJson(res, 200, { ok: true, data: cb });
    else sendJson(res, 404, { ok: false });
    return;
  }

  if (url === "/api/ai/status") {
    sendJson(res, 200, {
      ok: true, ollama: AI_OLLAMA, chatModel: AI_CHAT_MODEL, embedModel: AI_EMBED_MODEL,
      chunks: aiIndex ? aiIndex.chunks.length : 0, notesCount: db.notes.length,
      building: aiBuilding, stale: !aiIndex || aiIndex.sig !== aiSignature()
    });
    return;
  }

    if (url.indexOf("/ai-models/") === 0) {
    var f = path.join(__dirname, "ai-models", url.slice("/ai-models/".length).replace(/\.\./g, ""));
    if (fs.existsSync(f)) {
      var ext = path.extname(f).toLowerCase();
      var types = { ".onnx": "application/octet-stream", ".json": "application/json", ".txt": "text/plain" };
      res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream", "Cache-Control": "public, max-age=31536000" });
      fs.createReadStream(f).pipe(res);
      return;
    }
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
  console.log("[dup] групп дубликатов в базе: " + dupGroupsCount());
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
  console.log("Compendium Sync Server v10 (дельта-синхронизация) запущен");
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
