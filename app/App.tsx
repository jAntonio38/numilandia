import { useEffect, useRef, useState } from "react";
import { Album } from "../components/Album";
import { End } from "../components/End";
import { Family } from "../components/Family";
import { JJStudioIntro } from "../components/JJStudio";
import { Learn } from "../components/Learn";
import { Home } from "../components/Home";
import { MapView } from "../components/MapView";
import { NumiGrow } from "../components/NumiGrow";
import { NumiScreen } from "../components/NumiScreen";
import { UpdateBanner } from "../components/UpdateBanner";
import { Play, type Run } from "../components/Play";
import { Rush } from "../components/Rush";
import { Welcome } from "../components/Welcome";
import { Who } from "../components/Who";
import { SvgDefs } from "../helpers/drawings";
import { Guide } from "../helpers/guides";
import { addProfile, guideOf, loadProfiles, removeProfile, saveProfiles } from "../helpers/profiles";
import { loadProgress, saveProgress, type Progress } from "../helpers/progress";
import { PRAISE, pick, SECTIONS, type SectionId } from "../helpers/questions";
import { numiLevel, stickerOf } from "../helpers/rewards";
import { setBackHandler } from "./nativeShell";
import { sLocked, sNo, sOk, sTap, sWin } from "./sound";
import { autoCheckForUpdate, snooze, snoozed } from "./updates";
import { pendingUpdate, useUpdateStep } from "./inAppUpdate";
import { hush, isSpeaking, onVoice, preloadGuide, speak } from "./voice";

type View = "welcome" | "who" | "home" | "map" | "learn" | "play" | "end" | "album" | "rush" | "numi";
export interface EndInfo { stars: number; title: string; text: string; t: number; sticker?: string; level?: string }

/** Apartados de Preescolar y de Primaria (las pestañas del mapa enseñan los del grupo). */
export const GROUPS: SectionId[][] = [
  (["pre", "letras"] as SectionId[]).filter((s) => s in SECTIONS),
  (["pri", "tab", "mercado"] as SectionId[]).filter((s) => s in SECTIONS),
];
const PRE_SECS: SectionId[] = ["pre", "letras"];

