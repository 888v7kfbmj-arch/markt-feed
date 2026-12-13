// Monatsverlauf fortschreiben – läuft bei GitHub nach jedem Abruf (Node.js, ohne Zusatzpakete).
// Nutzt die Themenlogik (news/themen.js, wird aus der verschlüsselten Datei news/themen.enc bereitgestellt)
// und zählt jeden Artikel einmal in seinem Monat. Gibt keine Überschriften oder Quellen aus.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const H = __dirname;

function lesen(datei) {
  const raw = fs.readFileSync(path.join(H, datei), "utf8");
  return JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
}

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(H, "themen.js"), "utf8"), ctx);
const T = ctx.window.VK_THEMEN;
if (!T || typeof T.verlauf !== "function") { console.log("Themenlogik ohne Verlauf – übersprungen"); process.exit(0); }

let V = null;
try { V = lesen("verlauf.json"); } catch (e) { V = null; }
const r = T.verlauf(V, lesen("news-data.js"), Date.now());
fs.writeFileSync(path.join(H, "verlauf.json"), JSON.stringify(r.V));
console.log("Verlauf: " + Object.keys(r.V.monate).length + " Monate, " + r.neu + " neu gezählt");
