"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import OceanScene from "./OceanScene";

export default function OceanCanvas({ onReady }) {
  const [frameloop, setFrameloop] = useState("always");
  const [dpr] = useState(() =>
    window.matchMedia("(max-width: 767px)").matches ? [1, 1.35] : [1, 1.75]
  );

  useEffect(() => {
    const handleVisibility = () => setFrameloop(document.hidden ? "never" : "always");
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  return (
    <Canvas
      flat
      dpr={dpr}
      frameloop={frameloop}
      camera={{ position: [0, 2.9, 9.1], fov: 50, near: 0.1, far: 170 }}
      gl={{
        alpha: true,
        antialias: false,
        stencil: false,
        depth: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      style={{ pointerEvents: "none" }}
    >
      <OceanScene />
    </Canvas>
  );
}
