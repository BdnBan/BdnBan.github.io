// Controleert je projecten in src/projects/ op veelgemaakte fouten.
// Gebruik: npm run check
// Je hoeft dit bestand niet te begrijpen of aan te passen.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const projectsDir = join("src", "projects");
const knownFields = [
  "title", "tagline", "order", "thumbnail", "video", "playable", "screenshots",
  "tags", "role", "duration", "team", "platform", "github", "itch",
];
const required = ["title", "tagline", "thumbnail"];
const MB = 1024 * 1024;

let errors = 0;
let warnings = 0;
const error = (project, msg) => { errors++; console.log(`  ✖ ${project}: ${msg}`); };
const warn = (project, msg) => { warnings++; console.log(`  ⚠ ${project}: ${msg}`); };

// Controleert of een bestand uit project.md echt bestaat en niet te groot is
function checkFile(folder, file, label) {
  if (!file || file.startsWith("http")) return;
  const files = readdirSync(join(projectsDir, folder));
  if (!files.includes(file)) {
    const sameIgnoringCase = files.find((f) => f.toLowerCase() === file.toLowerCase());
    if (sameIgnoringCase) {
      return error(folder, `${label} "${file}" heet in de map "${sameIgnoringCase}". Hoofdletters moeten precies kloppen (online wel!).`);
    }
    const others = files.filter((f) => f !== "project.md");
    const hint = others.length ? ` In de map staan: ${others.join(", ")}` : " De map is (op project.md na) leeg.";
    return error(folder, `${label} "${file}" bestaat niet in deze map.${hint}`);
  }
  if (!/\.(png|jpe?g|webp|gif|mp4|webm)$/i.test(file)) {
    return error(folder, `${label} "${file}": gebruik .png, .jpg, .webp, .gif, .mp4 of .webm.`);
  }
  const size = statSync(join(projectsDir, folder, file)).size;
  const isVideo = /\.(mp4|webm)$/i.test(file);
  if (size > 100 * MB) error(folder, `${file} is ${Math.round(size / MB)} MB. GitHub weigert bestanden boven 100 MB.`);
  else if (isVideo && size > 25 * MB) warn(folder, `${file} is ${Math.round(size / MB)} MB. Comprimeer de video (HandBrake) of zet hem op YouTube.`);
  else if (!isVideo && size > 2 * MB) warn(folder, `${file} is ${(size / MB).toFixed(1)} MB. Verklein de afbeelding (bijv. met squoosh.app).`);
}

if (!existsSync(projectsDir)) {
  console.log(`✖ De map ${projectsDir} bestaat niet.`);
  process.exit(1);
}

const folders = readdirSync(projectsDir).filter((f) => statSync(join(projectsDir, f)).isDirectory());
console.log(`Projecten controleren in ${projectsDir} ...\n`);

for (const folder of folders) {
  const errorsBefore = errors;
  const warningsBefore = warnings;
  if (!/^[a-z0-9-]+$/.test(folder)) {
    warn(folder, "gebruik voor de mapnaam alleen kleine letters, cijfers en streepjes (bijv. mijn-vr-game). De mapnaam wordt de URL.");
  }

  const mdPath = join(projectsDir, folder, "project.md");
  if (!existsSync(mdPath)) {
    error(folder, "project.md ontbreekt in deze map.");
    continue;
  }

  const text = readFileSync(mdPath, "utf8").replace(/^﻿/, "");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    error(folder, "het bovenste blok met --- ... --- ontbreekt of is niet goed afgesloten.");
    continue;
  }

  const fields = {};
  match[1].split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const colon = line.indexOf(":");
    if (colon <= 0) return error(folder, `regel ${i + 2} "${line.trim()}" mist een dubbele punt (veld: waarde).`);
    const key = line.slice(0, colon).trim();
    if (!knownFields.includes(key)) warn(folder, `onbekend veld "${key}". Bedoel je een van: ${knownFields.join(", ")}?`);
    fields[key] = line.slice(colon + 1).trim();
  });

  for (const key of required) if (!fields[key]) error(folder, `veld "${key}" is leeg of ontbreekt.`);

  checkFile(folder, fields.thumbnail, "thumbnail");
  (fields.screenshots || "").split(",").map((s) => s.trim()).filter(Boolean)
    .forEach((file) => checkFile(folder, file, "screenshot"));

  if (fields.video) {
    const isYouTube = /youtube\.com|youtu\.be/.test(fields.video);
    if (isYouTube && !/(?:v=|embed\/|shorts\/|youtu\.be\/)[\w-]{11}/.test(fields.video)) {
      warn(folder, "de YouTube-link wordt niet herkend. Kopieer de link via Delen op YouTube.");
    } else if (!isYouTube) {
      checkFile(folder, fields.video, "video");
    }
  }

  const body = text.slice(match[0].length);
  for (const img of body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) checkFile(folder, img[1].trim(), "afbeelding");
  if ((body.match(/^```/gm) || []).length % 2 !== 0) error(folder, "een code block (```) is niet afgesloten.");
  if (!body.trim()) warn(folder, "er staat nog geen beschrijving onder het --- blok.");

  if (errors === errorsBefore && warnings === warningsBefore) console.log(`  ✔ ${folder}`);
}

console.log(`\n${folders.length} projecten, ${errors} fouten, ${warnings} waarschuwingen.`);
process.exit(errors ? 1 : 0);