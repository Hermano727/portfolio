"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, X } from "lucide-react";
import styles from "./portfolio.module.css";

const projects = [
  {
    name: "Coupl’d",
    type: "iOS app",
    art: "scrapbook",
    intro: "React Native app for couples with shared calendars and photo journals, live on the App Store.",
    story:
      "Partners plan dates on a shared calendar, then turn them into a photo journal. Each stop on a date has its own photos and separate food ratings for each partner.",
    build:
      "Built with Expo, TypeScript and PostgreSQL. Row-level security limits data to the couple, and conflict checks stop simultaneous edits from overwriting each other. Includes Apple and Google sign-in and push notifications.",
    links: [
      ["App Store", "https://apps.apple.com/us/app/coupld/id6838120230"],
      ["About Coupl’d", "/coupld"],
    ],
  },
  {
    name: "Echoes of Pharloom",
    type: "Web app",
    art: "echoes",
    intro: "Silksong-inspired study timer built with React and a serverless AWS backend that syncs streaks across devices.",
    story:
      "A study session takes place beside Hornet on a bench in Pharloom. The timer alternates between focus sessions and breaks.",
    build:
      "The React and TypeScript frontend runs the timer locally and syncs sessions and streaks to the cloud. The backend uses AWS Lambda, API Gateway, DynamoDB and Cognito, all defined as code with AWS CDK.",
    links: [
      ["Start a session", "https://echoesofpharloom.com/"],
      ["GitHub", "https://github.com/Hermano727/echoes-of-pharloom"],
    ],
  },
  {
    name: "Reg2Schedg",
    type: "Web app",
    art: "planner",
    intro: "AI course planner that turns a UC San Diego schedule screenshot into grade data, professor reviews and workload insights.",
    story:
      "Students upload a schedule screenshot and get a weekly calendar with grade distributions, professor reviews and student feedback on workload. Classes can be dragged into new time slots to compare options.",
    build:
      "A Next.js frontend and FastAPI backend use Gemini to read the screenshot, then research each course across several sources in parallel. Results are cached per course to cut repeat work and API costs.",
    links: [["Open planner", "https://reg2schedg.com/"]],
  },
];

function Preview({ art }: { art: string }) {
  if (art === "scrapbook")
    return (
      <div className={styles.scrapbook}>
        <img src="/work/calendar.jpg" alt="" />
        <img src="/work/home.jpg" alt="" />
      </div>
    );
  if (art === "echoes")
    return <img className={styles.echoes} src="/work/eop-study.webp" alt="" />;
  return (
    <div className={styles.planner}>
      <img src="/work/r2s_overview.webp" alt="" />
    </div>
  );
}

