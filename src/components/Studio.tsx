"use client";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import dynamic from "next/dynamic";
import {
  Sun,
  Moon,
  Mouse,
  Maximize,
  Minimize,
  MapPin,
  AudioLines,
  VolumeOff,
  MoveHorizontal,
  ArrowUpRight,
  Menu,
  Hand,
} from "lucide-react";
import { objects, type Section } from "@/content";
import gsap from "gsap";
import Panel from "./Panel";
const World = dynamic(() => import("./World"), { ssr: false });
class RenderBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
const pct = (x: number) => x / 15 + "%";
function Time() {
  const [time, set] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Dhaka",
    });
    const tick = () => set(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 5000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="location">
      <MapPin size={17} strokeWidth={1.8} />
      <span>Dhaka, Bangladesh</span>
      <i />
      <time>{time}</time>
    </div>
  );
}
function useAmbience() {
  const [playing, set] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void ctx.current?.close();
    },
    [],
  );
  async function toggle() {
    if (!ctx.current) {
      const engine = new AudioContext();
      ctx.current = engine;
      const buf = engine.createBuffer(
        2,
        engine.sampleRate * 8,
        engine.sampleRate,
      );
      for (let i = 0; i < 2; i++) {
        const data = buf.getChannelData(i);
        let prev = 0;
        for (let n = 0; n < data.length; n++) {
          prev = 0.989 * prev + 0.018 * (Math.random() * 2 - 1);
          data[n] = prev * 0.4 + 0.005 * (Math.random() * 2 - 1);
        }
      }
      const source = engine.createBufferSource();
      const filter = engine.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1150;
      source.buffer = buf;
      source.loop = true;
      source.connect(filter).connect(engine.destination);
      source.start();
    }
    if (playing) await ctx.current.suspend();
    else await ctx.current.resume();
    set(ctx.current.state === "running");
  }
  return { playing, toggle };
}
function drawingMode() {
  const net = (navigator as Navigator & { connection?: { saveData?: boolean } })
    .connection;
  if (net?.saveData || !window.WebGL2RenderingContext || !window.WebAssembly)
    return false;
  try {
    const ctx = document.createElement("canvas").getContext("webgl2");
    ctx?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!ctx;
  } catch {
    return false;
  }
}
export default function Studio({ cv }: { cv: boolean }) {
  const [section, open] = useState<Section | null>(null),
    [day, setDay] = useState(false);
  const [world, setWorld] = useState(false),
    [ready, setReady] = useState(false);
  const [compact, small] = useState(false),
    [reduced, reduce] = useState(false);
  const [full, setFull] = useState(false),
    [canFull, setCanFull] = useState(false);
  const [start, begin] = useState(0),
    [guided, hints] = useState(false);
  const [hovered, hover] = useState("");
  const [loaded, setLoaded] = useState(false),
    [decoded, setDecoded] = useState(false);
  const main = useRef<HTMLElement>(null),
    pan = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const { playing, toggle } = useAmbience();
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!section && opener.current) {
      const target = opener.current;
      opener.current = null;
      const timer = setTimeout(
        () => target.focus({ preventScroll: true }),
        reduced ? 1 : 255,
      );
      return () => clearTimeout(timer);
    }
  }, [section, reduced]);
  const fail = useCallback(() => {
    setReady(false);
    setWorld(false);
  }, []);
  const show = useCallback(() => setReady(true), []);
  useEffect(() => {
    const detect = () => {
      small(
        innerWidth <= 820 ||
          (matchMedia("(pointer:coarse)").matches && innerWidth < 1150),
      );
      if (pan.current)
        pan.current.scrollLeft = matchMedia("(max-aspect-ratio:11/10)").matches
          ? (pan.current.scrollWidth - pan.current.clientWidth) / 2
          : 0;
    };
    detect();
    window.addEventListener("resize", detect);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const handle = () => reduce(motion.matches);
    handle();
    motion.addEventListener("change", handle);
    setCanFull(!!document.fullscreenEnabled);
    const check = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", check);
    if (drawingMode()) setWorld(true);
    return () => {
      window.removeEventListener("resize", detect);
      motion.removeEventListener("change", handle);
      document.removeEventListener("fullscreenchange", check);
    };
  }, []);
  useEffect(() => {
    const img = new Image();
    img.src = "/studio/night" + (innerWidth < 821 ? "-small" : "") + ".webp";
    let done = false;
    const reveal = () => {
      if (done) return;
      done = true;
      setDecoded(true);
    };
    img.decode().then(reveal, reveal);
    const fallback = setTimeout(reveal, 2300);
    return () => {
      done = true;
      clearTimeout(fallback);
    };
  }, []);
  useEffect(() => {
    if (!decoded || loaded) return;
    const launch = () => {
      setLoaded(true);
      begin(performance.now());
    };
    if (!world || ready || reduced) {
      launch();
      return;
    }
    const timer = setTimeout(launch, 460);
    return () => clearTimeout(timer);
  }, [decoded, loaded, ready, world, reduced]);
  useEffect(() => {
    if (!start || reduced || !stage.current) return;
    // Use the same clock for the physical camera, fallback and DOM, even on slow GPUs.
    let frame = 0;
    const ctx = gsap.context(() => {
      const sequence = gsap
        .timeline({ paused: true })
        .fromTo(
          ".photo",
          { scale: 0.84 },
          { scale: 1, ease: "power3.out", duration: 1.95 },
          0,
        )
        .fromTo(
          ".lights",
          { opacity: 0.82 },
          { opacity: 0, duration: 1.02, ease: "power2.inOut" },
          0,
        )
        .fromTo(
          ".shutter",
          { scaleX: 1 },
          { scaleX: 0, duration: 1.15, ease: "power3.inOut" },
          0,
        )
        .fromTo(".wake", { opacity: 1 }, { opacity: 0, duration: 0.53 }, 0.51)
        .fromTo(
          ".intro > *",
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: "power2.out",
          },
          0.8,
        )
        .fromTo(
          ".markers,.instruction",
          { opacity: 0 },
          { opacity: 1, duration: 0.5, clearProps: "opacity" },
          1.21,
        );
      function advance() {
        const elapsed = (performance.now() - start) / 1000;
        sequence.time(elapsed);
        if (elapsed < sequence.duration())
          frame = requestAnimationFrame(advance);
      }
      advance();
    }, main);
    return () => {
      cancelAnimationFrame(frame);
      ctx.revert();
    };
  }, [start, reduced]);
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setCanFull(false);
    }
  }
  const selected = objects.find((o) => o.id === section);
  const isFocused = !!selected;
  const mutedLabel = playing ? "Mute studio ambience" : "Play studio ambience";
  function go(id: Section | null) {
    if (!section && id) opener.current = document.activeElement as HTMLElement;
    hover("");
    hints(false);
    open(id);
  }
  const mainClass = [
    "studio",
    day ? "day" : "night",
    loaded ? "loaded" : "loading",
    ready ? "gpu" : "flat",
    isFocused ? "focused" : "",
    section ? "in-panel" : "",
    guided ? "guided" : "",
  ].join(" ");
  return (
    <main
      className={mainClass}
      ref={main}
      aria-label="Sifat Ahmed’s interactive studio"
    >
      <button className="skip" onClick={() => go("menu")}>
        Skip to navigation
      </button>
      {!loaded && (
        <div className="loader" role="status">
          <div />
          Entering the studio
        </div>
      )}
      <div className="pan" ref={pan}>
        <div className="stage" ref={stage}>
          <div
            className="fallback"
            style={{
              transformOrigin: selected
                ? pct(selected.x) + " " + selected.y / 10 + "%"
                : "center",
            }}
          >
            <div className="photo">
              <div className="dayframe" />
            </div>
            <div className="wake monitor" />
            <div className="wake laptop" />
          </div>
          {world && (
            <div className="world" aria-hidden="true">
              <RenderBoundary onFailure={fail}>
                <World
                  active={section}
                  day={day}
                  reduced={reduced}
                  compact={compact}
                  started={start}
                  ready={show}
                  failed={fail}
                />
              </RenderBoundary>
            </div>
          )}
          <div className="lighting" aria-hidden="true">
            <div className="bulb" />
            <div className="neon" />
            <div className="blink" />
          </div>
          <div className="lights" />
          <div className="shutter left" />
          <div className="shutter right" />
          <div className="intro">
            <h1>
              <span>Hello, I'm </span>Sifat Ahmed
              <span className="period">.</span>
            </h1>
            <p>
              I build software, intelligent systems
              <br />
              and open-source infrastructure.
            </p>
          </div>
          <div className="markers">
            {objects.map((o) => (
              <button
                key={o.id}
                aria-label={o.label + " — " + o.item}
                data-point={o.id}
                className={
                  "hotspot " + o.id + (hovered === o.id ? " over" : "")
                }
                style={
                  {
                    left: pct(o.id === "projects" ? 750 : o.x),
                    top: (o.id === "projects" ? 380 : o.y) / 10 + "%",
                    width: pct(o.w),
                    height: o.h / 10 + "%",
                    "--mx": o.id === "projects" ? "83%" : "50%",
                    "--my": o.id === "projects" ? "68%" : "50%",
                  } as CSSProperties
                }
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") hover(o.id);
                }}
                onPointerLeave={() => hover("")}
                onClick={() => go(o.id)}
              >
                <span className="hot">
                  <b />
                  <span className="tag">
                    {o.label}
                    <ArrowUpRight size={13} />
                  </span>
                </span>
              </button>
            ))}
            <button
              className="secondary lamp"
              onClick={() => setDay(!day)}
              aria-label={"Desk lamp — switch to " + (day ? "night" : "day")}
              title={day ? "Night mode" : "Day mode"}
            />
            <button
              className="secondary headset"
              onClick={toggle}
              aria-label={mutedLabel + " on headphones"}
              title={mutedLabel}
            />
          </div>
        </div>
      </div>
      <div className="vignette" />
      <header>
        <div className="brand">
          <svg
            width="46"
            height="37"
            viewBox="0 0 55 40"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M35 4H17C9 4 4 16.5 14 18.5L21 20C30 22 24 35 16 35H2M21 35L39 4L52 35H34"
              stroke="currentColor"
              strokeWidth="5.7"
              strokeLinejoin="round"
            />
          </svg>
          <span>Sifat Ahmed</span>
        </div>
        <div className="controls">
          <div
            className="modes glass"
            role="group"
            aria-label="Studio lighting"
          >
            <button
              aria-pressed={day}
              onClick={() => setDay(true)}
              aria-label="Day mode"
              title="Day mode"
            >
              <Sun />
            </button>
            <button
              aria-pressed={!day}
              onClick={() => setDay(false)}
              aria-label="Night mode"
              title="Night mode"
            >
              <Moon fill={!day ? "currentColor" : "none"} />
            </button>
          </div>
          <button
            className="menu glass"
            aria-haspopup="dialog"
            onClick={() => go("menu")}
          >
            <Menu />
            Menu
          </button>
        </div>
      </header>
      <div className="hud">
        <Time />
        <button
          className="instruction glass"
          onClick={() => hints(!guided)}
          aria-pressed={guided}
        >
          <Mouse size={18} className="desktop" />
          <Hand size={18} className="touch" />
          <span>
            {guided ? (
              "Hide object names"
            ) : (
              <>
                <span className="desktop">Click</span>
                <span className="touch">Tap</span> an object to explore
              </>
            )}
          </span>
        </button>
        <div className="tools">
          <button
            className="glass round"
            title={mutedLabel}
            aria-label={mutedLabel}
            aria-pressed={playing}
            onClick={toggle}
          >
            {playing ? <AudioLines /> : <VolumeOff />}
          </button>
          {canFull && (
            <button
              className="glass round"
              onClick={fullscreen}
              title={full ? "Exit fullscreen" : "Fullscreen"}
              aria-label={full ? "Exit fullscreen" : "Fullscreen"}
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          )}
        </div>
      </div>
      <div className="drag">
        <MoveHorizontal size={19} />
        Swipe to look around
      </div>
      <nav aria-label="Studio shortcuts" className="shortcuts">
        {objects.map((o) => (
          <button key={o.id} onClick={() => go(o.id)}>
            {o.label}
          </button>
        ))}
      </nav>
      {section && <Panel key={section} section={section} go={go} cv={cv} />}
    </main>
  );
}
