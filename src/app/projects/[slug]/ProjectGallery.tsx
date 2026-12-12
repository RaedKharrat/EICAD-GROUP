"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { canOptimizeImage } from "@/lib/projectsApi";
import styles from "./project-detail.module.css";

type ProjectGalleryProps = {
  images: string[];
  projectTitle: string;
};

/** Photo grid that adapts to how many photos there are, with a full-screen viewer. */
export default function ProjectGallery({ images, projectTitle }: ProjectGalleryProps) {
  const [active, setActive] = useState<number | null>(null);
  const isOpen = active !== null;
  const swipeX = useRef<number | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setActive(null), []);
  const prev = useCallback(
    () => setActive((i) => (i === null ? null : (i - 1 + images.length) % images.length)),
    [images.length],
  );
  const next = useCallback(
    () => setActive((i) => (i === null ? null : (i + 1) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    const lenis = window.__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close, prev, next]);

  // Keep the current thumbnail in view
  useEffect(() => {
    if (active === null) return;
    thumbs.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  const count = images.length;
  const layout = count <= 2 ? "two" : count === 3 ? "three" : count === 4 ? "four" : "many";

  return (
    <>
      <div className={styles.galleryGrid} data-layout={layout}>
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            className={styles.galleryItem}
            onClick={() => setActive(i)}
            aria-label={`View photo ${i + 1} of ${count} full screen`}
            data-reveal="wipe"
            style={{ ["--reveal-delay" as string]: `${(i % 3) * 0.08}s` }}
          >
            <Image
              src={src}
              alt={`${projectTitle}, photo ${i + 1}`}
              fill
              quality={70}
              sizes={i === 0 ? "(max-width: 800px) 100vw, 66vw" : "(max-width: 800px) 50vw, 33vw"}
              unoptimized={!canOptimizeImage(src)}
              className={styles.galleryImg}
            />
            <span className={styles.galleryZoom} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
            </span>
          </button>
        ))}
      </div>

      {isOpen && active !== null && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle}, photo ${active + 1} of ${count}`}
        >
          <div className={styles.lightboxTop}>
            <span>
              {projectTitle}
              <span className={styles.lightboxCount}>
                {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
            </span>
            <button type="button" className={styles.lightboxClose} onClick={close} aria-label="Close" autoFocus>
              Close
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div
            className={styles.lightboxStage}
            onClick={(e) => e.target === e.currentTarget && close()}
            onPointerDown={(e) => (swipeX.current = e.clientX)}
            onPointerUp={(e) => {
              if (swipeX.current === null) return;
              const dx = e.clientX - swipeX.current;
              swipeX.current = null;
              if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
            }}
          >
            <div className={styles.lightboxFrame}>
              <Image
                key={images[active]}
                src={images[active]}
                alt={`${projectTitle}, photo ${active + 1}`}
                fill
                sizes="100vw"
                quality={80}
                unoptimized={!canOptimizeImage(images[active])}
                className={styles.lightboxImg}
                draggable={false}
              />
            </div>

            {count > 1 && (
              <>
                <button type="button" className={`${styles.lightboxNav} ${styles.lightboxPrev}`} onClick={prev} aria-label="Previous photo">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button type="button" className={`${styles.lightboxNav} ${styles.lightboxNext}`} onClick={next} aria-label="Next photo">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {count > 1 && (
            <div className={styles.lightboxThumbs} ref={thumbs}>
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  data-index={i}
                  className={`${styles.thumb} ${i === active ? styles.thumbOn : ""}`}
                  onClick={() => setActive(i)}
                  aria-label={`Photo ${i + 1}`}
                  aria-current={i === active ? "true" : undefined}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="96px"
                    quality={70}
                    unoptimized={!canOptimizeImage(src)}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
