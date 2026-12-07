import * as THREE from 'three';

export interface CharacterRig {
  root: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  marker?: THREE.Group;
}

export function createBlockyCharacter(options: {
  shirtColor: number;
  pantsColor?: number;
  skinColor?: number;
  hairColor?: number;
  visorColor?: number;
  hasHat?: boolean;
  isNpc?: boolean;
  completed?: boolean;
}): CharacterRig {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: options.skinColor ?? 0xf4c794 });
  const shirtMat = new THREE.MeshLambertMaterial({ color: options.shirtColor });
  const pantsMat = new THREE.MeshLambertMaterial({ color: options.pantsColor ?? 0x991b1b });
  const hairMat = new THREE.MeshLambertMaterial({ color: options.hairColor ?? 0x292524 });

  // Ground shadow disc (lightweight, zero GPU shadowmap cost on Chromebooks)
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.65, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.32, 0.72, 0.34);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.2, 0.36, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.2, 0.36, 0);
  root.add(leftLeg, rightLeg);

  // Torso (school/detective uniform style)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.85, 0.44), shirtMat);
  torso.position.y = 1.15;
  root.add(torso);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.26, 0.72, 0.28);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.58, 1.15, 0);
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.58, 1.15, 0);
  root.add(leftArm, rightArm);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.7, 0.7), skinMat);
  head.position.y = 1.95;
  root.add(head);

  // Hair / Cap
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.74), hairMat);
  hairTop.position.set(0, 2.24, 0);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.16), hairMat);
  hairBack.position.set(0, 2.02, 0.3);
  root.add(hairTop, hairBack);

  if (options.hasHat) {
    const hatBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.62, 0.1, 8),
      new THREE.MeshLambertMaterial({ color: 0x92400e })
    );
    hatBrim.position.y = 2.34;
    const hatCrown = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.25, 0.58),
      new THREE.MeshLambertMaterial({ color: 0xb45309 })
    );
    hatCrown.position.y = 2.48;
    root.add(hatBrim, hatCrown);
  }

  // Eyes / Cyber Visor (facing -Z forward)
  if (options.visorColor) {
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.16, 0.08),
      new THREE.MeshBasicMaterial({ color: options.visorColor })
    );
    visor.position.set(0, 1.96, -0.36);
    root.add(visor);
  } else {
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.06), eyeMat);
    eyeL.position.set(-0.16, 1.96, -0.35);
    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.06), eyeMat);
    eyeR.position.set(0.16, 1.96, -0.35);
    root.add(eyeL, eyeR);
  }

  // NPC Quest Marker ('!' or Checkmark)
  let marker: THREE.Group | undefined;
  if (options.isNpc) {
    marker = new THREE.Group();
    marker.position.y = 2.85;
    const color = options.completed ? 0x10b981 : 0xfbbf24;
    const mat = new THREE.MeshBasicMaterial({ color });
    if (options.completed) {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat);
      marker.add(orb);
    } else {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), mat);
      bar.position.y = 0.18;
      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), mat);
      dot.position.y = -0.15;
      marker.add(bar, dot);
    }
    root.add(marker);
  }

  return { root, leftArm, rightArm, leftLeg, rightLeg, marker };
}

export function createLowPolyTree(
  style: 'green' | 'sakura' | 'palm' | 'cyber' | 'coral',
  x: number,
  z: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  if (style === 'palm') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.32, 3.6, 6),
      new THREE.MeshLambertMaterial({ color: 0x8b5a2b })
    );
    trunk.position.y = 1.8;
    g.add(trunk);
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x38a169 });
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 4), leafMat);
      leaf.position.y = 3.6;
      leaf.rotation.z = Math.PI / 3;
      leaf.rotation.y = (i * Math.PI) / 2;
      g.add(leaf);
    }
  } else if (style === 'coral') {
    const colors = [0xec4899, 0xa855f7, 0x06b6d4, 0xf97316];
    const c = colors[Math.abs(Math.round(x + z)) % colors.length];
    const mat = new THREE.MeshLambertMaterial({ color: c });
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 2.4, 6), mat);
    stalk.position.y = 1.2;
    const branch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 0), mat);
    branch.position.y = 2.4;
    g.add(stalk, branch);
  } else if (style === 'cyber') {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.25, 3.2, 6),
      new THREE.MeshLambertMaterial({ color: 0x334155 })
    );
    pole.position.y = 1.6;
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.1, 0),
      new THREE.MeshLambertMaterial({ color: 0x818cf8 })
    );
    crystal.position.y = 3.5;
    g.add(pole, crystal);
  } else {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.36, 2.0, 6),
      new THREE.MeshLambertMaterial({ color: 0x7c4a2d })
    );
    trunk.position.y = 1.0;
    const foliageColor = style === 'sakura' ? 0xf9a8d4 : 0x2f9e44;
    const foliageMat = new THREE.MeshLambertMaterial({ color: foliageColor });
    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 0), foliageMat);
    crown1.position.y = 2.9;
    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), foliageMat);
    crown2.position.set(0.35, 3.8, 0.15);
    g.add(trunk, crown1, crown2);
  }

  return g;
}

