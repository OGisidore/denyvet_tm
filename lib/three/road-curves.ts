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
  /** Never driven. It exists so the fork reads as a fork. */
  left: THREE.CatmullRomCurve3;
  onward: THREE.CatmullRomCurve3;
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

  /* The drive carries straight on past the second signal. It never doubles
   * back to pick up the other lane: the whole point is to stay in the
   * vehicle, and a reversal breaks that. */
  const onward = new THREE.CatmullRomCurve3([
    v(33, 0, -29),
    v(45, 0, -43),
    v(52, 0, -62),
    v(50, 0, -84),
  ]);

  return { trunk, right, left, onward };
}

/*
 * The shot is from inside a car. The road is 11 units across for two lanes
 * each way, so a unit is a little over a metre: a driver's eye sits near 1.2
 * of them, and the car keeps to its own lane rather than straddling the
 * centre line.
 */
const CAMERA_HEIGHT = 1.35;
const CAMERA_LANE = 2.6;

/** How far down the road the camera looks, as a fraction of the curve. */
const LOOKAHEAD = 0.09;

const UP = new THREE.Vector3(0, 1, 0);
const FALLBACK_UP = new THREE.Vector3(0, 0, 1);

/** Sideways at a point on a curve, safe where the road climbs. */
function sideAt(curve: THREE.CatmullRomCurve3, t: number) {
  const tangent = curve.getTangentAt(t).normalize();
  const side = new THREE.Vector3().crossVectors(tangent, UP);
  if (side.lengthSq() < 1e-8) side.crossVectors(tangent, FALLBACK_UP);
  return side.normalize();
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function along(curve: THREE.CatmullRomCurve3, t: number) {
  const at = clamp01(t);
  const lane = sideAt(curve, at).multiplyScalar(CAMERA_LANE);
  const position = curve.getPointAt(at).add(lane);
  position.y += CAMERA_HEIGHT;

  /* The eyes follow the same lane, or the car would read as drifting across
   * the road every time it looks ahead. */
  const ahead = at + LOOKAHEAD;
  if (ahead <= 1) {
    const lookAt = curve
      .getPointAt(ahead)
      .add(sideAt(curve, ahead).multiplyScalar(CAMERA_LANE));
    lookAt.y += CAMERA_HEIGHT;
    return { position, lookAt };
  }

  /* getPointAt clamps at 1, so near the end of a curve a clamped lookahead
   * collapses onto the camera's own position and the camera stares at its
   * feet. Carry on past the end along the tangent instead. */
  const end = curve.getPointAt(1).add(sideAt(curve, 1).multiplyScalar(CAMERA_LANE));
  end.y += CAMERA_HEIGHT;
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
      /* Stopped at the intersection, under the signal. Not frozen: the camera
       * settles a little, which keeps the pause from reading as a stall. */
      const held = along(road.trunk, 1);
      held.position.y += local * 0.3;
      return held;
    }
    case PHASE.right:
      return along(road.right, local);
    case PHASE.signal: {
      /* The second beat: held at a signal, still facing down the road. */
      const held = along(road.right, 1);
      held.position.y += local * 0.3;
      return held;
    }
    case PHASE.onward:
      return along(road.onward, local);
    case PHASE.cut:
    default:
      /* The match cut. The camera is already where the drive begins, so the
       * rails line up with the photograph's light trails. */
      return along(road.trunk, 0);
  }
}
