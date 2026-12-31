"use client";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Cloud,
  Laptop,
  Map as MapIcon,
  Monitor,
  Smartphone,
  Terminal as Term,
  NotebookPen,
  Coffee,
  Copy,
  Download,
  Server,
  Layers,
  GitBranch,
  Home,
  Box,
} from "lucide-react";
import {
  objects,
  github,
  email,
  articles,
  projects,
  type Section,
} from "@/content";
import "./panel.css";
type Go = (s: Section | null) => void;
const labels = {
  about: "About me",
  projects: "Projects",
  menu: "Explore the studio",
  terminal: "Terminal",
  server: "Home lab",
  syncora: "Syncora",
  coffee: "Coffee break",
  roadmap: "Roadmap",
  notes: "Field notes",
  contact: "Get in touch",
};
const icons = {
  about: Laptop,
  projects: Monitor,
  terminal: Term,
  server: Server,
  syncora: Smartphone,
  coffee: Coffee,
  roadmap: MapIcon,
  notes: NotebookPen,
  contact: Mail,
  menu: Home,
};
function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="action" target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={16} />
    </a>
  );
}
function About({ cv, go }: { cv: boolean; go: Go }) {
  return (
    <>
      <div className="bio">
        <img alt="Sifat Ahmed" src="/art/portrait.webp" />
        <div>
          <h3>Sifat Ahmed</h3>
          <p>
            Independent software developer
            <br />
            Bangladesh
          </p>
        </div>
      </div>
      <p>
        I’m a self-taught developer and open-source creator. I build software
        for people who work together, experiment with language models for Bangla
        and run the infrastructure behind my projects.
      </p>
      <h3>How I got here</h3>
      <p>
        Building communication tools drew me into the work behind the screen. A
        chat app needs reliable message delivery. A growing collection of
        services needs a way to deploy updates and recover from failures. That’s
        where Sifat Cloud came from.
      </p>
      <p>
        My work on CogNova brought another question to the desk. How much can a
        language model do in Bangla on a machine I can run myself?
      </p>
      <h3>How I work</h3>
      <p>
        I start with a small problem I can reproduce, build a working version,
        and test it on real hardware. I like to share enough of the process for
        someone else to pick it up.
      </p>
      <div className="actions">
        {cv && (
          <a className="action" download href="/Sifat-Ahmed-CV.pdf">
            <Download size={16} />
            Download CV
          </a>
        )}
        <External href={github}>GitHub</External>
        <button className="action" onClick={() => go("contact")}>
          Contact <Mail size={16} />
        </button>
      </div>
    </>
  );
}
function Contact() {
  const [message, set] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      set("Copied");
    } catch {
      set("Select the address above to copy it.");
    }
  };
  return (
    <>
      <p className="lead">
        Want to talk about a project or compare notes on self-hosting? Send me
        an email.
      </p>
      <div className="email">
        <a href={"mailto:" + email}>{email}</a>
        <button onClick={copy} aria-label="Copy email">
          {message === "Copied" ? <Check /> : <Copy size={19} />}
        </button>
      </div>
      <div aria-live="polite" className="caption">
        {message}
      </div>
      <div className="actions">
        <External href={github}>GitHub</External>
        <External href="https://www.instagram.com/sifat.ahmed_/">
          Instagram
        </External>
      </div>
    </>
  );
}
function Project({ index, go }: { index: number; go: Go }) {
  const p = projects[index];
  return (
    <article>
      <div className="projectCover">
        <img
          src={"/screens/" + p.cover + ".webp"}
          alt={p.name + " interface"}
        />
      </div>
      <p className="lead">{p.intro}</p>
      <div className="stack">
        {p.stack.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <h3>The problem</h3>
      <p>{p.need}</p>
      <h3>How I built it</h3>
      <p>{p.design}</p>
      <h3>A design decision</h3>
      <p>{p.decision}</p>
      <div className="actions">
        <External href={p.url}>{p.link}</External>
        {index === 1 && (
          <button className="action" onClick={() => go("syncora")}>
            Try the demo <Smartphone size={16} />
          </button>
        )}
        {index === 0 && (
          <button className="action" onClick={() => go("server")}>
            Home lab <Server size={16} />
          </button>
        )}
      </div>
    </article>
  );
}
function Gallery({ pick }: { pick: (i: number) => void }) {
  return (
    <div className="gallery">
      {projects.map((p, i) => (
        <button key={p.name} onClick={() => pick(i)}>
          <div className={"preview screen" + i}>
            <img src={"/screens/" + p.cover + ".webp"} alt="" />
          </div>
          <span>
            <strong>{p.name}</strong>
            <ArrowUpRight size={19} />
          </span>
          <small>{p.field}</small>
        </button>
      ))}
    </div>
  );
}
const screens = [
  ["today", "Today", "See tasks, events and focus sessions in one place."],
  ["todo", "To-do", "Check the list and see what’s due next."],
  ["calendar", "Calendar", "Move from a deadline to the rest of the month."],
  ["focus", "Focus", "Set aside time for a single task."],
  ["chat", "Chats", "Return to your conversations."],
];
function Phone() {
  const [page, set] = useState(0);
  const touch = useRef(0);
  function turn(d: number) {
    set((i) => (i + d + screens.length) % screens.length);
  }
  const [file, title, info] = screens[page];
  return (
    <div className="demo">
      <p>A walkthrough of SyncAura, the public release of Syncora.</p>
      <div className="phoneRow">
        <button onClick={() => turn(-1)} aria-label="Previous screen">
          <ChevronLeft />
        </button>
        <div
          className="device"
          onTouchStart={(e) => {
            touch.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const dx = touch.current - e.changedTouches[0].clientX;
            if (Math.abs(dx) > 34) turn(Math.sign(dx));
          }}
        >
          <img
            key={file}
            src={"/screens/syncaura-" + file + ".webp"}
            alt={"SyncAura screenshot — " + title + ". " + info}
            draggable="false"
          />
          {page < 4 && (
            <>
              <button
                className="zone today"
                aria-label="Show today in app"
                onClick={() => set(0)}
              />
              <button
                className="zone todo"
                aria-label="Show tasks in app"
                onClick={() => set(1)}
              />
              <button
                className="zone cal"
                aria-label="Show calendar in app"
                onClick={() => set(2)}
              />
            </>
          )}
          {page === 0 && (
            <button
              className="zone focus"
              aria-label="Show focus in app"
              onClick={() => set(3)}
            />
          )}
          {page === 4 ? (
            <button
              className="zone chatBack"
              aria-label="Back to workspace preview"
              onClick={() => set(0)}
            />
          ) : (
            <>
              <button
                className="zone chat"
                aria-label="Open chats"
                onClick={() => set(4)}
              />
              <button
                className="zone workspace"
                aria-label="Open workspace"
                onClick={() => set(0)}
              />
            </>
          )}
        </div>
        <button onClick={() => turn(1)} aria-label="Next screen">
          <ChevronRight />
        </button>
      </div>
      <div className="tabs" role="group" aria-label="Preview screens">
        {screens.map((s, i) => (
          <button aria-pressed={page === i} key={s[0]} onClick={() => set(i)}>
            {s[1]}
          </button>
        ))}
      </div>
      <p className="description" aria-live="polite">
        {info}
      </p>
      <External href="https://app.syncaura.site/">Open the web app</External>
    </div>
  );
}
const layers = [
  [
    Cloud,
    "Sifat Cloud",
    "I use a single dashboard to manage applications, deployments, databases and backups. A Git push starts a build, then a health check decides when to send traffic to the new release.",
  ],
  [
    Layers,
    "Debian Linux",
    "Debian is the base for my self-hosted services. Keeping the host small makes it easier to track which packages and services a deployment actually needs.",
  ],
  [
    Box,
    "Docker",
    "Each application gets its own image and runtime dependencies. I keep long-lived data outside disposable containers so a new release can replace the application independently.",
  ],
  [
    GitBranch,
    "Networking",
    "A reverse proxy connects public hostnames to services on the local network. I check the upstream separately from the public address so I can tell whether a failure is in routing or in the app.",
  ],
  [
    Smartphone,
    "PocketNode",
    "An experiment on paper for reusing spare phones as workers. A controller would lend out short, restartable jobs. My first test would disconnect one worker halfway through a job and see if another could finish it without committing the same result twice.",
  ],
] as const;
function Lab() {
  const [part, show] = useState(0);
  return (
    <>
      <p className="lead">
        A small self-hosted lab for shipping software and trying out ideas on
        spare hardware.
      </p>
      <div className="layers">
        {layers.map(([Icon, name, copy], i) => (
          <section key={name}>
            <button
              onClick={() => show(part === i ? -1 : i)}
              aria-expanded={part === i}
            >
              <Icon size={20} />
              {name}
              <ChevronRight size={18} />
            </button>
            {part === i && (
              <div>
                <p>{copy}</p>
                {i === 0 && (
                  <External href={projects[0].url}>Sifat Cloud</External>
                )}
                {i === 4 && (
                  <External href={github + "/pocketlinux-m13"}>
                    Related work · PocketLinux
                  </External>
                )}
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
function Notes({ pick }: { pick: (i: number) => void }) {
  return (
    <>
      <p>Short reads from experiments in the lab.</p>
      <div className="notesList">
        {articles.map((a, i) => (
          <button key={a.title} onClick={() => pick(i)}>
            <small>{a.category}</small>
            <span>
              {a.title}
              <ArrowRight size={18} />
            </span>
            <p>{a.lead}</p>
          </button>
        ))}
      </div>
    </>
  );
}
function Article({ index }: { index: number }) {
  const a = articles[index];
  return (
    <article>
      <p className="lead">{a.lead}</p>
      {a.body.map(([head, p]) => (
        <section key={head}>
          <h3>{head}</h3>
          <p>{p}</p>
        </section>
      ))}
      <External href={a.url}>{a.resource}</External>
    </article>
  );
}
function Roadmap({ go }: { go: Go }) {
  return (
    <>
      <p className="lead">What’s on my desk and what I want to try next.</p>
      <div className="timeline">
        <h3>In progress</h3>
        <button onClick={() => go("projects")}>
          <b>
            CogNova <ArrowUpRight />
          </b>
          <span>
            Compare local models on the same Bangla, English and code prompts.
          </span>
        </button>
        <button onClick={() => go("server")}>
          <b>
            Sifat Cloud <ArrowUpRight />
          </b>
          <span>
            Improve deployment visibility across self-hosted services.
          </span>
        </button>
        <h3>Up next</h3>
        <button onClick={() => go("notes")}>
          <b>
            Deployment logs <ArrowUpRight />
          </b>
          <span>Make it easier to trace requests across a failed release.</span>
        </button>
        <button onClick={() => go("server")}>
          <b>
            PocketNode <ArrowUpRight />
          </b>
          <span>Test what happens when a spare phone drops out of a job.</span>
        </button>
      </div>
    </>
  );
}
const responses = new Map<string, ReactNode>([
  [
    "help",
    "Available commands\nhelp     List commands\nabout    Meet Sifat\nskills   Tools and languages\nprojects Selected work\ngithub   Open-source profile\ncontact  Email address\nclear    Clear the terminal",
  ],
  [
    "about",
    "Sifat Ahmed · Independent developer and open-source creator based in Bangladesh.",
  ],
  [
    "skills",
    "TypeScript, React, Next.js, React Native\nPython, PyTorch, local inference\nDebian Linux, Docker, PostgreSQL, Redis",
  ],
  ["projects", projects.map((p) => p.name + " — " + p.field).join("\n")],
  [
    "github",
    <a key="github" target="_blank" rel="noopener noreferrer" href={github}>
      {github} ↗
    </a>,
  ],
  [
    "contact",
    <a key="email" href={"mailto:" + email}>
      {email} ↗
    </a>,
  ],
]);
function Terminal() {
  const [input, set] = useState(""),
    [lines, log] = useState<string[]>([]),
    [intro, welcome] = useState(true);
  const field = useRef<HTMLInputElement>(null),
    end = useRef<HTMLDivElement>(null);
  const history = useRef<string[]>([]),
    cursor = useRef(0);
  useEffect(() => {
    field.current?.focus();
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);
  function execute(raw: string) {
    const cmd = raw.trim().toLowerCase();
    set("");
    if (!cmd) return;
    history.current = [...history.current, cmd].slice(-60);
    cursor.current = history.current.length;
    if (cmd === "clear") {
      log([]);
      welcome(false);
    } else log((items) => [...items, cmd].slice(-60));
    field.current?.focus();
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    execute(input);
  }
  return (
    <div className="shell">
      <div className="console" onClick={() => field.current?.focus()}>
        <div role="log" aria-label="Terminal output">
          {intro && (
            <p>
              Welcome to Sifat’s studio.
              <br />
              Type <em>help</em> to list commands.
            </p>
          )}
          {lines.map((cmd, i) => (
            <div key={i}>
              <div>
                <em>sifat@studio ~ $</em> {cmd}
              </div>
              <p>
                {responses.get(cmd) ??
                  "Unknown command. Type help to see the list."}
              </p>
            </div>
          ))}
        </div>
        <form onSubmit={submit}>
          <label htmlFor="command">sifat@studio ~ $</label>
          <input
            id="command"
            aria-label="Terminal command"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            value={input}
            ref={field}
            maxLength={100}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                cursor.current = Math.min(
                  history.current.length,
                  Math.max(0, cursor.current + (e.key === "ArrowUp" ? -1 : 1)),
                );
                set(history.current[cursor.current] ?? "");
              }
            }}
          />
        </form>
        <div ref={end} />
      </div>
      <div className="commands">
        {[...responses.keys(), "clear"].map((key) => (
          <button key={key} onClick={() => execute(key)}>
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}
function MenuList({ go }: { go: Go }) {
  return (
    <nav className="direct" aria-label="Portfolio navigation">
      {[
        ...objects,
        { id: "contact" as const, label: "Contact", item: "Email & profiles" },
      ].map((o) => {
        const Icon = icons[o.id];
        return (
          <button key={o.id} onClick={() => go(o.id)}>
            <Icon size={21} />
            <strong>{o.label}</strong>
            <span>{o.item}</span>
            <ArrowUpRight size={16} />
          </button>
        );
      })}
    </nav>
  );
}
export default function Panel({
  section,
  go,
  cv,
}: {
  section: Section;
  go: Go;
  cv: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    body = useRef<HTMLDivElement>(null);
  const [index, pick] = useState(-1);
  const object = objects.find((o) => o.id === section);
  const Icon = icons[section];
  const close = () => go(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    if (section === "terminal") dialog.current?.querySelector("input")?.focus();
    else
      dialog.current
        ?.querySelector<HTMLButtonElement>(".close")
        ?.focus({ preventScroll: true });
  }, [section, index]);
  const detail = section === "projects" ? projects[index] : undefined;
  const article = section === "notes" ? articles[index] : undefined;
  const back = () => {
    if (index >= 0) pick(-1);
    else go("menu");
  };
  const name = detail?.name || article?.title || labels[section];
  return (
    <dialog
      ref={dialog}
      className={
        "drawer " +
        (object && object.x > 970 ? "on-left " : "") +
        "panel-" +
        section
      }
      aria-labelledby="section-name"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          if (index >= 0) pick(-1);
          else close();
        }
      }}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="sheet" key={section}>
        <div className="panelbar">
          {section === "menu" ? (
            <span>Navigation</span>
          ) : (
            <button className="back" onClick={back}>
              <ArrowLeft size={16} />
              {index >= 0 ? labels[section] : "Menu"}
            </button>
          )}
          <button
            className="close"
            aria-label="Back to workspace"
            title="Back to workspace (Esc)"
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        <div ref={body} className="scrollable">
          <div className="eyebrow">
            <Icon size={17} />
            {detail?.field ||
              article?.category ||
              object?.item ||
              "Sifat Ahmed"}
          </div>
          <h2 id="section-name" className={article ? "articleTitle" : ""}>
            {name}
          </h2>
          {section === "menu" && <MenuList go={go} />}
          {section === "about" && <About cv={cv} go={go} />}
          {section === "contact" && <Contact />}
          {section === "projects" &&
            (detail ? (
              <Project index={index} go={go} />
            ) : (
              <Gallery pick={pick} />
            ))}
          {section === "syncora" && <Phone />}
          {section === "server" && <Lab />}
          {section === "terminal" && <Terminal />}
          {section === "notes" &&
            (article ? <Article index={index} /> : <Notes pick={pick} />)}
          {section === "roadmap" && <Roadmap go={go} />}
          {section === "coffee" && (
            <>
              <div className="brew">
                <i />
                <i />
                <i />
                <Coffee size={58} strokeWidth={1.3} />
              </div>
              <h3>You found my coffee break.</h3>
              <p>
                When a bug survives three fixes, I leave the desk and make
                coffee. By the time I come back, I usually know which assumption
                to check first.
              </p>
              <p>Thanks for visiting my little corner of Bangladesh.</p>
              <p className="signature">— Sifat</p>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
