import { describe, expect, test } from "vitest";
import * as THREE from "three";

import { ribbon } from "./road-geometry";

const curve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 10),
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0, 0, -10),
]);

describe("ribbon", () => {
  test("emits two vertices per sample along the curve", () => {
    const geometry = ribbon(curve, 8, 20);
    expect(geometry.getAttribute("position").count).toBe(2 * (20 + 1));
  });

  test("spans the full width across u and the full length along v", () => {
    const uv = ribbon(curve, 8, 20).getAttribute("uv");
    const us: number[] = [];
    const vs: number[] = [];
    for (let i = 0; i < uv.count; i++) {
      us.push(uv.getX(i));
      vs.push(uv.getY(i));
    }
    expect(Math.min(...us)).toBe(0);
    expect(Math.max(...us)).toBe(1);
    expect(Math.min(...vs)).toBe(0);
    expect(Math.max(...vs)).toBe(1);
  });

  test("lays the surface at the requested width", () => {
    const width = 8;
    const position = ribbon(curve, width, 20).getAttribute("position");
    const left = new THREE.Vector3().fromBufferAttribute(position, 0);
    const right = new THREE.Vector3().fromBufferAttribute(position, 1);
    expect(left.distanceTo(right)).toBeCloseTo(width);
  });

  test("builds two triangles per segment", () => {
    const geometry = ribbon(curve, 8, 20);
    expect(geometry.getIndex()?.count).toBe(20 * 6);
  });

  /* The transfer curve climbs steeply. Where a tangent nears vertical the
   * usual cross product with the up axis collapses, and the ribbon would
   * pinch to nothing. */
  test("keeps its width where the curve climbs vertically", () => {
    const vertical = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 10, 0),
      new THREE.Vector3(0, 20, 0),
    ]);
    const position = ribbon(vertical, 8, 20).getAttribute("position");
    for (let i = 0; i < position.count; i += 2) {
      const left = new THREE.Vector3().fromBufferAttribute(position, i);
      const right = new THREE.Vector3().fromBufferAttribute(position, i + 1);
      expect(left.distanceTo(right)).toBeCloseTo(8);
    }
  });

  test("keeps the surface flat on a flat curve", () => {
    const position = ribbon(curve, 8, 20).getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      expect(position.getY(i)).toBeCloseTo(0);
    }
  });
});
