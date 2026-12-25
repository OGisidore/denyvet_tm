"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

import { phaseAt } from "@/lib/scroll/progress";
import { cameraAt, createRoad } from "@/lib/three/road-curves";
import { ribbon } from "@/lib/three/road-geometry";
import { createRailMaterial, createRoadMaterial } from "@/lib/three/road-material";
import {
  createLamps,
  createSignal,
  createTraffic,
  type Props,
} from "@/lib/three/road-props";

type RoadSceneProps = {
  /** Reads journey progress, 0 to 1. Polled inside the animation frame. */
  progress: () => number;
  className?: string;
};

const FOV = 55;
const TRUNK_WIDTH = 11;
const BRANCH_WIDTH = 7.5;
const RAIL_WIDTH = 0.35;
const RAIL_LIFT = 0.3;

export function RoadScene({ progress, className }: RoadSceneProps) {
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
      return; // No WebGL. The sections still read without it.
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

    const scene = new THREE.Scene();
    /* The fog is what gives the road its depth and lets it vanish into the
     * night, the way it does in the photograph. */
    scene.fog = new THREE.FogExp2(0x05050a, 0.018);

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.5, 0.62);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    const disposables: { dispose(): void }[] = [];
    const props: Props[] = [];

    /* A phone draws the same journey with a thinner population: the camera
     * sees less of the road at once, so the loss is barely visible and the
     * frame budget is a different thing entirely. */
    const dense = window.innerWidth > 900;

    /* ---- the road ---------------------------------------------------- */

    const road = createRoad();
    const roadMaterial = createRoadMaterial();
    const railMaterial = createRailMaterial();
    disposables.push(roadMaterial, railMaterial);

    /* All three ribbons meet at the fork, in the same plane. Coplanar
     * surfaces tear against each other, so each branch sits a few
     * centimetres above the trunk. At this scale the step is invisible, and
     * it is how a real interchange is built anyway. */
    const lay = (
      curve: THREE.CatmullRomCurve3,
      width: number,
      segments: number,
      lift = 0,
    ) => {
      const surface = ribbon(curve, width, segments);
      if (lift) surface.translate(0, lift, 0);
      disposables.push(surface);

      /* Each curve has its own length, so a shared dash count would stretch
       * the markings on the long trunk and crowd them on the short branches.
       * One material per curve, with the period fixed in world units. */
      const material = roadMaterial.clone();
      material.uniforms.uDashCount.value = Math.max(
        8,
        Math.round(curve.getLength() / 4),
      );
      disposables.push(material);
      scene.add(new THREE.Mesh(surface, material));

      /* A rail on each side, lifted off the tarmac. These are the only hot
       * pixels in the scene, so they are what the bloom pass catches. */
      for (const side of [-1, 1]) {
        const rail = ribbon(
          curve,
          RAIL_WIDTH,
          segments,
          (side * width) / 2,
        );
        rail.translate(0, RAIL_LIFT + lift, 0);
        disposables.push(rail);
        scene.add(new THREE.Mesh(rail, railMaterial));
      }

      const lamps = createLamps(curve, width, dense ? 13 : 20);
      const traffic = createTraffic(
        curve,
        width,
        Math.max(2, Math.round((curve.getLength() / (dense ? 16 : 28)))),
      );
      props.push(lamps, traffic);
      scene.add(lamps.group, traffic.group);
    };

    lay(road.trunk, TRUNK_WIDTH, 240);
    lay(road.right, BRANCH_WIDTH, 160, 0.04);
    lay(road.left, BRANCH_WIDTH, 160, 0.08);
    lay(road.onward, BRANCH_WIDTH, 160, 0.04);

    /* One signal where the drive holds, so each pause has something to stop
     * for rather than reading as a stall. */
    [
      createSignal(road.trunk, TRUNK_WIDTH),
      createSignal(road.right, BRANCH_WIDTH),
    ].forEach((signal) => {
      props.push(signal);
      scene.add(signal.group);
    });

    /* ---- layout ------------------------------------------------------ */

    function layout() {
      const { clientWidth, clientHeight } = host!;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight, false);
      composer.setSize(clientWidth, clientHeight);
      bloom.setSize(clientWidth, clientHeight);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    }

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(host);
    layout();

    /* ---- loop -------------------------------------------------------- */

    const target = new THREE.Vector3();
    const aim = new THREE.Vector3();
    let placed = false;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let elapsed = 0;

    function render() {
      const now = performance.now();
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;

      /* Traffic runs on its own clock, not on the scroll: a road where cars
       * only move when you scroll reads as broken. Frozen under reduced
       * motion, where the journey still advances because the reader drives
       * it themselves. */
      if (!reduceMotion) {
        elapsed += delta;
        props.forEach((item) => item.update(elapsed));
      }

      const { phase, local } = phaseAt(progress());
      const pose = cameraAt(road, phase, local);

      /* Scroll arrives in steps; easing towards the pose keeps the camera
       * from stuttering. On the first frame it snaps, so landing mid-page
       * does not sweep the camera in from the start of the road. */
      const ease = placed && !reduceMotion ? 1 - Math.pow(0.0005, delta) : 1;
      placed = true;
      target.lerp(pose.position, ease);
      aim.lerp(pose.lookAt, ease);
      camera.position.copy(target);
      camera.lookAt(aim);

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
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      props.forEach((item) => item.dispose());
      disposables.forEach((item) => item.dispose());
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
