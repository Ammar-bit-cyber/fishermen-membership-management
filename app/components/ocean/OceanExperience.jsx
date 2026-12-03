"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CanvasErrorBoundary from "./CanvasErrorBoundary";
import { oceanState } from "./oceanState";
import "./ocean.css";

const OceanCanvas = dynamic(() => import("./OceanCanvas"), { ssr: false });

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function OceanExperience() {
  const introRef = useRef(null);
  const backdropRef = useRef(null);
  const depthRef = useRef(null);

  const [enable3D, setEnable3D] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const handleCanvasReady = useCallback(() => setCanvasReady(true), []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = navigator.connection;

    if (reduceMotion || connection?.saveData || !supportsWebGL()) return undefined;

    let idleId;
    let timeoutId;
    const start = () => setEnable3D(true);

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 1600 });
    } else {
      timeoutId = window.setTimeout(start, 300);
    }

    return () => {
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    if (!enable3D || window.matchMedia("(pointer: coarse)").matches) return undefined;

    const handlePointer = (event) => {
      oceanState.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      oceanState.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener("pointermove", handlePointer, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointer);
  }, [enable3D]);

  useEffect(() => {
    const intro = introRef.current;
    if (!intro) return undefined;

    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const initial = reduceMotion
      ? 0
      : Math.min(1, window.scrollY / Math.max(1, window.innerHeight * 1.25));

    oceanState.target = initial;
    oceanState.depth = initial;
    root.style.setProperty("--ocean-depth", initial.toFixed(4));

    if (reduceMotion) {
      return () => root.style.removeProperty("--ocean-depth");
    }

    gsap.registerPlugin(ScrollTrigger);

    let ctx;
    try {
      ctx = gsap.context(() => {
        const content = intro.querySelector(".ocean-intro__content");
        const gauge = intro.querySelector(".ocean-intro__gauge");
        const reveals = intro.querySelectorAll("[data-ocean-reveal]");

        gsap.fromTo(
          reveals,
          { y: 44, opacity: 0.55 },
          {
            y: 0,
            opacity: 1,
            duration: 1.25,
            ease: "power3.out",
            stagger: 0.09,
            delay: 0.15,
            clearProps: "transform,opacity",
          }
        );

        ScrollTrigger.create({
          trigger: intro,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 1.25)}`,
          onUpdate: (self) => {
            const progress = self.progress;
            oceanState.target = progress;
            root.style.setProperty("--ocean-depth", progress.toFixed(4));

            const metres = Math.round(progress * 24);
            if (depthRef.current && depthRef.current.dataset.metres !== String(metres)) {
              depthRef.current.dataset.metres = String(metres);
              depthRef.current.textContent = `${String(metres).padStart(2, "0")} M`;
            }
          },
        });

        const parallax = gsap.timeline({
          scrollTrigger: {
            trigger: intro,
            start: "top top",
            end: "bottom top",
            scrub: 0.7,
          },
        });

        if (content) parallax.to(content, { yPercent: -16, scale: 0.965, ease: "none" }, 0);
        if (gauge) parallax.to(gauge, { yPercent: -28, ease: "none" }, 0);
      });
    } catch (error) {
      console.warn("Ocean scroll animation unavailable.", error);
    }

    return () => {
      ctx?.revert();
      root.style.removeProperty("--ocean-depth");
      oceanState.target = 0;
      oceanState.depth = 0;
      oceanState.pointerX = 0;
      oceanState.pointerY = 0;
    };
  }, []);

  return (
    <>
      <div
        ref={backdropRef}
        className="ocean-backdrop"
        aria-hidden="true"
        data-ready={canvasReady ? "true" : "false"}
      >
        <div className="ocean-sky" />
        <div className="ocean-glow" />

        <div className="ocean-fallback-waves">
          <svg viewBox="0 0 1440 460" preserveAspectRatio="none" focusable="false">
            <defs>
              <linearGradient id="oceanWaveBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d5f82" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#031d34" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="oceanWaveFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0a7595" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#02182b" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d="M0,170 C180,120 300,220 480,190 C660,160 760,80 940,110 C1120,140 1240,230 1440,180 L1440,460 L0,460 Z"
              fill="url(#oceanWaveBack)"
            />
            <path
              d="M0,270 C220,215 380,310 560,275 C740,240 880,185 1060,225 C1220,260 1330,320 1440,285 L1440,460 L0,460 Z"
              fill="url(#oceanWaveFront)"
            />
          </svg>
        </div>

        {enable3D ? (
          <div className="ocean-canvas-layer" data-ready={canvasReady ? "true" : "false"}>
            <CanvasErrorBoundary>
              <OceanCanvas onReady={handleCanvasReady} />
            </CanvasErrorBoundary>
          </div>
        ) : null}

        <div className="ocean-veil" />
        <div className="ocean-vignette" />
        <div className="ocean-grain" />
      </div>

      <section ref={introRef} className="ocean-intro" aria-labelledby="ocean-intro-title">
        <div className="ocean-intro__scrim" aria-hidden="true" />
        <div className="ocean-intro__index" aria-hidden="true">
          <span>01</span> Introduction
        </div>

        <div className="ocean-intro__inner">
          <div className="ocean-intro__content">
            <p className="ocean-kicker" data-ocean-reveal>
              <span className="ocean-kicker__dot" aria-hidden="true" />
              Fishermen&rsquo;s Membership &middot; Management System
            </p>

            <h1 id="ocean-intro-title" className="ocean-title">
              <span className="ocean-title__line" data-ocean-reveal>
                Every fisherman.
              </span>
              <span className="ocean-title__line" data-ocean-reveal>
                Every <em>voyage.</em>
              </span>
              <span className="ocean-title__line" data-ocean-reveal>
                One record.
              </span>
            </h1>

            <p className="ocean-lede" data-ocean-reveal>
              Scroll to descend into the management dashboard &mdash; a calm,
              organised view of the community that lives by the sea.
            </p>

            <div className="ocean-intro__footer" data-ocean-reveal>
              <a className="ocean-scroll-cue" href="#dashboard-content">
                <span className="ocean-scroll-cue__rail" aria-hidden="true">
                  <span className="ocean-scroll-cue__dot" />
                </span>
                <span>Scroll to dive</span>
              </a>

              <ul className="ocean-pillars" aria-label="System capabilities">
                <li>Manage</li>
                <li>Register</li>
                <li>Search</li>
                <li>Record</li>
              </ul>
            </div>
          </div>

          <aside className="ocean-intro__gauge" aria-hidden="true">
            <p className="ocean-gauge__label">Depth</p>
            <div className="ocean-gauge">
              <div className="ocean-gauge__track">
                <span className="ocean-gauge__fill" />
                <span className="ocean-gauge__marker" />
              </div>
              <div className="ocean-gauge__scale">
                <span ref={depthRef}>00 M</span>
                <span>24 M</span>
              </div>
            </div>
            <p className="ocean-gauge__note">Surface &rarr; Seabed</p>
          </aside>
        </div>
      </section>
    </>
  );
}
