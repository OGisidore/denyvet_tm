import * as THREE from "three";

import { PHASE } from "@/lib/scroll/progress";

/*
 * The interchange, as four curves.
 *
 * Both branches start at the trunk's last point, so the junction is continuous
 * by construction rather than by eye. The transfer curve exists only for the
 * flyover: a camera committed to the right branch has no other way back to the
 * left one.
 *
 * Control points are laid out to match the photograph's composition. They are
 * meant to be adjusted by eye — see the spec's "ce qui reste au constructeur".
 */

const FORK = new THREE.Vector3(0, 0, 0);

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export type Road = {
  trunk: THREE.CatmullRomCurve3;
  right: THREE.CatmullRomCurve3;
  left: THREE.CatmullRomCurve3;
  transfer: THREE.CatmullRomCurve3;
};

export function createRoad(): Road {
  /* The daily road. Gently sinuous, so the drive is not a corridor. */
  const trunk = new THREE.CatmullRomCurve3([
    v(2, 0, 64),
    v(1.5, 0, 46),
    v(-1.5, 0, 28),
    v(0.5, 0, 12),
    FORK.clone(),
  ]);

  const right = new THREE.CatmullRomCurve3([
    FORK.clone(),
    v(7, 0, -13),
    v(18, 0, -23),
    v(33, 0, -29),
  ]);

  const left = new THREE.CatmullRomCurve3([
    FORK.clone(),
    v(-8, 0, -13),
    v(-20, 0, -23),
    v(-35, 0, -29),
  ]);

  /* Up, back over the interchange, and down onto the fork again. */
  const transfer = new THREE.CatmullRomCurve3([
    v(33, 0, -29),
    v(40, 20, -8),
    v(14, 34, 22),
    v(-10, 24, 16),
    FORK.clone(),
  ]);

  return { trunk, right, left, transfer };
}

/** How high the camera rides above the tarmac. */
const CAMERA_HEIGHT = 7.5;

/** How far down the road the camera looks, as a fraction of the curve. */
const LOOKAHEAD = 0.09;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function along(curve: THREE.CatmullRomCurve3, t: number) {
  const at = clamp01(t);
  const position = curve.getPointAt(at);
  position.y += CAMERA_HEIGHT;

  const ahead = at + LOOKAHEAD;
  if (ahead <= 1) return { position, lookAt: curve.getPointAt(ahead) };

  /* getPointAt clamps at 1, so near the end of a curve a clamped lookahead
   * collapses onto the camera's own position and the camera stares at its
   * feet. Carry on past the end along the tangent instead. */
  const end = curve.getPointAt(1);
  const tangent = curve.getTangentAt(1).normalize();
  const lookAt = end.addScaledVector(tangent, (ahead - 1) * curve.getLength());
  return { position, lookAt };
}

/** Where the camera stands and what it looks at, for a phase and its local progress. */
export function cameraAt(road: Road, phase: number, local: number) {
  switch (phase) {
    case PHASE.trunk:
      return along(road.trunk, local);
    case PHASE.junction: {
      /* Stopped at the intersection. Not frozen: the camera settles a little,
       * which keeps the pause from reading as a stall. */
      const held = along(road.trunk, 1);
      held.position.y += local * 0.3;
      return held;
    }
    case PHASE.right:
      return along(road.right, local);
    case PHASE.flyover: {
      /* Rising over the interchange, eyes on it the whole way. Following the
       * transfer curve's tangent here would point the camera at empty sky;
       * the move exists to show the fork again before choosing the other
       * branch, so the fork is what it looks at. */
      const { position } = along(road.transfer, local);
      return { position, lookAt: road.trunk.getPointAt(1) };
    }
    case PHASE.left:
      return along(road.left, local);
    case PHASE.cut:
    default:
      /* The match cut. The camera is already where the drive begins, so the
       * rails line up with the photograph's light trails. */
      return along(road.trunk, 0);
  }
}
