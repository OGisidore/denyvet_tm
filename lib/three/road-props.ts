import * as THREE from "three";

/*
 * What populates the road: lamp posts along its edges, and traffic on it.
 *
 * Everything is instanced. A lamp is two instances (a dark post and a hot
 * head) and a car is three (a body and two lights), so a busy interchange
 * still costs a handful of draw calls.
 */

const UP = new THREE.Vector3(0, 1, 0);
const FALLBACK_UP = new THREE.Vector3(0, 0, 1);
const ORIGIN = new THREE.Vector3();

/* Scratch objects. Traffic is re-placed every frame, so allocating a Matrix4
 * and a Quaternion per car per frame would hand the collector a steady diet
 * of garbage for no reason. */
const _tangent = new THREE.Vector3();
const _side = new THREE.Vector3();
const _position = new THREE.Vector3();
const _rotation = new THREE.Matrix4();
const _quaternion = new THREE.Quaternion();

/** The sideways direction at a point on a curve, safe where it climbs. */
function sideAt(curve: THREE.Curve<THREE.Vector3>, t: number) {
  curve.getTangentAt(t, _tangent).normalize();
  _side.crossVectors(_tangent, UP);
  if (_side.lengthSq() < 1e-8) _side.crossVectors(_tangent, FALLBACK_UP);
  _side.normalize();
  return { tangent: _tangent, side: _side };
}

function place(
  matrix: THREE.Matrix4,
  point: THREE.Vector3,
  side: THREE.Vector3,
  tangent: THREE.Vector3,
  lateral: number,
  height: number,
  scale: THREE.Vector3,
) {
  _position.copy(point).addScaledVector(side, lateral);
  _position.y += height;
  _rotation.lookAt(ORIGIN, tangent, UP);
  _quaternion.setFromRotationMatrix(_rotation);
  matrix.compose(_position, _quaternion, scale);
}

export type Props = {
  group: THREE.Group;
  update(time: number): void;
  dispose(): void;
};

const POST_HEIGHT = 5.5;

export function createLamps(
  curve: THREE.Curve<THREE.Vector3>,
  width: number,
  spacing: number,
): Props {
  const count = Math.max(2, Math.floor(curve.getLength() / spacing)) * 2;

  const postGeometry = new THREE.BoxGeometry(0.22, POST_HEIGHT, 0.22);
  const postMaterial = new THREE.MeshBasicMaterial({ color: 0x2a2118 });
  const headGeometry = new THREE.SphereGeometry(0.72, 10, 8);
  const headMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd9a0,
    toneMapped: false,
  });

  const posts = new THREE.InstancedMesh(postGeometry, postMaterial, count);
  const heads = new THREE.InstancedMesh(headGeometry, headMaterial, count);

  const matrix = new THREE.Matrix4();
  const one = new THREE.Vector3(1, 1, 1);
  const lateral = width / 2 + 1.1;

  for (let i = 0; i < count; i++) {
    const t = Math.min(0.999, (Math.floor(i / 2) + 0.5) / (count / 2));
    const offset = i % 2 === 0 ? -lateral : lateral;
    const point = curve.getPointAt(t);
    const { tangent, side } = sideAt(curve, t);

    place(matrix, point, side, tangent, offset, POST_HEIGHT / 2, one);
    posts.setMatrixAt(i, matrix);

    place(matrix, point, side, tangent, offset, POST_HEIGHT, one);
    heads.setMatrixAt(i, matrix);
  }
  posts.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;

  const group = new THREE.Group();
  group.add(posts, heads);

  return {
    group,
    update() {},
    dispose() {
      postGeometry.dispose();
      postMaterial.dispose();
      headGeometry.dispose();
      headMaterial.dispose();
      posts.dispose();
      heads.dispose();
    },
  };
}

