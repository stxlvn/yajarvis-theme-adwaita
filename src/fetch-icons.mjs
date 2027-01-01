// Берёт значки GNOME Icon Development Kit (CC0) и кладёт их в src/icons.json: node src/fetch-icons.mjs
// Имя с «@» нарисовано здесь: таких значков в наборе нет. «+» в конце — залитое состояние значка.
import fs from "node:fs";
const at = (f) => new URL(f, import.meta.url), map = JSON.parse(fs.readFileSync(at("icons-map.json"), "utf8")), got = {};
const L = (d, w = 2) => `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`, own = {
  right: L("M6 3l5 5-5 5"), left: L("M10 3L5 8l5 5"), up: L("M3 10l5-5 5 5"), down: L("M3 6l5 5 5-5"), check: L("M3 8.5L6.5 12 13 4.5"), read: L("M1.5 8.5L5 12l6-7.5M8.5 12l6-7.5", 1.7),
  wifi: L("M1.6 6.2a9.1 9.1 0 0 1 12.8 0M4.3 9.2a5.3 5.3 0 0 1 7.4 0") + '<circle cx="8" cy="12.4" r="1.5"/>', download: L("M8 2v8M4.5 7L8 10.5 11.5 7M2.5 14h11"),
  upload: L("M8 10V2M4.5 5L8 1.8 11.5 5M2.5 14h11"), door: L("M3.5 15V3a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v12M1.5 15h13") + '<circle cx="9.6" cy="8.4" r="1.1"/>',
  blinds: L("M2 2h12M3 2v3.5h10V2M3 9h10V5.5H3zM3 9v3.5h10V9M8 12.5V15", 1.6),
  thermo: L("M6 9.2V3.5a2 2 0 0 1 4 0v5.7a3.2 3.2 0 1 1-4 0z", 1.6) + '<circle cx="8" cy="11.8" r="1.6"/>' };
const name = async (n) => { for (let i = 0; i < 4; i++) { const r = await fetch(`https://gitlab.gnome.org/Teams/Design/icon-development-kit/-/raw/main/icons/${n}.svg`); if (r.ok) return r.text(); await new Promise((k) => setTimeout(k, 700)); } throw new Error("нет значка " + n); };
const round = (d) => d.replace(/-?\d+\.\d+/g, (x) => String(+(+x).toFixed(2)));
function clean(svg, filled) { const names = (svg.match(/gpa:state-names=["']([^"']*)["']/)?.[1] || "").split(" "), first = filled ? "filled" : names[0]; if (filled && !names.includes("filled")) console.log("нет заливки"); let out = "";
  for (const [tag] of svg.matchAll(/<(path|circle|rect|ellipse|line|polyline|polygon)\b[^>]*>/g)) { const a = Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1], m[2] ?? m[3]])), kind = tag.match(/<(\w+)/)[1];
    if (first && a["gpa:states"] && !a["gpa:states"].split(" ").includes(first)) continue;
    const paint = (v, def) => v === undefined ? def : v === "none" ? "none" : "currentColor", keep = { ...a }; for (const k of Object.keys(keep)) if (!/^(d|cx|cy|r|rx|ry|x|y|x1|x2|y1|y2|width|height|points|fill-rule|stroke-width|stroke-linecap|stroke-linejoin|opacity|fill-opacity|stroke-opacity|transform)$/.test(k)) delete keep[k];
    const fill = paint(a.fill, "currentColor"), stroke = paint(a.stroke, "none"); if (fill === "none" && stroke === "none") continue; if (stroke === "none") for (const k of Object.keys(keep)) if (k.startsWith("stroke")) delete keep[k];
    if (keep["fill-opacity"] === "1") delete keep["fill-opacity"]; if (keep["stroke-opacity"] === "1") delete keep["stroke-opacity"]; if (keep.d) keep.d = round(keep.d.replace(/\s*,\s*/g, ",").trim());
    out += `<${kind} fill="${fill}"${stroke === "none" ? "" : ` stroke="${stroke}"`}${Object.entries(keep).map(([k, v]) => ` ${k}="${v}"`).join("")}/>`; } return out; }
const icons = {}; for (const [k, n] of Object.entries(map)) { const body = n[0] === "@" ? own[n.slice(1)] : got[n] ??= clean(await name(n.replace(/\+$/, "")), n.endsWith("+")); if (!body) console.log("пусто", k, n); icons[k] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor">${body}</svg>`; }
fs.writeFileSync(at("icons.json"), JSON.stringify({ name: "GNOME", author: "GNOME Design Team", icons }, null, 1)); console.log(Object.keys(icons).length, "значков", fs.statSync(at("icons.json")).size, "байт");
