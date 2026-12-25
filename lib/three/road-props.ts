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

/** The sideways direction at a point on a curve, safe where it climbs. */
function sideAt(curve: THREE.Curve<THREE.Vector3>, t: number) {
  const tangent = curve.getTangentAt(t).normalize();
  const side = new THREE.Vector3().crossVectors(tangent, UP);
  if (side.lengthSq() < 1e-8) side.crossVectors(tangent, FALLBACK_UP);
  return { tangent, side: side.normalize() };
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
  const position = point.clone().addScaledVector(side, lateral);
  position.y += height;
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().lookAt(new THREE.Vector3(), tangent, UP),
  );
  matrix.compose(position, quaternion, scale);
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
      const lit = point.clone().addScaledVector(tangent, nose);
      place(matrix, lit, side, tangent, car.lane, 0.6, lightScale);
      heads.setMatrixAt(i, matrix);

      const back = point.clone().addScaledVector(tangent, -nose);
      place(matrix, back, side, tangent, car.lane, 0.6, lightScale);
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
