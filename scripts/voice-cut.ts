// Corta una tanda grabada (un mp3 con un trozo por línea) en un archivo por trozo.
// Uso: npx tsx scripts/voice-cut.ts <número de tanda> <archivo.mp3> [--write]
// Busca los silencios con ffmpeg y elige, entre ellos, los cortes cuya duración de cada trozo
// se parece más a la esperada (por sílabas y signos). Sin --write solo muestra la tabla.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [bi, mp3] = [Number(process.argv[2]), process.argv[3]];
const write = process.argv.includes("--write");
// --skip=11,22-29: trozos mal grabados que no se guardan (se graban de nuevo en otra tanda)
const skip = new Set<number>();
for (const part of (process.argv.find((a) => a.startsWith("--skip=")) ?? "--skip=").slice(7).split(",").filter(Boolean)) {
  const [a, b] = part.split("-").map(Number);
  for (let i = a; i <= (b || a); i++) skip.add(i);
}
const batch = JSON.parse(readFileSync("scripts/voz/tandas.json", "utf8"))[bi - 1] as { lines: { key: string; say: string }[] };
const L = batch.lines;

const log = execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mp3, "-af", "silencedetect=noise=-38dB:d=0.1", "-f", "null", "-"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).toString();
const err = execFileSync("sh", ["-c", `ffmpeg -hide_banner -nostats -i "${mp3}" -af silencedetect=noise=-38dB:d=0.1 -f null - 2>&1`], { encoding: "utf8" });
void log;
const dur = Number(/Duration: (\d+):(\d+):([\d.]+)/.exec(err)!.slice(1).reduce((a, x, i) => a + Number(x) * [3600, 60, 1][i], 0));
const sil: { s: number; e: number }[] = [];
for (const m of err.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)) sil.push({ s: +m[1], e: +m[2] });
// Habla entre silencios: segmentos [a, b]
const lead = sil.length && sil[0].s < 0.05 ? sil.shift()!.e : 0;
const tail = sil.length && sil[sil.length - 1].e > dur - 0.05 ? sil.pop()!.s : dur;
const cuts = sil; // candidatos a corte (S)
const S = cuts.length;

const syl = (t: string) => (t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[aeiouy]+/g) ?? []).length;
const inner = (t: string) => (t.replace(/[.?!…:,;]+\s*$/, "").match(/[.?!:]\s/g) ?? []).length * 0.4 + (t.replace(/[.?!…:,;]+\s*$/, "").match(/[,…]/g) ?? []).length * 0.2;
const w = L.map((l) => Math.max(1, syl(l.say)));
const pz = L.map((l) => inner(l.say));
// velocidad: segundos de habla por sílaba
const speech = tail - lead - cuts.reduce((a, c) => a + (c.e - c.s), 0);
let alpha = speech / w.reduce((a, b) => a + b, 0);

function solve(alpha: number) {
  // f[i][j]: mejor coste con las i primeras líneas terminadas en el corte j (-1 = inicio)
  const N = L.length, INF = 1e18;
  const start = (j: number) => (j < 0 ? lead : cuts[j].e), end = (j: number) => (j >= S ? tail : cuts[j].s);
  const f = Array.from({ length: N + 1 }, () => new Float64Array(S + 2).fill(INF));
  const from = Array.from({ length: N + 1 }, () => new Int32Array(S + 2).fill(-2));
  f[0][0] = 0; // índice desplazado: j+1
  for (let i = 1; i <= N; i++) {
    const exp = w[i - 1] * alpha + pz[i - 1];
    for (let j = i - 1; j <= S; j++) {
      // la línea i termina en el corte j (j = S: final)
      if (i === N && j !== S) continue;
      if (i < N && j === S) continue;
      for (let k = i - 2; k < j; k++) {
        const prev = f[i - 1][k + 1];
        if (prev >= INF) continue;
        const d = end(j) - start(k);
        const z = (d - exp) / (0.15 + 0.22 * exp);
        const gap = j < S ? cuts[j].e - cuts[j].s : 0.5;
        const c = prev + z * z - 6 * Math.min(gap, 0.6);
        if (c < f[i][j + 1]) { f[i][j + 1] = c; from[i][j + 1] = k; }
      }
    }
  }
  const segs: { a: number; b: number; exp: number }[] = [];
  let j = S;
  for (let i = N; i >= 1; i--) {
    const k = from[i][j + 1];
    segs.unshift({ a: start(k), b: end(j), exp: w[i - 1] * alpha + pz[i - 1] });
    j = k;
  }
  return { cost: f[N][S + 1], segs };
}