export function WorkCards() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const project = projects[index];
  return (
    <>
      <div className={styles.grid}>
        <HarukaCard />
        {projects.map((p, i) => (
          <button
            key={p.name}
            className={styles.project}
            aria-haspopup="dialog"
            onClick={() => {
              setIndex(i);
              dialog.current?.showModal();
              dialog.current?.scrollTo(0, 0);
            }}
          >
            <div className={styles.art}>
              <Preview art={p.art} />
            </div>
            {p.art === "echoes" && (
              <img
                className={styles.hornet}
                src="/assets/hornet_sitting.png"
                alt=""
                draggable={false}
              />
            )}
            <h3>
              {p.name}
              <ArrowUpRight size={20} />
            </h3>
            <p>{p.intro}</p>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.modal}
        aria-labelledby="project-name"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <article>
          <button
            className={styles.close}
            aria-label="Close project"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
          {index === 0 ? (
            <div className={styles.phones}>
              {["home", "memory", "calendar"].map((n) => (
                <img key={n} src={"/work/" + n + ".jpg"} alt={"Coupl’d " + n} />
              ))}
            </div>
          ) : (
            <img
              className={styles.detailArt}
              src={index === 1 ? "/work/eop-home.webp" : "/work/r2s_home.webp"}
              alt={project.name + " home screen"}
            />
          )}
          <div className={styles.story}>
            <span>{project.type}</span>
            <h2 id="project-name">{project.name}</h2>
            <p>{project.story}</p>
            <p>{project.build}</p>

            <div>
              {project.links.map(([text, url]) => (
                <a href={url} key={text}>
                  {text}
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </div>
          </div>
        </article>
      </dialog>
    </>
  );
}

function HarukaCard() {
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  const video = useRef<HTMLVideoElement>(null);
  const mascot = useRef<HTMLButtonElement>(null);
  const active = playing && visible;
  useEffect(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!reducedMotion.matches);
    update();
    reducedMotion.addEventListener("change", update);
    const observer = new IntersectionObserver(([e]) =>
      setVisible(e.isIntersecting),
    );
    observer.observe(video.current!);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", update);
    };
  }, []);
  useEffect(() => {
    const el = video.current!;
    if (active) el.play().catch(() => {});
    else el.pause();
  }, [active]);
  useEffect(() => {
    if (!active) return;
    const el = mascot.current!;
    let done = false,
      dispose: undefined | (() => void);
    import("./wind")
      .then(({ mountWindSlime }) => mountWindSlime(el, () => done))
      .then((stop) => {
        if (done) stop?.();
        else dispose = stop;
      })
      .catch(() => {
        /* Keep the game render on devices without WebGL. */
      });
    return () => {
      done = true;
      dispose?.();
    };
  }, [active]);
  return (
    <article className={styles.project}>
      <div className={styles.art}>
        <video
          ref={video}
          src="/haruka/surf.mp4"
          poster="/haruka/beach.webp"
          muted
          playsInline
          loop
          preload="metadata"
          aria-hidden="true"
        />
        <button
          type="button"
          className={styles.mascot}
          ref={mascot}
          aria-label="Make the Wind Slime pounce"
          disabled={!active}
        >
          <img src="/haruka/wind.webp" alt="" />
        </button>
        <button
          className={styles.pause}
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? <Pause /> : <Play />}
        </button>
      </div>
      <h3>
        <a className={styles.gameLink} href="/haruka">
          Haruka <ArrowUpRight size={20} />
        </a>
      </h3>
      <p>
        Roblox RPG with a custom water engine animating 8,500+ vertices in 1 ms per frame, selected for Roblox Jumpstart from 100+ teams.
      </p>
    </article>
  );
}

export function Landscape() {
  const coast = useRef<HTMLVideoElement>(null);
  const forest = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(reducedMotion.matches);
    update();
    reducedMotion.addEventListener("change", update);
    return () => reducedMotion.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const top = coast.current!,
      bottom = forest.current!;
    const sync = (video: HTMLVideoElement, show: boolean) => {
      if (!show) {
        video.pause();
        return;
      }
      if (video.paused) video.play().catch(() => {});
    };
    const update = () => {
      const progress =
        window.scrollY /
        Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const enabled = !paused && !document.hidden;
      sync(top, enabled && progress < 0.77);
      sync(bottom, enabled && progress > 0.21);
    };
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      document.removeEventListener("visibilitychange", update);
      top.pause();
      bottom.pause();
    };
  }, [paused]);
  return (
    <>
      <div className={styles.landscape} aria-hidden="true">
        <div className={styles.coast}>
          <img
            src="/work/coast-2200.webp"
            srcSet="/work/coast-1280.webp 1280w, /work/coast-2200.webp 2200w, /work/coast-3840.webp 3840w"
            sizes="(max-width: 720px) 820px, 105vw"
            alt=""
            fetchPriority="high"
          />
          <video
            ref={coast}
            muted
            playsInline
            loop
            preload="none"
            src="/work/lighthouse.mp4"
            onPlaying={(e) => (e.currentTarget.dataset.ready = "true")}
          />
        </div>
        <div className={styles.forest}>
          <img src="/haruka/wardenwood.webp" alt="" />
          <video
            ref={forest}
            muted
            playsInline
            loop
            preload="none"
            src="/haruka/wardenwood.mp4"
            onPlaying={(e) => (e.currentTarget.dataset.ready = "true")}
          />
        </div>
      </div>
      <button
        className={styles.motion}
        aria-label={
          paused ? "Play background videos" : "Pause background videos"
        }
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </>
  );
}
