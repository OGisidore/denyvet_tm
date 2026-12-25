"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

import { coverScale, createSubjectMaterial } from "@/lib/three/subject-material";

type HeroSceneProps = {
  /** Public path of the plate. Any aspect: it is fitted like cover. */
  src: string;
  /** Optional depth map. Without one, depth follows the vertical axis. */
  depthSrc?: string;
  className?: string;
};

const CAMERA_Z = 3.2;
const FOV = 45;

export function HeroScene({ src, depthSrc, className }: HeroSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // No WebGL. The hero still reads without it.
    }

    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setClearAlpha(0);
    renderer.setPixelRatio(dpr);
    host.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, {
      width: "100%",
      height: "100%",
      display: "block",
    });

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.z = CAMERA_Z;

    const plateScene = new THREE.Scene();

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.addPass(new RenderPass(plateScene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(1, 1),
      0.85, // strength
      0.55, // radius
      0.62, // threshold: only the sodium trails are this hot
    );
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    const disposables: { dispose(): void }[] = [];

    /* ---- plate ------------------------------------------------------- */

    const plateGeometry = new THREE.PlaneGeometry(1, 1);
    disposables.push(plateGeometry);

    let plate: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> | null =
      null;
    let plateAspect = 16 / 9;

    const loader = new THREE.TextureLoader();
    const loadTexture = (url: string) =>
      new Promise<THREE.Texture | null>((resolve) => {
        loader.load(url, resolve, undefined, () => resolve(null));
      });

    let cancelled = false;

    void (async () => {
      const [map, depth] = await Promise.all([
        loadTexture(src),
        depthSrc ? loadTexture(depthSrc) : Promise.resolve(null),
      ]);
      if (cancelled || !map) return;

      map.colorSpace = THREE.SRGBColorSpace;
      map.wrapS = THREE.ClampToEdgeWrapping;
      map.wrapT = THREE.ClampToEdgeWrapping;
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      disposables.push(map);

      if (depth) {
        depth.colorSpace = THREE.NoColorSpace;
        depth.wrapS = THREE.ClampToEdgeWrapping;
        depth.wrapT = THREE.ClampToEdgeWrapping;
        disposables.push(depth);
      }

      const image = map.image as { width: number; height: number };
      plateAspect = image.width / image.height;

      const material = createSubjectMaterial({ map, depth });
      disposables.push(material);
      plate = new THREE.Mesh(plateGeometry, material);
      plateScene.add(plate);
      layout();
    })();

    /* ---- layout ------------------------------------------------------ */

    let frameWidth = 1;
    let frameHeight = 1;

    function layout() {
      const { clientWidth, clientHeight } = host!;
      if (!clientWidth || !clientHeight) return;

      renderer.setSize(clientWidth, clientHeight, false);
      composer.setSize(clientWidth, clientHeight);
      bloom.setSize(clientWidth, clientHeight);

      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();

      frameHeight = 2 * Math.tan((FOV * Math.PI) / 360) * CAMERA_Z;
      frameWidth = frameHeight * camera.aspect;

      const wide = camera.aspect > 1;

      if (plate) {
        plate.scale.set(frameWidth, frameHeight, 1);
        coverScale(plateAspect, camera.aspect, plate.material.uniforms.uCover.value);
        /* Nudge the plate right on wide screens so the copy keeps clean black. */
        plate.material.uniforms.uShift.value.set(wide ? -0.06 : 0, 0);
      }
    }

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(host);
    layout();

    /* ---- pointer ----------------------------------------------------- */

    const pointer = new THREE.Vector2(0, 0);
    const smoothed = new THREE.Vector2(0, 0);

    function onPointerMove(event: PointerEvent) {
      pointer.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1),
      );
    }
    if (!reduceMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    /* ---- loop -------------------------------------------------------- */

    let raf = 0;
    let visible = true;
    let fade = 0;
    let last = performance.now();
    let elapsed = 0;

    function render() {
      const now = performance.now();
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!reduceMotion) elapsed += delta;

      fade = Math.min(1, fade + delta / 1.4);
      smoothed.lerp(pointer, reduceMotion ? 1 : 1 - Math.pow(0.0015, delta));

      if (plate) {
        const u = plate.material.uniforms;
        u.uTime.value = elapsed;
        u.uPointer.value.copy(smoothed);
        u.uOpacity.value = fade;
      }

      composer.render();
    }

    function tick() {
      raf = requestAnimationFrame(tick);
      render();
    }
    function start() {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    function stop() {
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = 0;
    }

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(host);

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }
    document.addEventListener("visibilitychange", onVisibility);

    start();

    return () => {
      cancelled = true;
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      disposables.forEach((item) => item.dispose());
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [src, depthSrc]);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
