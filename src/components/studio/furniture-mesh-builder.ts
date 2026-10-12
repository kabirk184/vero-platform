import * as THREE from "three";
import { PlacedFurniture, FURNITURE_CATALOG } from "./types";

/**
 * Shared procedural architectural furniture mesh builder
 * Used identically in 3D Spatial Studio and Real-World WebXR/Camera AR
 */
export const createArchitecturalFurnitureMesh = (
  item: PlacedFurniture,
  isSelected: boolean = false
): THREE.Group => {
  const parent = new THREE.Group();

  // Catalog definition lookup
  const cat = FURNITURE_CATALOG.find((f) => f.type === item.type);
  const fabricDef = cat?.availableFabrics?.find((f) => f.id === item.fabricId);
  const frameDef = cat?.availableFrames?.find((f) => f.id === item.frameId);

  const fabricColor = fabricDef ? fabricDef.color : "#ded9cf";
  const fabricRoughness = fabricDef ? fabricDef.roughness : 0.9;
  const frameColor = frameDef ? frameDef.color : "#423023";
  const frameMetalness = frameDef ? frameDef.metalness : 0.1;
  const frameRoughness = frameDef ? frameDef.roughness : 0.6;

  const fabricMat = new THREE.MeshStandardMaterial({
    color: fabricColor,
    roughness: fabricRoughness,
    metalness: 0.02,
  });

  const frameMat = new THREE.MeshStandardMaterial({
    color: frameColor,
    metalness: frameMetalness,
    roughness: frameRoughness,
  });

  if (item.type === "sofa") {
    // Sculptural Low Modern Sofa (2.60m x 1.04m x 0.68m)
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.04), frameMat);
    baseMesh.position.y = 0.06;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    parent.add(baseMesh);

    const seatMesh = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.32, 0.98), fabricMat);
    seatMesh.position.y = 0.28;
    seatMesh.castShadow = true;
    seatMesh.receiveShadow = true;
    parent.add(seatMesh);

    const backMesh = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.38, 0.28), fabricMat);
    backMesh.position.set(0, 0.52, -0.35);
    backMesh.castShadow = true;
    parent.add(backMesh);

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.92), fabricMat);
    leftArm.position.set(-1.14, 0.44, 0);
    leftArm.castShadow = true;
    parent.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.92), fabricMat);
    rightArm.position.set(1.14, 0.44, 0);
    rightArm.castShadow = true;
    parent.add(rightArm);
  } else if (item.type === "lounge-chair") {
    // Monolithic Bouclé Lounge Chair (0.88m x 0.82m x 0.74m)
    const seatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.34, 0.82), fabricMat);
    seatMesh.position.y = 0.26;
    seatMesh.castShadow = true;
    seatMesh.receiveShadow = true;
    parent.add(seatMesh);

    const backMesh = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.52, 0.22), fabricMat);
    backMesh.position.set(0, 0.52, -0.3);
    backMesh.castShadow = true;
    parent.add(backMesh);

    const legGeo = new THREE.CylinderGeometry(0.03, 0.025, 0.16, 16);
    const legPositions: [number, number, number][] = [
      [-0.36, 0.08, -0.32],
      [0.36, 0.08, -0.32],
      [-0.36, 0.08, 0.32],
      [0.36, 0.08, 0.32],
    ];
    legPositions.forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      parent.add(leg);
    });
  } else if (item.type === "coffee-table") {
    // Monolithic Travertine Low Plinth Table (1.60m x 0.70m x 0.32m)
    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.7), frameMat);
    topMesh.position.y = 0.3;
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    parent.add(topMesh);

    const slab1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.6), frameMat);
    slab1.position.set(-0.55, 0.13, 0);
    slab1.castShadow = true;
    parent.add(slab1);

    const slab2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.6), frameMat);
    slab2.position.set(0.55, 0.13, 0);
    slab2.castShadow = true;
    parent.add(slab2);
  } else if (item.type === "floor-lamp") {
    // Cantilevered Architectural Luminaire (0.45m x 1.85m)
    const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 32), frameMat);
    baseMesh.position.y = 0.015;
    baseMesh.castShadow = true;
    parent.add(baseMesh);

    const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.85, 16), frameMat);
    stemMesh.position.set(0, 0.93, 0);
    stemMesh.castShadow = true;
    parent.add(stemMesh);

    const shadeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 0.22, 32, 1, true),
      fabricMat
    );
    shadeMesh.position.set(0, 1.76, 0);
    shadeMesh.castShadow = true;
    parent.add(shadeMesh);
  } else if (item.type === "dining-table") {
    // Architectural Trestle Table (2.80m x 1.05m x 0.75m)
    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.05), frameMat);
    topMesh.position.y = 0.74;
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    parent.add(topMesh);

    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.8), frameMat);
    leg1.position.set(-1.0, 0.35, 0);
    leg1.castShadow = true;
    parent.add(leg1);

    const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.8), frameMat);
    leg2.position.set(1.0, 0.35, 0);
    leg2.castShadow = true;
    parent.add(leg2);
  } else if (item.type === "dining-chair") {
    // Architectural Solid Ash Dining Chair (0.52m x 0.54m x 0.79m)
    const seatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.46), frameMat);
    seatMesh.position.y = 0.44;
    seatMesh.castShadow = true;
    parent.add(seatMesh);

    const backMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.04), frameMat);
    backMesh.position.set(0, 0.62, -0.21);
    backMesh.castShadow = true;
    parent.add(backMesh);

    const legGeo = new THREE.CylinderGeometry(0.02, 0.015, 0.44, 16);
    [[-0.2, 0.22, -0.19], [0.2, 0.22, -0.19], [-0.2, 0.22, 0.19], [0.2, 0.22, 0.19]].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      parent.add(leg);
    });
  } else if (item.type === "bed") {
    // Low Platform Bed (2.20m x 2.30m x 0.65m)
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 2.3), frameMat);
    baseMesh.position.y = 0.11;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    parent.add(baseMesh);

    const mattressMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.26, 2.0), fabricMat);
    mattressMesh.position.set(0, 0.35, -0.05);
    mattressMesh.castShadow = true;
    parent.add(mattressMesh);

    const headboardMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.18), fabricMat);
    headboardMesh.position.set(0, 0.5, -1.06);
    headboardMesh.castShadow = true;
    parent.add(headboardMesh);
  } else if (item.type === "cabinet") {
    // Linear Fluted Oak Credenza (2.10m x 0.48m x 0.72m)
    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.58, 0.48), frameMat);
    bodyMesh.position.y = 0.43;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    parent.add(bodyMesh);

    const legGeo = new THREE.CylinderGeometry(0.025, 0.02, 0.14, 16);
    [[-0.95, 0.07, -0.18], [0.95, 0.07, -0.18], [-0.95, 0.07, 0.18], [0.95, 0.07, 0.18]].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, frameMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      parent.add(leg);
    });
  } else if (item.type === "desk") {
    // Executive Writing Bureau (1.90m x 0.85m x 0.74m)
    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.85), frameMat);
    topMesh.position.y = 0.7;
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    parent.add(topMesh);

    const blotter = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.005, 0.55), fabricMat);
    blotter.position.set(0, 0.743, 0.05);
    parent.add(blotter);

    const sidePanel1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.8), frameMat);
    sidePanel1.position.set(-0.85, 0.33, 0);
    sidePanel1.castShadow = true;
    parent.add(sidePanel1);

    const sidePanel2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.8), frameMat);
    sidePanel2.position.set(0.85, 0.33, 0);
    sidePanel2.castShadow = true;
    parent.add(sidePanel2);
  } else if (item.type === "rug") {
    // Architectural Berber Wool Rug (3.00m x 2.40m x 0.02m)
    const rugMesh = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.02, 2.4), fabricMat);
    rugMesh.position.y = 0.01;
    rugMesh.receiveShadow = true;
    parent.add(rugMesh);
  } else if (item.type === "mirror") {
    // Full-Length Monolithic Bronzed Mirror (0.90m x 0.08m x 2.20m)
    const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 0.06), frameMat);
    frameMesh.position.set(0, 1.1, 0);
    frameMesh.rotation.x = -0.06; // architectural relaxed wall lean
    frameMesh.castShadow = true;
    parent.add(frameMesh);

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x3d352e,
      roughness: 0.08,
      metalness: 0.92,
    });
    const glassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.12, 0.01), glassMat);
    glassMesh.position.set(0, 1.1, 0.03);
    glassMesh.rotation.x = -0.06;
    parent.add(glassMesh);
  } else if (item.type === "plant") {
    // Architectural Ficus in Terracotta (0.75m x 0.75m x 1.95m)
    const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.55, 32), frameMat);
    potMesh.position.y = 0.275;
    potMesh.castShadow = true;
    parent.add(potMesh);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.2, 12), trunkMat);
    trunk.position.set(0, 0.95, 0);
    trunk.castShadow = true;
    parent.add(trunk);

    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2b3b28, roughness: 0.5 });
    const foliageGeo = new THREE.DodecahedronGeometry(0.38, 1);
    [[0, 1.45, 0], [0.15, 1.65, 0.1], [-0.15, 1.55, -0.1], [0, 1.8, 0]].forEach(([fx, fy, fz]) => {
      const f = new THREE.Mesh(foliageGeo, foliageMat);
      f.position.set(fx, fy, fz);
      f.scale.set(0.9, 1.1, 0.9);
      f.castShadow = true;
      parent.add(f);
    });
  } else {
    // Sculptural Cylinder Side Table / Decor Vessel
    const plinthMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.48, 32), frameMat);
    plinthMesh.position.y = 0.24;
    plinthMesh.castShadow = true;
    parent.add(plinthMesh);
  }

  // Selected state indicator (Thin restrained architectural outline box)
  if (isSelected) {
    const box = new THREE.Box3().setFromObject(parent);
    const size = new THREE.Vector3();
    box.getSize(size);

    const wireGeo = new THREE.BoxGeometry(size.x + 0.06, size.y + 0.04, size.z + 0.06);
    const edges = new THREE.EdgesGeometry(wireGeo);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xe8e3da, transparent: true, opacity: 0.75 })
    );
    line.position.y = size.y / 2;
    parent.add(line);
  }

  parent.userData = { instanceId: item.instanceId, type: item.type };
  return parent;
};
