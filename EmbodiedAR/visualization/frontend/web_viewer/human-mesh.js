// A null human or explicit mesh_clear clears the display; null mesh fields mean no update.
export function createHumanMeshUpdater(mesh, THREE) {
  const geometry = mesh.geometry;
  let lastMeshSeq = null;
  let indexInitialized = false;
  let normalsFrame = 0;
  mesh.visible = false;

  return (human) => {
    if (human === null || human?.mesh_clear === true) {
      mesh.visible = false;
      lastMeshSeq = null;
      return;
    }

    const vertices = human?.vertices;
    const faces = human?.faces;
    const meshSeq = human?.mesh_seq ?? null;
    if (
      meshSeq === null ||
      meshSeq === lastMeshSeq ||
      !Array.isArray(vertices) || vertices.length === 0 ||
      !Array.isArray(faces) || faces.length === 0
    ) {
      return;
    }

    const flatVertices = new Float32Array(vertices.flat());
    const positionAttr = geometry.getAttribute("position");
    if (positionAttr && positionAttr.array.length === flatVertices.length) {
      positionAttr.array.set(flatVertices);
      positionAttr.needsUpdate = true;
    } else {
      geometry.setAttribute("position", new THREE.BufferAttribute(flatVertices, 3));
    }

    if (!indexInitialized) {
      geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(faces.flat()), 1));
      indexInitialized = true;
    }

    normalsFrame += 1;
    if (normalsFrame % 6 === 1) {
      geometry.computeVertexNormals();
    }
    geometry.computeBoundingSphere();
    lastMeshSeq = meshSeq;
    mesh.visible = true;
  };
}