export function createTraffic(
  curve: THREE.Curve<THREE.Vector3>,
  width: number,
  count: number,
): Props {
  const bodyGeometry = new THREE.BoxGeometry(1.7, 1.2, 4);
  const bodyMaterial = new THREE.MeshBasicMaterial({ color: 0x15151a });
  const lightGeometry = new THREE.SphereGeometry(0.26, 8, 6);
  const headMaterial = new THREE.MeshBasicMaterial({
    color: 0xeaf2ff,
    toneMapped: false,
  });
  const tailMaterial = new THREE.MeshBasicMaterial({
    color: 0xff2d2d,
    toneMapped: false,
  });

  const bodies = new THREE.InstancedMesh(bodyGeometry, bodyMaterial, count);
  const heads = new THREE.InstancedMesh(lightGeometry, headMaterial, count);
  const tails = new THREE.InstancedMesh(lightGeometry, tailMaterial, count);

  /* Each car gets its own starting point and speed, so the traffic never
   * falls into a visible rhythm. */
  const cars = Array.from({ length: count }, (_, i) => ({
    offset: i / count,
    speed: 0.012 + ((i * 37) % 11) * 0.0016,
    lane: i % 2 === 0 ? -width * 0.22 : width * 0.22,
  }));

  const matrix = new THREE.Matrix4();
  const one = new THREE.Vector3(1, 1, 1);
  const lightScale = new THREE.Vector3(1, 1, 1);
  const lamp = new THREE.Vector3();

  function update(time: number) {
    cars.forEach((car, i) => {
      /* Cars on the left lane run the other way, as they do on the plate. */
      const forward = car.lane < 0;
      const raw = car.offset + time * car.speed * (forward ? 1 : -1);
      const t = Math.min(0.999, Math.max(0.001, ((raw % 1) + 1) % 1));

      const point = curve.getPointAt(t);
      const { tangent, side } = sideAt(curve, t);

      place(matrix, point, side, tangent, car.lane, 0.7, one);
      bodies.setMatrixAt(i, matrix);

      const nose = forward ? 1.9 : -1.9;
      lamp.copy(point).addScaledVector(tangent, nose);
      place(matrix, lamp, side, tangent, car.lane, 0.6, lightScale);
      heads.setMatrixAt(i, matrix);

      lamp.copy(point).addScaledVector(tangent, -nose);
      place(matrix, lamp, side, tangent, car.lane, 0.6, lightScale);
      tails.setMatrixAt(i, matrix);
    });
    bodies.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    tails.instanceMatrix.needsUpdate = true;
  }

  update(0);

  const group = new THREE.Group();
  group.add(bodies, heads, tails);

  return {
    group,
    update,
    dispose() {
      bodyGeometry.dispose();
      bodyMaterial.dispose();
      lightGeometry.dispose();
      headMaterial.dispose();
      tailMaterial.dispose();
      bodies.dispose();
      heads.dispose();
      tails.dispose();
    },
  };
}

const SIGNAL_HEIGHT = 6.2;

/**
 * A traffic signal on a mast beside the road, at the end of a curve.
 *
 * It marks the beats where the drive holds: without something to stop for,
 * a pause in the middle of a road reads as a stall rather than a moment.
 */
export function createSignal(
  curve: THREE.Curve<THREE.Vector3>,
  width: number,
): Props {
  const group = new THREE.Group();
  const made: { dispose(): void }[] = [];

  /* Stand it past the end of the curve, so it faces the camera that holds
   * there rather than sitting beside or behind it. */
  const point = curve.getPointAt(1);
  const { tangent, side } = sideAt(curve, 1);
  const base = point
    .clone()
    .addScaledVector(tangent, 11)
    .addScaledVector(side, width / 2 + 1.4);

  const dark = new THREE.MeshBasicMaterial({ color: 0x24201c });
  made.push(dark);

  const mastGeometry = new THREE.BoxGeometry(0.26, SIGNAL_HEIGHT, 0.26);
  const mast = new THREE.Mesh(mastGeometry, dark);
  mast.position.copy(base).setY(base.y + SIGNAL_HEIGHT / 2);
  made.push(mastGeometry);
  group.add(mast);

  const housingGeometry = new THREE.BoxGeometry(1, 2.6, 0.9);
  const housing = new THREE.Mesh(housingGeometry, dark);
  housing.position.copy(base).setY(base.y + SIGNAL_HEIGHT);
  housing.lookAt(housing.position.clone().addScaledVector(tangent, -1));
  made.push(housingGeometry);
  group.add(housing);

  /* Green is lit: the drive is held by the story, not by the rules of the
   * road, and a red light would say the opposite of "carry on". */
  const lensGeometry = new THREE.SphereGeometry(0.4, 10, 8);
  made.push(lensGeometry);
  const lenses: [number, number][] = [
    [0x3a1414, 0.85],
    [0x3a3014, 0],
    [0x5bff8f, -0.85],
  ];
  lenses.forEach(([color, offset]) => {
    const material = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    made.push(material);
    const lens = new THREE.Mesh(lensGeometry, material);
    lens.position
      .copy(housing.position)
      .addScaledVector(tangent, -0.75)
      .setY(housing.position.y + offset);
    group.add(lens);
  });

  return {
    group,
    update() {},
    dispose() {
      made.forEach((item) => item.dispose());
    },
  };
}
