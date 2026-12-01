"use client";

import CalendarButtons from "@/components/CalendarButtons";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import styles from "./EnvelopeIntro.module.css";

const OPEN_DISTANCE = 72;

export default function EnvelopeIntro({
  slug,
  t,
  inviter,
  fromName,
  backgroundUrl = "/intro/background.jpg",
}: {
  slug: string;
  t: string;
  inviter?: string;
  fromName?: string;
  backgroundUrl?: string;
}) {
  const name = inviter?.trim() || fromName?.trim();
  const invitationUrl = `/e/${encodeURIComponent(slug)}/section?t=${encodeURIComponent(t)}`;
  const [opened, setOpened] = useState(false);
  const [dragDistance, setDragDistance] = useState(0);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const letter = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (opened) {
      letter.current?.focus({ preventScroll: true });
    }
  }, [opened]);

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (opened || gesture.current || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    setDragDistance(Math.min(OPEN_DISTANCE, Math.max(0, start.y - event.clientY)));
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    setDragDistance(0);
    if (event.type !== "pointerup") return;
    const rise = start.y - event.clientY;
    if (rise >= OPEN_DISTANCE) {
      setOpened(true);
    } else if (Math.hypot(event.clientX - start.x, rise) > 10) {
      // Pointer capture also directs the resulting click to this button.
      event.currentTarget.dataset.ignoreClick = "true";
    }
  }

  return (
    <main className={styles.page} style={{ backgroundImage: `url("${backgroundUrl}")` }}>
      <CalendarButtons slug={slug} t={t} />

      <div className={styles.shell} data-open={opened}>
        <svg
          className={styles.logo}
          viewBox="145 121 1620 585"
          role="img"
          aria-label="Lab Lou Events"
        >
          <defs>
            <filter id="invitation-logo-ink" colorInterpolationFilters="sRGB">
              {/* Convert the white background of the original logo to transparency. */}
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.2126 -.7152 -.0722 0 1"
              />
              <feComponentTransfer>
                <feFuncA type="linear" slope="1.08" intercept="-.06" />
              </feComponentTransfer>
              <feMorphology operator="erode" radius="4.5" />
            </filter>
          </defs>
          <image
            href="/brand/lab-lou-events.png"
            width="1907"
            height="825"
            filter="url(#invitation-logo-ink)"
          />
        </svg>
        <h1 className={styles.heading}>Έχεις πρόσκληση!</h1>

        <div className={styles.stage}>
          <div className={styles.envelope}>
            <div className={styles.back} aria-hidden="true" />
            <div
              ref={letter}
              className={styles.letter}
              aria-hidden={!opened}
              aria-label="Κάρτα πρόσκλησης"
              role="group"
              tabIndex={-1}
            >
              <p className={styles.names}>{name || "Με χαρά σε προσκαλούμε"}</p>
            </div>
            <div className={styles.pocket} aria-hidden="true">
              <span />
            </div>
            <div
              aria-hidden="true"
              className={styles.flap}
              style={dragDistance && !opened ? {
                transform: `perspective(680px) rotateX(${dragDistance / OPEN_DISTANCE * 82}deg)`,
                transition: "none",
              } : undefined}
            />
            <button
              type="button"
              className={styles.openButton}
              hidden={opened}
              aria-label="Άνοιγμα φακέλου"
              onPointerDown={(event) => {
                delete event.currentTarget.dataset.ignoreClick;
                startDrag(event);
              }}
              onPointerMove={moveDrag}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              onLostPointerCapture={finishDrag}
              onClick={(event) => {
                if (event.detail === 0 || !event.currentTarget.dataset.ignoreClick) {
                  setOpened(true);
                }
              }}
            >
              <span className={styles.seal} aria-hidden="true">✦</span>
            </button>
          </div>
        </div>

        <div className={styles.actions}>
          {opened ? (
            <Link className={styles.primary} href={invitationUrl}>
              Δες το προσκλητήριο <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <>
              <p className={styles.hint}>Σύρε προς τα πάνω ή πάτησε τη σφραγίδα</p>
              <button type="button" className={styles.primary} onClick={() => setOpened(true)}>
                Άνοιξε τον φάκελο
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
