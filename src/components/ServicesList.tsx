"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { canOptimizeImage } from "@/lib/projectsApi";
import styles from "./ServicesList.module.css";

export interface ServiceItem {
  key: string;
  title: string;
  text: string;
  scope: string[];
  image: string;
  href: string;
}

const POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const subscribePointer = (cb: () => void) => {
  const mq = window.matchMedia(POINTER_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getPointer = () => window.matchMedia(POINTER_QUERY).matches;

/**
 * Services as a calm list. On devices with a mouse, a photo of real work
 * follows the cursor (gsap.quickTo, transform only). On touch screens the
 * photo sits inside each row instead. Both are in the markup and CSS picks
 * one, so server and client render the same layout.
 */
export default function ServicesList({ items }: { items: ServiceItem[] }) {
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const finePointer = useSyncExternalStore(subscribePointer, getPointer, () => false);

  useEffect(() => {
    if (!finePointer || !listRef.current || !previewRef.current) return;
    const list = listRef.current;
    const preview = previewRef.current;
    const xTo = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      const r = list.getBoundingClientRect();
      xTo(e.clientX - r.left);
      yTo(e.clientY - r.top);
    };
    list.addEventListener("pointermove", onMove);
    return () => list.removeEventListener("pointermove", onMove);
  }, [finePointer]);

  return (
    <div
      ref={listRef}
      className={styles.list}
      onPointerLeave={() => setActive(null)}
    >
      {/* Always rendered; CSS shows it only on mouse devices (no layout shift) */}
      {(
        <div
          ref={previewRef}
          className={`${styles.preview} ${active !== null ? styles.previewOn : ""}`}
          aria-hidden="true"
        >
          {items.map((s, i) => (
            <div
              key={s.key}
              className={`${styles.previewImg} ${active === i ? styles.previewImgOn : ""}`}
            >
              <Image
                src={s.image}
                alt=""
                fill
                sizes="320px"
                quality={70}
                unoptimized={!canOptimizeImage(s.image)}
              />
            </div>
          ))}
        </div>
      )}

      {items.map((s, i) => (
        // Reveal lives on a wrapper: React rewrites the row's className on hover
        <div key={s.key} data-reveal style={{ ["--reveal-delay" as string]: `${i * 0.06}s` }}>
        <Link
          href={s.href}
          className={`${styles.row} ${active === i ? styles.rowActive : ""}`}
          onPointerEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          onBlur={() => setActive(null)}
        >
          <h3 className={styles.title}>{s.title}</h3>
          <div className={styles.body}>
            <p>{s.text}</p>
            <ul className={styles.scope}>
              {s.scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <span className={styles.more}>
            See projects
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
          {/* Always rendered; CSS shows it only on touch devices */}
          {(
            <div className={styles.inlineImg}>
              <Image
                src={s.image}
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 40vw"
                quality={70}
                unoptimized={!canOptimizeImage(s.image)}
              />
            </div>
          )}
        </Link>
        </div>
      ))}
    </div>
  );
}