const wArg = process.argv.find((a) => a.startsWith("--words="));
// Con pocos silencios (palabras muy seguidas) no se puede alinear por silencios: hacen falta las marcas.
if (S < L.length - 1 && !wArg) throw new Error(`hay ${S} silencios para ${L.length} trozos: usa --words=`);
let r = { cost: 0, segs: [] as { a: number; b: number; exp: number }[] };
if (S >= L.length - 1) {
  r = solve(alpha);
  for (let it = 0; it < 3; it++) {
    alpha *= r.segs.reduce((a, s) => a + (s.b - s.a), 0) / r.segs.reduce((a, s) => a + s.exp, 0);
    r = solve(alpha);
  }
}
// --words=archivo.json: marcas de tiempo de ElevenLabs [[palabra, inicio, fin], ...]. Si están,
// mandan ellas: cada línea va del inicio de su primera palabra al fin de la última.
if (wArg) {
  const words = JSON.parse(readFileSync(wArg.slice(8), "utf8")) as [string, number, number][];
  const counts = L.map((l) => l.say.trim().split(/\s+/).length);
  if (counts.reduce((a, b) => a + b, 0) !== words.length) throw new Error(`palabras: ${words.length}, esperadas ${counts.reduce((a, b) => a + b, 0)}`);
  // Energía cada 10 ms, para buscar el punto callado justo antes y después de cada trozo.
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", mp3, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  const smp = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length >> 1);
  const en: number[] = [];
  for (let i = 0; i + 80 <= smp.length; i += 80) { let q = 0; for (let j = i; j < i + 80; j++) q += smp[j] * smp[j]; en.push(Math.sqrt(q / 80)); }
  const quiet = 0.06 * Math.max(...en);
  const fr = (t: number) => Math.max(0, Math.min(en.length - 1, Math.round(t * 100)));
  let prevB = 0;
  let k = 0;
  r = { cost: 0, segs: counts.map((c, i) => {
    // Las marcas de palabra pueden ir un poco corridas: si hay un silencio cerca, se corta en él.
    let A = words[k][1], B = words[k + c - 1][2];
    const sa = cuts.filter((x) => x.e >= A - 0.35 && x.e <= A + 0.12).sort((x, y) => Math.abs(x.e - A) - Math.abs(y.e - A))[0];
    const sb = cuts.filter((x) => x.s >= B - 0.12 && x.s <= B + 0.35).sort((x, y) => Math.abs(x.s - B) - Math.abs(y.s - B))[0];
    if (sa) A = Math.min(A, sa.e); else if (i === 0) A = Math.min(A, lead);
    if (sb) B = Math.max(B, sb.s); else if (i === L.length - 1) B = Math.max(B, tail);
    // Arranque: el último momento callado antes de la palabra (sin pasar del trozo anterior).
    for (let f = fr(A); f >= fr(Math.max(prevB, A - 0.3)); f--) { if (en[f] < quiet) { A = Math.min(A, f / 100); break; } }
    // Final: el primer momento callado después.
    const nextA = k + c < words.length ? words[k + c][1] : dur;
    for (let f = fr(B); f <= fr(Math.min(nextA, B + 0.3)); f++) { if (en[f] < quiet) { B = Math.max(B, f / 100); break; } }
    prevB = B;
    const seg = { a: A, b: B, exp: w[i] * alpha + pz[i] };
    const said = words.slice(k, k + c).map((x) => x[0]).join(" ");
    if (said !== L[i].say.trim()) console.log(`   ¡distinto! "${said}" ≠ "${L[i].say}"`);
    k += c;
    return seg;
  }) };
}
let warn = 0;
r.segs.forEach((s, i) => {
  const d = s.b - s.a, ratio = d / s.exp, bad = ratio < 0.6 || ratio > 1.6;
  if (bad) warn++;
  console.log(`${bad ? "!!" : "  "} ${String(i + 1).padStart(3)} ${s.a.toFixed(2).padStart(6)}-${s.b.toFixed(2).padStart(6)} ${d.toFixed(2)}s (esp ${s.exp.toFixed(2)}) ${L[i].say}`);
});
console.log(`tanda ${bi}: ${L.length} trozos, ${S} silencios, ${warn} dudosos, ${dur.toFixed(1)} s`);

if (write) {
  mkdirSync("static/voz", { recursive: true });
  const manPath = "static/voz/clips.json";
  const man: Record<string, string> = existsSync(manPath) ? JSON.parse(readFileSync(manPath, "utf8")) : {};
  r.segs.forEach((s, i) => {
    if (skip.has(i + 1)) return;
    const prevEnd = i ? r.segs[i - 1].b : 0, nextStart = i < r.segs.length - 1 ? r.segs[i + 1].a : dur;
    const a = Math.max(s.a - 0.06, (prevEnd + s.a) / 2, 0), b = Math.min(s.b + 0.1, (s.b + nextStart) / 2, dur);
    const file = `t${bi}-${String(i + 1).padStart(3, "0")}.mp3`;
    const len = b - a;
    execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-ss", a.toFixed(3), "-t", len.toFixed(3), "-i", mp3,
      "-af", `afade=t=in:d=0.02,afade=t=out:st=${Math.max(0, len - 0.05).toFixed(3)}:d=0.05`, "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "48k", `static/voz/${file}`]);
    man[L[i].key] = file;
  });
  writeFileSync(manPath, JSON.stringify(man, null, 0));
  console.log(`escritos ${r.segs.length - skip.size} archivos; ${Object.keys(man).length} en total`);
}