export default function App() {
  const [profiles, setProfiles] = useState(loadProfiles);
  const pid = profiles.current;
  const profile = profiles.list.find((p) => p.id === pid) ?? null;
  const guide = guideOf(profile?.kid ?? "nina");
  const [prog, setProg] = useState<Progress>(() => loadProgress(pid));
  // Sin perfiles: bienvenida. Con varios: ¿quién va a jugar?
  const [view, setView] = useState<View>(() => (!profiles.list.length ? "welcome" : profiles.list.length > 1 ? "who" : "home"));
  const [run, setRun] = useState<Run | null>(null);
  const [end, setEnd] = useState<EndInfo | null>(null);
  const [bubble, setBubble] = useState("");
  const [jump, setJump] = useState(0);
  const [voice, setVoice] = useState({ speaking: false, note: "" });
  const [update, setUpdate] = useState<number | null>(null);
  const [later, setLater] = useState(false);
  const [splash, setSplash] = useState(true);
  const [family, setFamily] = useState(false);
  const [learnT, setLearnT] = useState(0);
  const lock = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => { saveProfiles(profiles); }, [profiles]);
  // Las frases del guía se preparan desde el principio, para que suenen sin esperar.
  useEffect(() => { preloadGuide(guide); }, [guide]);
  useEffect(() => { saveProgress(pid, prog); }, [pid, prog]);
  useEffect(() => { const off = onVoice(setVoice); return () => { off(); }; }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  // Versión nueva: el aviso sale solo en la pantalla de inicio, nunca a mitad de una partida.
  useEffect(() => {
    let off = () => undefined as void;
    // Si quedó una versión descargada sin instalar, se ofrece «Instalar»; si no, se busca una nueva.
    void pendingUpdate().then((ready) => {
      if (ready) { setUpdate(ready); setLater(false); return; }
      off = autoCheckForUpdate((v) => { setUpdate(v); setLater(snoozed(v)); });
    });
    return () => { off(); };
  }, []);
  const upStep = useUpdateStep();

  const secId = prog.sec;
  const sec = secId ? SECTIONS[secId] : null;
  const pre = !!secId && PRE_SECS.includes(secId);
  const total = Object.values(prog.stars).reduce((a, b) => a + b, 0);
  // Abierta si es la primera, si la anterior tiene estrellas o si ya se jugó (las islas nuevas
  // que llegan con una actualización no vuelven a cerrar las que ya estaban ganadas).
  // La primera isla de cada grupo de edad también está abierta: cada niño empieza en la suya.
  const unlocked = (i: number) =>
    !!sec && (prog.open || !!sec.free || i === 0 || !!sec.topics[i].band ||
      (prog.stars[sec.topics[i - 1].id] || 0) > 0 || (prog.stars[sec.topics[i].id] || 0) > 0);

  function stopAll() {
    window.clearTimeout(timer.current);
    lock.current = false;
    hush();
  }
  function goMap() { stopAll(); setRun(null); setView("map"); }
  function goHome() { stopAll(); setRun(null); setView("home"); }

  /** Cambia de niño: carga su progreso. */
  function choosePlayer(id: string) {
    stopAll();
    const p = profiles.list.find((x) => x.id === id);
    setProfiles((s) => ({ ...s, current: id }));
    setProg(loadProgress(id));
    setView("home");
    if (p) void speak([`@${guideOf(p.kid)}/otravez`]);
  }

  // Botón "atrás" de Android: de la partida al mapa, del mapa al inicio; en el inicio, sale.
  const viewRef = useRef(view);
  viewRef.current = view;
  const famRef = useRef(family);
  famRef.current = family;
  const profilesRef = useRef(profiles);
  profilesRef.current = profiles;
  useEffect(() => {
    setBackHandler(() => {
      if (famRef.current) { setFamily(false); return true; }
      const v = viewRef.current;
      if (v === "play" || v === "end" || v === "learn" || v === "rush") { goMap(); return true; }
      if (v === "map" || v === "album" || v === "numi") { goHome(); return true; }
      if ((v === "welcome" || v === "who") && profilesRef.current.list.length) { setView("home"); return true; }
      return false;
    });
    return () => setBackHandler(null);
  }, []);

  function ask(base: Omit<Run, "q" | "miss" | "hint" | "bad" | "good">, before: Array<string | null>) {
    if (!sec) return;
    const q = sec.gen[sec.topics[base.t].id]();
    setRun({ ...base, q, miss: false, hint: false, bad: [], good: null });
    setBubble(base.n === 0 ? "¡Vamos! Toca la respuesta correcta." : "Tú puedes.");
    void speak([...before, q.say]);
  }

  function start(i: number) {
    stopAll();
    setEnd(null);
    // La guía da ánimo al empezar la isla.
    ask({ t: i, n: 0, ok: 0, res: [] }, [`@${guide}/vamos${1 + Math.floor(Math.random() * 3)}`]);
    setView("play");
  }

  function openIsland(i: number) {
    if (!unlocked(i)) { sLocked(); return; }
    sTap();
    // Las tablas: primero el repaso de la tabla (salvo «Todas mezcladas»).
    if (secId === "tab" && sec?.topics[i].id !== "tmix") { stopAll(); setLearnT(i); setView("learn"); void speak([`@${guide}/tabla`]); return; }
    start(i);
  }

  function finish(r: Run, before: Array<string | null>) {
    if (!sec) return;
    const N = sec.N, t = sec.topics[r.t];
    const s = r.ok === N ? 3 : r.ok >= Math.ceil(N * 0.7) ? 2 : 1;
    const newSticker = s === 3 && !prog.stickers.includes(t.id);
    const stars = { ...prog.stars, [t.id]: Math.max(prog.stars[t.id] || 0, s) };
    const after = Object.values(stars).reduce((a, b) => a + b, 0);
    const lv = numiLevel(after), grew = lv.n > prog.numiSeen;
    setProg((p) => ({ ...p, stars, stickers: newSticker ? [...p.stickers, t.id] : p.stickers, numiSeen: Math.max(p.numiSeen, lv.n) }));
    const title = s === 3 ? "¡Perfecto!" : s === 2 ? "¡Muy bien!" : "¡Isla superada!";
    setEnd({
      stars: s, title, t: r.t,
      text: `${r.ok} de ${N} a la primera en ${t.name}.` + (s < 3 ? " Juega otra vez para ganar más estrellas." : ""),
      sticker: newSticker ? stickerOf(t.id) : undefined,
      level: grew ? lv.name : undefined,
    });
    setView("end");
    sWin();
    void speak([
      ...before,
      `${title} Ganaste ${s} ${s === 1 ? "estrella" : "estrellas"}.`,
      s === 3 ? `@${guide}/fin3` : `@${guide}/fin`,
      newSticker ? `@${guide}/estampa` : null,
      grew ? `@${guide}/numi` : null,
    ]);
  }

  function answer(v: string) {
    if (!run || !sec || lock.current || run.bad.includes(v)) return;
    const q = run.q, tid = sec.topics[run.t].id;
    const st = { ...(prog.stats[tid] ?? { ok: 0, tot: 0 }) };
    if (v === q.ans) {
      const first = !run.miss;
      if (first) { st.ok++; st.tot++; }
      const done: Run = { ...run, ok: run.ok + (first ? 1 : 0), res: [...run.res, first], good: v };
      setRun(done);
      setProg((p) => ({ ...p, stats: { ...p.stats, [tid]: st } }));
      sOk();
      setJump((j) => j + 1);
      const w = pick(PRAISE);
      setBubble(w + (q.eq ? ` ${q.eq.replace("?", q.ans)}` : "") + (q.after ? ` ${q.after}` : ""));
      // En Preescolar la felicitación se oye junto con la pregunta siguiente; a veces la dice la guía.
      const cheer = Math.random() < 0.4 ? `@${guide}/bien${1 + Math.floor(Math.random() * 3)}` : w;
      const said = pre ? [cheer, q.after ? `${q.afterSay ?? q.after}.` : null] : [];
      lock.current = true;
      timer.current = window.setTimeout(() => {
        lock.current = false;
        const n = done.n + 1;
        if (n < sec.N) ask({ t: done.t, n, ok: done.ok, res: done.res }, said);
        else finish(done, said);
      }, pre ? 1200 : 1100);
    } else {
      if (!run.miss) st.tot++;
      setProg((p) => ({ ...p, stats: { ...p.stats, [tid]: st } }));
      setRun({ ...run, miss: true, bad: [...run.bad, v], hint: run.hint || !!q.hid });
      sNo();
      setBubble("Casi. " + q.tip);
      void speak([`@${guide}/casi${run.miss ? 2 : 1}`, q.tipSay ?? q.tip]);
    }
  }

  const pickSection = (s: SectionId) => { sTap(); setProg((p) => ({ ...p, sec: s })); setView("map"); void speak([`@${guide}/elige`]); };
  const pool = sec ? sec.topics.map((_, i) => i).filter((i) => unlocked(i)) : [];
  const inPlay = view === "play" || view === "rush";

  return (
    <>
      <SvgDefs />
      {splash && <JJStudioIntro onDone={() => setSplash(false)} />}
      {family && (
        <Family
          profiles={profiles.list}
          current={profile}
          prog={prog}
          onClose={() => setFamily(false)}
          onOpenAll={(open) => setProg((p) => ({ ...p, open }))}
          onReset={() => setProg((p) => ({ ...p, stars: {}, stats: {}, stickers: [], best: {}, numiSeen: 0 }))}
          onRename={(id, name) => setProfiles((s) => ({ ...s, list: s.list.map((x) => (x.id === id ? { ...x, name } : x)) }))}
          onDelete={(id) => {
            const s = removeProfile(profiles, id);
            setProfiles(s);
            setProg(loadProgress(s.current));
            if (!s.list.length) { setFamily(false); setView("welcome"); }
          }}
          onAdd={() => { setFamily(false); stopAll(); setView("welcome"); }}
          onNewVersion={setUpdate}
        />
      )}
      {view !== "welcome" && view !== "who" && (
        <header className={inPlay ? "slim" : ""}>
          <button type="button" className="brand" onClick={() => { sTap(); setFamily(true); }} aria-label="Numilandia: para familias y docentes">
            <NumiGrow stars={total} />
            <h1>Numilandia</h1>
          </button>
          {profile && !inPlay && (
            <button type="button" className="me" onClick={() => { sTap(); stopAll(); setView("who"); }} aria-label={`Jugando: ${profile.name}. Cambiar de jugador`}>
              <Guide who={guide} />
              <span>{profile.name}</span>
            </button>
          )}
          <div className="tot" title="Estrellas ganadas">
            <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#st" fill="#ffc21a" stroke="#e59a00" /></svg>
            <span>{total}</span>
          </div>
        </header>
      )}
      <main key={view} className="view-in">
        {view === "welcome" && (
          <Welcome
            onCancel={profiles.list.length ? () => setView(profiles.list.length > 1 ? "who" : "home") : undefined}
            onDone={({ kid, age, name }) => {
              const s = addProfile(profiles, { kid, age, name });
              setProfiles(s);
              const p = loadProgress(s.current);
              // Empieza en el apartado de su edad.
              setProg({ ...p, sec: p.sec ?? (age <= 5 ? "pre" : "pri") });
              setView("home");
            }}
          />
        )}
        {view === "who" && (
          <Who profiles={profiles.list} current={pid} onPick={(id) => { sTap(); choosePlayer(id); }} onAdd={() => { sTap(); setView("welcome"); }} />
        )}
        {view === "home" && update && (!later || upStep.step !== "idle") && (
          <UpdateBanner latest={update} onLater={() => { snooze(update); setLater(true); }} />
        )}
        {view === "home" && profile && (
          <Home
            profile={profile}
            guide={guide}
            stars={total}
            stickers={prog.stickers.length}
            onPick={pickSection}
            onAlbum={() => { sTap(); setView("album"); void speak([`@${guide}/album`]); }}
            onNumi={() => { sTap(); stopAll(); setView("numi"); }}
          />
        )}
        {view === "album" && <Album have={prog.stickers} onBack={goHome} />}
        {view === "numi" && <NumiScreen stars={total} onBack={goHome} />}
        {view === "map" && sec && secId && (
          <MapView
            secId={secId} sec={sec} stars={prog.stars} unlocked={unlocked} onOpen={openIsland} onChange={goHome}
            group={GROUPS.find((g) => g.includes(secId)) ?? [secId]}
            best={prog.best[secId] ?? 0}
            onRush={() => { sTap(); stopAll(); setView("rush"); }}
            onSection={(s: SectionId) => { sTap(); setProg((p) => ({ ...p, sec: s })); window.scrollTo({ top: 0 }); }}
          />
        )}
        {view === "rush" && sec && secId && (
          <Rush
            sec={sec} pool={pool.length ? pool : [0]} guide={guide} best={prog.best[secId] ?? 0} pre={pre}
            onDone={(score) => setProg((p) => ({ ...p, best: { ...p.best, [secId]: Math.max(p.best[secId] ?? 0, score) } }))}
            onExit={goMap}
          />
        )}
        {view === "learn" && sec && secId === "tab" && (
          <Learn n={Number(sec.topics[learnT].id.slice(1))} guide={guide} onPractice={() => start(learnT)} onBack={goMap} />
        )}
        {view === "play" && sec && run && (
          <Play
            run={run}
            title={sec.topics[run.t].name}
            total={sec.N}
            pre={pre}
            bubble={bubble}
            jump={jump}
            guide={guide}
            speaking={voice.speaking}
            note={voice.note}
            onAnswer={answer}
            onBack={goMap}
            onHint={() => { setRun({ ...run, hint: true }); setBubble(run.q.tip); void speak([run.q.tipSay ?? run.q.tip]); }}
            onListen={() => (isSpeaking() ? hush() : void speak([run.q.say]))}
            onRepeat={() => void speak([run.q.say])}
          />
        )}
        {view === "end" && sec && end && (
          <End
            {...end}
            guide={guide}
            hasNext={end.t < sec.topics.length - 1}
            onAgain={() => start(end.t)}
            onMap={goMap}
            onNext={() => start(end.t + 1)}
          />
        )}
      </main>
    </>
  );
}
