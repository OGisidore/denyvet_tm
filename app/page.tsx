import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Journey } from "@/components/journey";
import { Takeoff } from "@/components/takeoff";

export default function Home() {
  return (
    <div className="relative min-h-dvh bg-neutral-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:28px_28px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_115%,rgba(120,118,112,0.35),transparent_55%)]"
      />
      <Header />
      <main className="relative">
        {/* The hero stays pinned for the whole journey so the road can come
            up over it. Once the road is opaque the photograph is hidden; it
            is never unloaded, so scrolling back restores it. */}
        <div className="relative">
          <div className="sticky top-0 h-dvh overflow-hidden">
            <Hero />
          </div>
          <Journey />
        </div>
        <Takeoff />
      </main>
    </div>
  );
}
