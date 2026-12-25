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

  test("the transfer curve joins the right branch's end to the left branch's start", () => {
    expect(endpoints(road.transfer).first).toEqual(endpoints(road.right).last);
    expect(endpoints(road.transfer).last).toEqual(endpoints(road.left).first);
  });

  test("the transfer curve rises above the interchange", () => {
    const highest = Math.max(...road.transfer.points.map((p) => p.y));
    const roadLevel = Math.max(...road.trunk.points.map((p) => p.y));
    expect(highest).toBeGreaterThan(roadLevel + 10);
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

  test("rides above the road surface", () => {
    const onRoad = road.trunk.getPointAt(0.5).y;
    expect(cameraAt(road, PHASE.trunk, 0.5).position.y).toBeGreaterThan(onRoad);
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

  /* The flyover is the breath between two products. Following the transfer
   * curve's tangent points the camera at empty sky; it has to keep the
   * interchange in frame, which is the whole reason for the move. */
  test("keeps the interchange in frame throughout the flyover", () => {
    const fork = road.trunk.getPointAt(1);
    [0, 0.25, 0.5, 0.75, 1].forEach((local) => {
      expect(cameraAt(road, PHASE.flyover, local).lookAt.distanceTo(fork)).toBeLessThan(6);
    });
  });

  test("climbs well above the road during the flyover", () => {
    const high = cameraAt(road, PHASE.flyover, 0.5).position.y;
    expect(high).toBeGreaterThan(20);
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

  test("ends the flyover where the left branch begins", () => {
    const endOfFlyover = cameraAt(road, PHASE.flyover, 1).position;
    const startOfLeft = cameraAt(road, PHASE.left, 0).position;
    expect(endOfFlyover.distanceTo(startOfLeft)).toBeLessThan(2);
  });
});
