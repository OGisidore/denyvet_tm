import * as THREE from "three";

/*
 * A flat ribbon laid along a curve: the tarmac, and the glowing rails that
 * run beside it.
 *
 * UVs are the contract with the road material: u runs across the ribbon from
 * 0 to 1, v runs along it from 0 to 1. Lane markings are drawn from those,
 * so they stay sharp at any zoom and cost no texture.
 */

const UP = new THREE.Vector3(0, 1, 0);
const FALLBACK_UP = new THREE.Vector3(0, 0, 1);

/**
 * @param width  the ribbon's width in world units
 * @param segments  how many samples along the curve; vertices are segments + 1
 * @param offset  shifts the ribbon sideways, for rails beside the road
 */
export function ribbon(
  curve: THREE.Curve<THREE.Vector3>,
  width: number,
  segments: number,
  offset = 0,
) {
  const half = width / 2;
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices = new Uint32Array(segments * 6);

  const point = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, point);
    curve.getTangentAt(t, tangent).normalize();

    /* Where the road climbs vertically the tangent lines up with the up axis
     * and the cross product collapses. Swap in another reference so the
     * ribbon keeps its width instead of pinching shut. */
    side.crossVectors(tangent, UP);
    if (side.lengthSq() < 1e-8) side.crossVectors(tangent, FALLBACK_UP);
    side.normalize();

    const cx = point.x + side.x * offset;
    const cy = point.y + side.y * offset;
    const cz = point.z + side.z * offset;

    const p = i * 6;
    positions[p] = cx - side.x * half;
    positions[p + 1] = cy - side.y * half;
    positions[p + 2] = cz - side.z * half;
    positions[p + 3] = cx + side.x * half;
    positions[p + 4] = cy + side.y * half;
    positions[p + 5] = cz + side.z * half;

    const q = i * 4;
    uvs[q] = 0;
    uvs[q + 1] = t;
    uvs[q + 2] = 1;
    uvs[q + 3] = t;
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const o = i * 6;
    indices[o] = a;
    indices[o + 1] = a + 1;
    indices[o + 2] = a + 2;
    indices[o + 3] = a + 1;
    indices[o + 4] = a + 3;
    indices[o + 5] = a + 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  return geometry;
}
