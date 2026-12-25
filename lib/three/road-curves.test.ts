import { describe, expect, test } from "vitest";

import { PHASE } from "@/lib/scroll/progress";
import { cameraAt, createRoad } from "./road-curves";

const road = createRoad();

function endpoints(curve: { points: { x: number; y: number; z: number }[] }) {
  return { first: curve.points[0], last: curve.points[curve.points.length - 1] };
}

describe("createRoad", () => {
  test("both branches start where the trunk ends", () => {
    const fork = endpoints(road.trunk).last;
    expect(endpoints(road.right).first).toEqual(fork);
    expect(endpoints(road.left).first).toEqual(fork);
  });

  test("the road carries on from where the right branch ends", () => {
    expect(endpoints(road.onward).first).toEqual(endpoints(road.right).last);
  });

  /* The left branch is scenery. The drive never takes it: coming back to
   * pick up another lane breaks the sense of being in the vehicle. */
  test("keeps the left branch at road level, as scenery", () => {
    const highest = Math.max(...road.left.points.map((p) => p.y));
    expect(highest).toBeLessThan(1);
  });

  test("never climbs away from the road", () => {
    const all = [road.trunk, road.right, road.left, road.onward];
    const highest = Math.max(...all.flatMap((c) => c.points.map((p) => p.y)));
    expect(highest).toBeLessThan(1);
  });
});

describe("cameraAt", () => {
  test("advances along the trunk as the phase progresses", () => {
    const start = road.trunk.getPointAt(0);
    const travelled = [0, 0.5, 1].map((local) =>
      cameraAt(road, PHASE.trunk, local).position.distanceTo(start),
    );
    expect(travelled[1]).toBeGreaterThan(travelled[0]);
    expect(travelled[2]).toBeGreaterThan(travelled[1]);
  });

  test("looks further down the road than it stands", () => {
    const start = road.trunk.getPointAt(0);
    const { position, lookAt } = cameraAt(road, PHASE.trunk, 0.3);
    expect(lookAt.distanceTo(start)).toBeGreaterThan(position.distanceTo(start));
  });

  /* The shot is from inside a car. The road is 11 units across for two lanes
   * each way, so a unit is a little over a metre and a driver's eye sits
   * near 1.2 of them. Anything much higher reads as a bus or a drone. */
  test("rides at a driver's eye height, not a roof's", () => {
    const onRoad = road.trunk.getPointAt(0.5).y;
    const eye = cameraAt(road, PHASE.trunk, 0.5).position.y - onRoad;
    expect(eye).toBeGreaterThan(0.9);
    expect(eye).toBeLessThan(2);
  });

  test("sits in a lane, not astride the centre line", () => {
    const centre = road.trunk.getPointAt(0.5);
    const { position } = cameraAt(road, PHASE.trunk, 0.5);
    const lateral = Math.hypot(position.x - centre.x, position.z - centre.z);
    expect(lateral).toBeGreaterThan(1);
    expect(lateral).toBeLessThan(4);
  });

  /* getPointAt clamps at 1, so a naive lookahead at the end of a curve
   * returns the camera's own position and the camera stares at its feet. */
  test("still looks ahead at the very end of a curve", () => {
    const { position, lookAt } = cameraAt(road, PHASE.trunk, 1);
    const flat = position.clone();
    flat.y = lookAt.y;
    expect(flat.distanceTo(lookAt)).toBeGreaterThan(1);
  });

  test("looks into the fork rather than straight down at the junction", () => {
    const { position, lookAt } = cameraAt(road, PHASE.junction, 0.5);
    const flat = position.clone();
    flat.y = lookAt.y;
    expect(flat.distanceTo(lookAt)).toBeGreaterThan(1);
  });

  /* Each stop is a beat with a signal, not a reversal. */
  test("holds still at the second signal", () => {
    const a = cameraAt(road, PHASE.signal, 0).position;
    const b = cameraAt(road, PHASE.signal, 1).position;
    expect(a.distanceTo(b)).toBeLessThan(2);
  });

  test("waits at the second signal where the right branch ended", () => {
    const endOfRight = cameraAt(road, PHASE.right, 1).position;
    expect(cameraAt(road, PHASE.signal, 0).position.distanceTo(endOfRight)).toBeLessThan(2);
  });

  test("carries straight on from the second signal", () => {
    const wait = cameraAt(road, PHASE.signal, 1).position;
    expect(cameraAt(road, PHASE.onward, 0).position.distanceTo(wait)).toBeLessThan(2);
  });

  test("advances along the continuation", () => {
    const start = road.onward.getPointAt(0);
    const travelled = [0, 0.5, 1].map((l) =>
      cameraAt(road, PHASE.onward, l).position.distanceTo(start),
    );
    expect(travelled[1]).toBeGreaterThan(travelled[0]);
    expect(travelled[2]).toBeGreaterThan(travelled[1]);
  });

  test("holds still at the junction", () => {
    const a = cameraAt(road, PHASE.junction, 0).position;
    const b = cameraAt(road, PHASE.junction, 1).position;
    expect(a.distanceTo(b)).toBeLessThan(2);
  });

  test("starts the right branch where the trunk ended", () => {
    const endOfTrunk = cameraAt(road, PHASE.trunk, 1).position;
    const startOfRight = cameraAt(road, PHASE.right, 0).position;
    expect(startOfRight.distanceTo(endOfTrunk)).toBeLessThan(2);
  });

});
