import { useEffect, useRef, useState } from "react";
import { About } from "../components/About";
import { End } from "../components/End";
import { JJStudioIntro } from "../components/JJStudio";
import { Learn } from "../components/Learn";
import { Home } from "../components/Home";
import { MapView } from "../components/MapView";
import { Parents } from "../components/Parents";
import { UpdateBanner } from "../components/UpdateBanner";
import { Play, type Run } from "../components/Play";
import { Numi, SvgDefs } from "../helpers/drawings";
import { loadProgress, saveProgress, type Progress } from "../helpers/progress";
import { PRAISE, pick, SECTIONS, type SectionId } from "../helpers/questions";
import { setBackHandler } from "./nativeShell";
import { sLocked, sNo, sOk, sTap, sWin } from "./sound";
import { autoCheckForUpdate, snooze, snoozed } from "./updates";
import { pendingUpdate, useUpdateStep } from "./inAppUpdate";
import { hush, isSpeaking, onVoice, speak } from "./voice";

type View = "home" | "map" | "learn" | "play" | "end";
interface EndInfo { stars: number; title: string; text: string; t: number }

export default function App() {
  const [prog, setProg] = useState<Progress>(loadProgress);
  const [view, setView] = useState<View>("home");
  const [run, setRun] = useState<Run | null>(null);
  const [end, setEnd] = useState<EndInfo | null>(null);
  const [bubble, setBubble] = useState("");
  const [jump, setJump] = useState(0);
  const [voice, setVoice] = useState({ speaking: false, note: "" });
  const [update, setUpdate] = useState<number | null>(null);
  const [later, setLater] = useState(false);
  const [splash, setSplash] = useState(true);
  const [about, setAbout] = useState(false);
  const [learnT, setLearnT] = useState(0);
  const lock = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => { saveProgress(prog); }, [prog]);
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
  const pre = secId === "pre";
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

  function goMap() {
    stopAll();
    setRun(null);
    setView("map");
  }

  function goHome() {
    stopAll();
    setRun(null);
    setView("home");
  }

  // Botón "atrás" de Android: de la partida al mapa, del mapa al inicio; en el inicio, sale.
  const viewRef = useRef(view);
  viewRef.current = view;
  const aboutRef = useRef(about);
  aboutRef.current = about;
  useEffect(() => {
    setBackHandler(() => {
      if (aboutRef.current) { setAbout(false); return true; }
      const v = viewRef.current;
      if (v === "play" || v === "end" || v === "learn") { goMap(); return true; }
      if (v === "map") { goHome(); return true; }
      return false;
    });
    return () => setBackHandler(null);
  }, []);

  function ask(base: Omit<Run, "q" | "miss" | "hint" | "bad" | "good">, before: string | null) {
    if (!sec) return;
    const q = sec.gen[sec.topics[base.t].id]();
    setRun({ ...base, q, miss: false, hint: false, bad: [], good: null });
    setBubble(base.n === 0 ? "¡Vamos! Toca la respuesta correcta." : "Tú puedes.");
    void speak([before, q.say]);
  }

  function start(i: number) {
    stopAll();
    setEnd(null);
    ask({ t: i, n: 0, ok: 0, res: [] }, null);
    setView("play");
  }

  function openIsland(i: number) {
    if (!unlocked(i)) { sLocked(); return; }
    sTap();
    // Las tablas: primero el repaso de la tabla (salvo «Todas mezcladas»).
    if (secId === "tab" && sec?.topics[i].id !== "tmix") { stopAll(); setLearnT(i); setView("learn"); return; }
    start(i);
  }

  function finish(r: Run, before: string | null) {
    if (!sec) return;
    const N = sec.N, t = sec.topics[r.t];
    const s = r.ok === N ? 3 : r.ok >= Math.ceil(N * 0.7) ? 2 : 1;
    setProg((p) => ({ ...p, stars: { ...p.stars, [t.id]: Math.max(p.stars[t.id] || 0, s) } }));
    const title = s === 3 ? "¡Perfecto!" : s === 2 ? "¡Muy bien!" : "¡Isla superada!";
    setEnd({ stars: s, title, t: r.t, text: `${r.ok} de ${N} a la primera en ${t.name}.` + (s < 3 ? " Juega otra vez para ganar más estrellas." : "") });
    setView("end");
    sWin();
    void speak([before, `${title} Ganaste ${s} ${s === 1 ? "estrella" : "estrellas"}.`]);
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
      // En Preescolar la felicitación se oye junto con la pregunta siguiente.
      const said = pre ? w + (q.after ? ` ${q.afterSay ?? q.after}.` : "") : null;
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
      void speak(["Casi. " + (q.tipSay ?? q.tip)]);
    }
  }

  return (
    <>
      <SvgDefs />
      {splash && <JJStudioIntro onDone={() => setSplash(false)} />}
      {about && <About onClose={() => setAbout(false)} />}
      <header>
        <button type="button" className="brand" onClick={() => { sTap(); setAbout(true); }} aria-label="Acerca de Numilandia">
          <Numi />
          <h1>Numilandia</h1>
        </button>
        <div className="tot" title="Estrellas ganadas">
          <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#st" fill="#ffc21a" stroke="#e59a00" /></svg>
          <span>{total}</span>
        </div>
      </header>
      <main>
        {view === "home" && update && (!later || upStep.step !== "idle") && (
          <UpdateBanner
            latest={update}
            onLater={() => { snooze(update); setLater(true); }}
          />
        )}
        {view === "home" && (
          <Home onPick={(s: SectionId) => { sTap(); setProg((p) => ({ ...p, sec: s })); setView("map"); }} />
        )}
        {view === "map" && sec && secId && (
          <MapView secId={secId} sec={sec} stars={prog.stars} unlocked={unlocked} onOpen={openIsland} onChange={goHome}
            onSection={(s: SectionId) => { sTap(); setProg((p) => ({ ...p, sec: s })); window.scrollTo({ top: 0 }); }} />
        )}
        {view === "learn" && sec && secId === "tab" && (
          <Learn n={Number(sec.topics[learnT].id.slice(1))} onPractice={() => start(learnT)} onBack={goMap} />
        )}
        {view === "play" && sec && run && (
          <Play
            run={run}
            title={sec.topics[run.t].name}
            total={sec.N}
            pre={pre}
            bubble={bubble}
            jump={jump}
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
            hasNext={end.t < sec.topics.length - 1}
            onAgain={() => start(end.t)}
            onMap={goMap}
            onNext={() => start(end.t + 1)}
          />
        )}
        {(view === "home" || view === "map") && (
          <Parents
            stats={prog.stats}
            open={prog.open}
            onOpenAll={(open) => setProg((p) => ({ ...p, open }))}
            onReset={() => setProg((p) => ({ ...p, stars: {}, stats: {} }))}
            onNewVersion={setUpdate}
          />
        )}
      </main>
    </>
  );
}
