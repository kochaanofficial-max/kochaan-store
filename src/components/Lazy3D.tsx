"use client";

import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import type { BottleConfig } from "@/three/PerfumeBottle";

const BottleScene = lazy(() =>
  import("@/three/BottleScene").then((m) => ({ default: m.BottleScene })),
);

function ThreeDFallback({ className }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center bg-[radial-gradient(60%_60%_at_50%_40%,rgba(234,110,48,0.09),transparent_70%)] ${className ?? ""}`}
    >
      <div className="flex flex-col items-center gap-3 text-white/45">
        <Loader2 className="size-5 animate-spin text-primary/70" />
        <span className="text-[11px] font-medium tracking-[0.3em] uppercase">
          Polishing glass
        </span>
      </div>
    </div>
  );
}

export function Lazy3D({
  config,
  className,
  interactive = true,
  autoRotate = true,
  zoom = 5.2,
  bloomIntensity = 0.7,
  withSparkles = true,
}: {
  config: BottleConfig;
  className?: string;
  interactive?: boolean;
  autoRotate?: boolean;
  zoom?: number;
  bloomIntensity?: number;
  withSparkles?: boolean;
}) {
  return (
    <Suspense fallback={<ThreeDFallback className={className} />}>
      <BottleScene
        config={config}
        className={className}
        interactive={interactive}
        autoRotate={autoRotate}
        zoom={zoom}
        bloomIntensity={bloomIntensity}
        withSparkles={withSparkles}
      />
    </Suspense>
  );
}
