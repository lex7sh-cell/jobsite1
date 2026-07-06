/* Простий файловий persistence layer (JSON).
   Інтерфейс навмисно схожий на таблиці — легко мігрувати на Postgres/Supabase. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { seed } from "./seed.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let state = null;
let saveTimer = null;

export function db() {
  if (!state) load();
  return state;
}

function load() {
  if (fs.existsSync(DB_FILE)) {
    state = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
  } else {
    state = seed();
    persistNow();
  }
}

export function save() {
  // debounce записів на диск
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(persistNow, 150);
}

function persistNow() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(state, null, 1));
  fs.renameSync(tmp, DB_FILE);
}

export function nextId(collection) {
  const rows = db()[collection];
  return rows.length ? Math.max(...rows.map(r => r.id)) + 1 : 1;
}
