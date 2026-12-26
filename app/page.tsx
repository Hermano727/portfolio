import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Github,
  Linkedin,
  Mail,
  Feather,
} from "lucide-react";
import { Landscape, WorkCards } from "./showcase";
import styles from "./portfolio.module.css";

export const metadata = {
  title: "Herman Hundsberger | Software Engineer",
  description:
    "Explore Haruka, Coupl’d, Echoes of Pharloom and Reg2Schedg, plus engineering work at MathWorks and UC San Diego.",
};

const experience = [
  {
    company: "MathWorks",
    role: "Software Engineering Intern",
    dates: "Jun 2026 – Aug 2026",
    summary:
      "C++ static analysis engine that finds unused elements in Simulink models, cutting average compile time by 12%.",
    detail:
      "Built into the Simulink editor with a JavaScript frontend, so engineers see unused elements as they work. The engine is also available through APIs and MCP tools for AI agents. A caching layer over the model’s knowledge graph keeps queries across 77,000+ elements under 600 ms. The 12% improvement was measured across internal benchmarks after removing flagged elements.",
  },
  {
    company: "Qualcomm Institute Makerspace",
    role: "Software Engineer",
    dates: "Feb 2025 – May 2026",
    summary:
      "Local-first check-in platform serving 8,000+ students, with 92% faster check-ins and support for network outages.",
    detail:
      "Check-ins save locally first, so the front desk keeps working when the network drops. A multithreaded queue processes simultaneous scans in order and prevents race conditions between client and server. Local caching, batched API updates, Redis and WebSockets account for the speedup.",
  },
  {
    company: "Wu Tsai Human Performance Alliance",
    role: "R&D Software Engineer",
    dates: "Feb 2025 – May 2026",
    summary:
      "Distributed Python system that syncs lab hardware across Raspberry Pis and improves sensor accuracy by 85%.",
    detail:
      "The accuracy gain came from reverse-engineering a sensor’s protocol and writing a custom USB reader. An event-driven state machine keeps devices in sync, while a SQLite pipeline verifies recorded data against its source. A full-stack React app lets researchers tune model parameters with 75% less manual intervention.",
  },
  {
    company: "Yonder Dynamics",
    role: "Lead Software Engineer",
    dates: "Oct 2024 – May 2026",
    summary:
      "Real-time control system for a competition Mars rover, built by a 15-engineer team.",
    detail:
      "Built for the University Rover Challenge. ROS middleware separates pilot and spectator access, so several people can follow a mission while one safely drives. End-to-end Playwright tests simulate autonomous missions and caught 40+ regressions before deployment. A 20+ page onboarding series cut ramp-up time for new developers by 33%.",
    url: "https://yonderdynamics.org/",
  },
];

function Contacts() {
  return (
    <div className={styles.contacts}>
      <a
        href="https://github.com/Hermano727"
        aria-label="GitHub"
        title="GitHub"
      >
        <Github /> GitHub
      </a>
      <a
        href="https://www.linkedin.com/in/herman-hundsberger/"
        aria-label="LinkedIn"
        title="LinkedIn"
      >
        <Linkedin /> LinkedIn
      </a>
      <a
        href="mailto:hh727w@gmail.com"
        aria-label="Email Herman"
        title="hh727w@gmail.com"
      >
        <Mail /> Email
      </a>
      <a
        className={styles.resume}
        href="/assets/Herman_Hundsberger_Resume.pdf"
        target="_blank"
        rel="noopener"
      >
        Résumé <ArrowUpRight />
      </a>
    </div>
  );
}

function Compass() {
  return (
    <svg className={styles.compass} viewBox="0 0 66 66" aria-hidden="true">
      <circle
        cx="33"
        cy="33"
        r="23"
        fill="none"
        stroke="currentColor"
        strokeWidth=".9"
      />
      <g stroke="currentColor" fill="none">
        <path d="M14 14 52 52M14 52 52 14" />
        <circle cx="33" cy="33" r="17" strokeDasharray="1 5.675" />
      </g>
      <path
        fill="currentColor"
        d="M33 0Q36 30 64 33Q36 36 33 66Q30 36 2 33Q30 30 33 0Z"
      />
      <path fill="#17465b" d="m33 19 3 11 8 3-8 3-3 11-3-11-8-3 8-3Z" />
    </svg>
  );
}

export default function Home() {
  return (
    <main className={styles.portfolio} id="top">
      <Landscape />
      <header className={styles.header}>
        <h1>Herman Hundsberger</h1>
        <p>
          Software Engineer <span>|</span> UC San Diego ’27
        </p>
        <Contacts />
      </header>
      <div className={styles.wrap}>
        <section id="projects" aria-labelledby="work">
          <div className={styles.sectionTitle}>
            <span className={styles.bookmark}>
              <Compass />
            </span>
            <h2 id="work">Projects</h2>
            <i />
            <a href="#experience">
              Experience <ArrowDown size={16} />
            </a>
          </div>
          <WorkCards />
        </section>
        <section
          id="experience"
          className={styles.experience}
          aria-labelledby="roles"
        >
          <div className={styles.sectionTitle}>
            <Feather aria-hidden="true" strokeWidth={1.4} size={29} />
            <h2 id="roles">Experience</h2>
            <i />
            <a href="#projects">
              Projects <ArrowUp size={16} />
            </a>
          </div>
          {experience.map((job) => (
            <article key={job.company}>
              <h3>
                {job.url ? (
                  <a href={job.url}>
                    {job.company} <ArrowUpRight size={16} />
                  </a>
                ) : (
                  job.company
                )}
              </h3>
              <time>{job.dates}</time>
              <strong>{job.role}</strong>
              <p>{job.summary}</p>
              <details>
                <summary>
                  Details<span className="sr-only"> about {job.company}</span>
                </summary>
                <p>{job.detail}</p>
              </details>
            </article>
          ))}
        </section>

        <footer className={styles.footer}>
          <a href="mailto:hh727w@gmail.com">
            <Mail size={18} /> hh727w@gmail.com
          </a>
          <a href="#top">
            Back to top <ArrowUp size={16} />
          </a>
        </footer>
      </div>
    </main>
  );
}
