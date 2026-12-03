"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./engineering.module.css";
import { mountFluid, type Theme } from "./fluid-scene";

export type EngineeringEntry = {
  slug: string;
  topic: string;
  title: string;
  description: string;
  date: string;
  dateLabel: string;
};

const ROOT_ID = "engineering-index";
// Dark is the default; the home page's light choice (`shodh-theme`) carries over.
// Runs while the HTML is parsed, so a light-mode visitor never sees a dark flash.
const THEME_BOOT = `try{if(localStorage.getItem('shodh-theme')==='light')document.getElementById('${ROOT_ID}').setAttribute('data-theme','light')}catch(e){}`;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Props = {
  featured: EngineeringEntry | undefined;
  notes: EngineeringEntry[];
  description: string;
};

export default function EngineeringIndex({ featured, notes, description }: Props) {
  const [theme, setTheme] = useState<Theme>("dark");
  const rootRef = useRef<HTMLDivElement>(null);
  const fluidRef = useRef<HTMLDivElement>(null);

  // Pick up the theme the boot script applied before hydration.
  useIsoLayoutEffect(() => {
    if (rootRef.current?.dataset.theme === "light") setTheme("light");
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (fluidRef.current) return mountFluid(fluidRef.current, theme);
  }, [theme]);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("shodh-theme", next); } catch { /* storage blocked */ }
  };

  return (
    <div id={ROOT_ID} ref={rootRef} className={styles.root} data-eng-index="" data-theme={theme} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      <div ref={fluidRef} className={styles.fluid} aria-hidden="true" />

      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <Link href="/" className={styles.brand} aria-label="Shodh AI home">
            <Image src="/shodhai_logo.svg" alt="" width={136} height={32} priority />
          </Link>
          <div className={styles.topbarRight}>
            <nav aria-label="Main navigation">
              <a href="/research">Research</a>
              <Link href="/engineering" aria-current="page">Engineering</Link>
              <Link href="/careers">Careers</Link>
            </nav>
            <button
              type="button"
              className={styles.themeToggle}
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Use light mode" : "Use dark mode"}
              suppressHydrationWarning
            >
              <svg className={styles.iconSun} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
              <svg className={styles.iconMoon} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <section className={styles.intro}>
        <h1>Engineering</h1>
        <p>{description}</p>
      </section>

      {featured && (
        <article className={styles.feature} aria-labelledby="engineering-feature-title">
          <p className={styles.label}>Perspective</p>
          <h2 id="engineering-feature-title">
            <Link href={`/engineering/${featured.slug}`}>{featured.title}</Link>
          </h2>
          <p className={styles.featureSummary}>{featured.description}</p>
          <Link className={styles.readMore} href={`/engineering/${featured.slug}`}>
            Read the essay <span aria-hidden="true">→</span>
          </Link>
        </article>
      )}

      <section className={styles.notes} aria-labelledby="engineering-notes-title">
        <h2 id="engineering-notes-title">Engineering notes</h2>
        <ul className={styles.noteList}>
          {notes.map((post) => (
            <li className={styles.note} key={post.slug}>
              <div className={styles.noteMeta}>
                <time dateTime={post.date}>{post.dateLabel}</time>
                <span>{post.topic}</span>
              </div>
              <div>
                <h3><Link href={`/engineering/${post.slug}`}>{post.title}</Link></h3>
                <p>{post.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