export function createBiomeBuilding(
  style: 'village' | 'desert' | 'sakura' | 'noc' | 'underwater',
  x: number,
  z: number,
  label: string
): { mesh: THREE.Group; collider: { minX: number; maxX: number; minZ: number; maxZ: number } } {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  if (style === 'village') {
    // Indonesian school / Bali pitched roof Lab TJKT
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(8, 3.6, 6),
      new THREE.MeshLambertMaterial({ color: 0xf1f5f9 })
    );
    base.position.y = 1.8;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(6.2, 3.2, 4),
      new THREE.MeshLambertMaterial({ color: 0xb45309 })
    );
    roof.position.y = 5.1;
    roof.rotation.y = Math.PI / 4;
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.2, 0.2),
      new THREE.MeshLambertMaterial({ color: 0x0ea5e9 })
    );
    door.position.set(0, 1.1, 3.05);
    g.add(base, roof, door);
  } else if (style === 'desert') {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(8, 4.2, 6),
      new THREE.MeshLambertMaterial({ color: 0xe6b86a })
    );
    base.position.y = 2.1;
    const obelisk = new THREE.Mesh(
      new THREE.ConeGeometry(3.2, 4.5, 4),
      new THREE.MeshLambertMaterial({ color: 0x10b981 })
    );
    obelisk.position.y = 6.3;
    obelisk.rotation.y = Math.PI / 4;
    g.add(base, obelisk);
  } else if (style === 'sakura') {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(8, 3.5, 6),
      new THREE.MeshLambertMaterial({ color: 0xfff1f2 })
    );
    base.position.y = 1.75;
    const roof1 = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 0.6, 7.5),
      new THREE.MeshLambertMaterial({ color: 0x1e293b })
    );
    roof1.position.y = 3.8;
    const topBox = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 2.2, 4),
      new THREE.MeshLambertMaterial({ color: 0xf43f5e })
    );
    topBox.position.y = 5.1;
    const roof2 = new THREE.Mesh(
      new THREE.ConeGeometry(4.8, 2.2, 4),
      new THREE.MeshLambertMaterial({ color: 0x0f172a })
    );
    roof2.position.y = 7.2;
    roof2.rotation.y = Math.PI / 4;
    g.add(base, roof1, topBox, roof2);
  } else if (style === 'noc') {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 4.2, 6.5, 8),
      new THREE.MeshLambertMaterial({ color: 0x312e81 })
    );
    tower.position.y = 3.25;
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.4, 0.7, 8),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    ring.position.y = 5.8;
    const dish = new THREE.Mesh(
      new THREE.ConeGeometry(2.0, 1.5, 8),
      new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
    );
    dish.position.set(0, 7.4, 0);
    dish.rotation.x = Math.PI;
    g.add(tower, ring, dish);
  } else {
    // Underwater / Cyber glass biodome
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(5, 5.4, 1.2, 12),
      new THREE.MeshLambertMaterial({ color: 0x0f766e })
    );
    base.position.y = 0.6;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(4.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshLambertMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.65 })
    );
    dome.position.y = 1.2;
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 3.0, 2.2),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    core.position.y = 2.2;
    g.add(base, dome, core);
  }

  g.userData = { label };

  return {
    mesh: g,
    collider: {
      minX: x - 4.8,
      maxX: x + 4.8,
      minZ: z - 3.8,
      maxZ: z + 3.8,
    },
  };
}

export function createSignboardOrProp(
  kind: 'router' | 'server' | 'signboard' | 'fiberbox',
  x: number,
  z: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  if (kind === 'signboard') {
    const postL = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.0, 0.18),
      new THREE.MeshLambertMaterial({ color: 0x78350f })
    );
    postL.position.set(-0.8, 1.0, 0);
    const postR = postL.clone();
    postR.position.set(0.8, 1.0, 0);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.2, 0.2),
      new THREE.MeshLambertMaterial({ color: 0x92400e })
    );
    board.position.set(0, 1.8, 0);
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.85, 0.24),
      new THREE.MeshBasicMaterial({ color: 0x0f172a })
    );
    plate.position.set(0, 1.8, 0);
    g.add(postL, postR, board, plate);
  } else if (kind === 'router') {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.8, 1.0, 8),
      new THREE.MeshLambertMaterial({ color: 0x1e293b })
    );
    ped.position.y = 0.5;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.4, 1.0),
      new THREE.MeshLambertMaterial({ color: 0x0284c7 })
    );
    box.position.y = 1.2;
    const antL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6),
      new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
    );
    antL.position.set(-0.5, 1.8, -0.2);
    const antR = antL.clone();
    antR.position.set(0.5, 1.8, -0.2);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.1, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    led.position.set(0, 1.25, 0.52);
    g.add(ped, box, antL, antR, led);
  } else {
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.6, 1.2),
      new THREE.MeshLambertMaterial({ color: 0x1e293b })
    );
    rack.position.y = 1.3;
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.2, 0.1),
      new THREE.MeshBasicMaterial({ color: kind === 'server' ? 0xf59e0b : 0x22d3ee })
    );
    strip.position.set(0, 1.9, 0.62);
    const strip2 = strip.clone();
    strip2.position.y = 1.3;
    g.add(rack, strip, strip2);
  }

  return g;
}
