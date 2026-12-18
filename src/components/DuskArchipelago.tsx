import { useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface DuskArchipelagoProps {
  scrollProgressRef: MutableRefObject<number>;
  onReady?: () => void;
}

// Sanzo Wada calm dusk palette
const WADA = {
  deepIndigo: '#051230',
  darkTyrian: '#12354e',
  violetBlue: '#40456a',
  grenadinePink: '#f48067',
  paleLemon: '#ffefae',
  salviaBlue: '#97acc8',
  lightGlaucous: '#a5c8d1',
  neutralGray: '#b6bfc1',
} as const;

const ISLAND_POSITIONS: [number, number, number][] = [
  [2.2, 0.2, 0],
  [5.2, 1.3, -14],
  [1.5, 0.1, -28],
  [5.4, 1.7, -42],
  [1.8, 0.5, -56],
  [4.6, 1.1, -70],
];

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

// Vertical gradient: Deep Indigo (#051230) -> Dark Tyrian Blue (#12354e) -> Violet Blue (#40456a),
// with only a soft Grenadine Pink (#f48067) glow low at the horizon.
const SKY_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    vec3 deepIndigo = vec3(0.020, 0.071, 0.188);
    vec3 darkTyrian = vec3(0.071, 0.208, 0.306);
    vec3 violetBlue = vec3(0.251, 0.271, 0.416);
    vec3 grenadinePink = vec3(0.957, 0.502, 0.404);
    vec3 quietHorizon = mix(violetBlue, grenadinePink, 0.45);

    vec3 col = mix(quietHorizon, violetBlue, smoothstep(0.42, 0.52, h));
    col = mix(col, darkTyrian, smoothstep(0.51, 0.68, h));
    col = mix(col, deepIndigo, smoothstep(0.66, 0.88, h));

    gl_FragColor = vec4(col, 1.0);
  }
`;

function DuskSky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );

  const starGeo = useMemo(() => {
    const count = 240;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = Math.acos(0.16 + ((i * 0.6180339) % 0.8));
      const r = 135;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 35;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  return (
    <group>
      <mesh material={material} position={[0, 0, -35]}>
        <sphereGeometry args={[160, 24, 16]} />
      </mesh>

      <points geometry={starGeo}>
        <pointsMaterial
          color={WADA.paleLemon}
          size={0.5}
          sizeAttenuation
          transparent
          opacity={0.72}
        />
      </points>

      {/* Soft low-horizon dusk glow */}
      <group position={[18, 2.5, -122]}>
        <mesh>
          <circleGeometry args={[8.5, 24]} />
          <meshBasicMaterial color={WADA.grenadinePink} transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, 0, -0.5]}>
          <circleGeometry args={[16, 24]} />
          <meshBasicMaterial color={WADA.grenadinePink} transparent opacity={0.14} />
        </mesh>
      </group>
    </group>
  );
}

function LowPolyCloud({
  position,
  scale = 1,
  speed = 0.1,
  phase = 0,
}: {
  position: [number, number, number];
  scale?: number;
  speed?: number;
  phase?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.x = position[0] + Math.sin(t * speed + phase) * 0.8;
    ref.current.position.y = position[1] + Math.cos(t * speed * 0.7 + phase) * 0.16;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0, 0]} scale={[1.6, 0.7, 0.9]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={WADA.violetBlue} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[1.1, -0.15, 0.1]} scale={[1.1, 0.55, 0.8]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={WADA.darkTyrian} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[-1.05, -0.2, -0.1]} scale={[1.0, 0.5, 0.75]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={WADA.violetBlue} flatShading roughness={0.95} />
      </mesh>
    </group>
  );
}

function LowPolyTree({
  position,
  scale = 1,
  tint = WADA.deepIndigo,
}: {
  position: [number, number, number];
  scale?: number;
  tint?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 0.5, 5]} />
        <meshStandardMaterial color={WADA.deepIndigo} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <coneGeometry args={[0.42, 0.85, 6]} />
        <meshStandardMaterial color={tint} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <coneGeometry args={[0.3, 0.7, 6]} />
        <meshStandardMaterial color={tint} flatShading roughness={0.9} />
      </mesh>
    </group>
  );
}

function IslandBase({
  radius = 2.1,
  topColor = WADA.violetBlue,
}: {
  radius?: number;
  topColor?: string;
}) {
  return (
    <group>
      {/* Top plateau in Violet Blue / Dark Tyrian Blue */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[radius, radius * 0.92, 0.42, 7]} />
        <meshStandardMaterial color={topColor} flatShading roughness={0.88} />
      </mesh>
      {/* Upper cliff in Dark Tyrian Blue */}
      <mesh position={[0, -0.68, 0]}>
        <cylinderGeometry args={[radius * 0.92, radius * 0.65, 0.96, 7]} />
        <meshStandardMaterial color={WADA.darkTyrian} flatShading roughness={0.92} />
      </mesh>
      {/* Tapered underside rock in Deep Indigo */}
      <mesh position={[0, -2.15, 0]} rotation={[Math.PI, 0.25, 0]}>
        <coneGeometry args={[radius * 0.66, 2.0, 6]} />
        <meshStandardMaterial color={WADA.deepIndigo} flatShading roughness={0.95} />
      </mesh>
      {/* Small satellite rock in Deep Indigo */}
      <mesh position={[radius * 1.15, -0.8, 0.4]} rotation={[0.4, 0.6, 0.2]}>
        <dodecahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial color={WADA.deepIndigo} flatShading roughness={0.95} />
      </mesh>
    </group>
  );
}

function FloatingIsland({
  index,
  position,
}: {
  index: number;
  position: [number, number, number];
}) {
  const groupRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y =
        position[1] + Math.sin(t * 0.85 + index * 1.3) * 0.16;
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.y = t * 0.55;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {index === 0 && (
        <>
          <IslandBase radius={2.25} topColor={WADA.violetBlue} />
          {/* Beacon Tower */}
          <group position={[0.45, 0.21, -0.25]}>
            <mesh position={[0, 0.78, 0]}>
              <cylinderGeometry args={[0.2, 0.34, 1.56, 6]} />
              <meshStandardMaterial color={WADA.salviaBlue} flatShading roughness={0.82} />
            </mesh>
            <mesh position={[0, 1.66, 0]}>
              <octahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial
                color={WADA.paleLemon}
                emissive={WADA.paleLemon}
                emissiveIntensity={0.65}
                flatShading
              />
            </mesh>
            <mesh position={[0, 2.02, 0]}>
              <coneGeometry args={[0.32, 0.36, 6]} />
              <meshStandardMaterial color={WADA.violetBlue} flatShading />
            </mesh>
          </group>
          {/* Runway markers */}
          <mesh position={[-0.55, 0.23, 0.4]} rotation={[0, 0.3, 0]}>
            <boxGeometry args={[0.85, 0.05, 0.32]} />
            <meshStandardMaterial color={WADA.darkTyrian} flatShading />
          </mesh>
          <mesh position={[-0.75, 0.27, 0.46]} rotation={[0, 0.3, 0]}>
            <boxGeometry args={[0.16, 0.04, 0.16]} />
            <meshStandardMaterial
              color={WADA.paleLemon}
              emissive={WADA.paleLemon}
              emissiveIntensity={0.6}
            />
          </mesh>
          <LowPolyTree position={[-1.15, 0.21, -0.65]} scale={0.95} tint={WADA.deepIndigo} />
          <LowPolyTree position={[1.2, 0.21, 0.75]} scale={0.78} tint={WADA.darkTyrian} />
        </>
      )}

      {index === 1 && (
        <>
          <IslandBase radius={2.15} topColor={WADA.darkTyrian} />
          {/* Campus Pavilion & Open Book Monument */}
          <group position={[0, 0.21, -0.1]}>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[1.5, 0.2, 1.15]} />
              <meshStandardMaterial color={WADA.violetBlue} flatShading />
            </mesh>
            {[
              [-0.55, 0.55, 0.4],
              [0.55, 0.55, 0.4],
              [-0.55, 0.55, -0.4],
              [0.55, 0.55, -0.4],
            ].map((p, i) => (
              <mesh key={i} position={p as [number, number, number]}>
                <cylinderGeometry args={[0.07, 0.08, 0.7, 6]} />
                <meshStandardMaterial color={WADA.salviaBlue} flatShading />
              </mesh>
            ))}
            <mesh position={[0, 1.08, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[1.05, 0.52, 4]} />
              <meshStandardMaterial color={WADA.violetBlue} flatShading />
            </mesh>
            {/* Open Book */}
            <mesh position={[0, 0.34, 0]} rotation={[0.18, 0, 0.26]}>
              <boxGeometry args={[0.38, 0.05, 0.44]} />
              <meshStandardMaterial color={WADA.paleLemon} flatShading />
            </mesh>
            <mesh position={[0.28, 0.34, 0]} rotation={[0.18, 0, -0.26]}>
              <boxGeometry args={[0.38, 0.05, 0.44]} />
              <meshStandardMaterial color={WADA.lightGlaucous} flatShading />
            </mesh>
          </group>
          <LowPolyTree position={[-1.25, 0.21, 0.45]} scale={0.85} tint={WADA.deepIndigo} />
          <LowPolyTree position={[1.22, 0.21, -0.55]} scale={0.75} tint={WADA.deepIndigo} />
        </>
      )}

      {index === 2 && (
        <>
          <IslandBase radius={2.2} topColor={WADA.violetBlue} />
          {/* Forge Atoll — Monitors & Rotating Ring */}
          <group position={[-0.2, 0.21, 0]}>
            <mesh position={[0, 0.55, -0.25]} rotation={[0, 0.22, 0]}>
              <boxGeometry args={[1.1, 0.72, 0.12]} />
              <meshStandardMaterial color={WADA.deepIndigo} flatShading />
            </mesh>
            <mesh position={[0.02, 0.55, -0.18]} rotation={[0, 0.22, 0]}>
              <boxGeometry args={[0.92, 0.54, 0.04]} />
              <meshStandardMaterial
                color={WADA.paleLemon}
                emissive={WADA.paleLemon}
                emissiveIntensity={0.48}
              />
            </mesh>
            <mesh position={[-0.65, 0.4, 0.45]} rotation={[0, 0.55, 0]}>
              <boxGeometry args={[0.62, 0.46, 0.1]} />
              <meshStandardMaterial color={WADA.deepIndigo} flatShading />
            </mesh>
            <mesh position={[-0.62, 0.4, 0.5]} rotation={[0, 0.55, 0]}>
              <boxGeometry args={[0.5, 0.34, 0.04]} />
              <meshStandardMaterial
                color={WADA.lightGlaucous}
                emissive={WADA.lightGlaucous}
                emissiveIntensity={0.45}
              />
            </mesh>
          </group>
          <group ref={orbitRef} position={[0.95, 0.95, 0.2]}>
            <mesh rotation={[0.6, 0.2, 0]}>
              <torusGeometry args={[0.42, 0.1, 5, 8]} />
              <meshStandardMaterial color={WADA.salviaBlue} flatShading roughness={0.6} />
            </mesh>
          </group>
        </>
      )}

      {index === 3 && (
        <>
          <IslandBase radius={2.15} topColor={WADA.darkTyrian} />
          {/* Summit Ridge — Podium & Outreach Spire */}
          <group position={[0, 0.21, 0]}>
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[1.45, 0.24, 1.2]} />
              <meshStandardMaterial color={WADA.violetBlue} flatShading />
            </mesh>
            <mesh position={[0, 0.32, -0.1]}>
              <boxGeometry args={[0.95, 0.2, 0.8]} />
              <meshStandardMaterial color={WADA.salviaBlue} flatShading />
            </mesh>
            <mesh position={[0, 1.05, -0.15]}>
              <cylinderGeometry args={[0.06, 0.12, 1.4, 6]} />
              <meshStandardMaterial color={WADA.lightGlaucous} flatShading />
            </mesh>
            <mesh position={[0, 1.78, -0.15]}>
              <octahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial
                color={WADA.paleLemon}
                emissive={WADA.paleLemon}
                emissiveIntensity={0.65}
                flatShading
              />
            </mesh>
            <group ref={orbitRef} position={[0, 1.45, -0.15]}>
              <mesh rotation={[Math.PI / 2.3, 0, 0]}>
                <torusGeometry args={[0.48, 0.035, 5, 16]} />
                <meshStandardMaterial
                  color={WADA.paleLemon}
                  emissive={WADA.paleLemon}
                  emissiveIntensity={0.35}
                />
              </mesh>
            </group>
          </group>
          <LowPolyTree position={[-1.2, 0.21, 0.5]} scale={0.8} tint={WADA.deepIndigo} />
          <LowPolyTree position={[1.15, 0.21, 0.45]} scale={0.72} tint={WADA.deepIndigo} />
        </>
      )}

      {index === 4 && (
        <>
          <IslandBase radius={2.1} topColor={WADA.violetBlue} />
          {/* Crystal Spire & Orbiting Polyhedra */}
          <mesh position={[0, 1.05, 0]}>
            <octahedronGeometry args={[0.52, 0]} />
            <meshStandardMaterial
              color={WADA.paleLemon}
              emissive={WADA.paleLemon}
              emissiveIntensity={0.5}
              flatShading
              roughness={0.45}
            />
          </mesh>
          <group ref={orbitRef} position={[0, 1.0, 0]}>
            <mesh position={[1.1, 0.2, 0]}>
              <boxGeometry args={[0.28, 0.28, 0.28]} />
              <meshStandardMaterial color={WADA.lightGlaucous} flatShading />
            </mesh>
            <mesh position={[-1.05, -0.1, 0.35]}>
              <icosahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial color={WADA.paleLemon} flatShading />
            </mesh>
            <mesh position={[0.15, 0.35, -1.05]}>
              <dodecahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial color={WADA.salviaBlue} flatShading />
            </mesh>
            <mesh position={[-0.25, -0.15, 1.05]}>
              <coneGeometry args={[0.2, 0.36, 5]} />
              <meshStandardMaterial color={WADA.neutralGray} flatShading />
            </mesh>
          </group>
        </>
      )}

      {index === 5 && (
        <>
          <IslandBase radius={2.25} topColor={WADA.darkTyrian} />
          {/* Harbor Light — Pier, Lantern Arch & Beacon */}
          <group position={[0, 0.21, 0.3]}>
            <mesh position={[0, 0.08, 0.55]}>
              <boxGeometry args={[0.8, 0.12, 1.4]} />
              <meshStandardMaterial color={WADA.violetBlue} flatShading />
            </mesh>
            <mesh position={[-0.45, 0.68, -0.3]}>
              <cylinderGeometry args={[0.07, 0.09, 1.25, 6]} />
              <meshStandardMaterial color={WADA.salviaBlue} flatShading />
            </mesh>
            <mesh position={[0.45, 0.68, -0.3]}>
              <cylinderGeometry args={[0.07, 0.09, 1.25, 6]} />
              <meshStandardMaterial color={WADA.salviaBlue} flatShading />
            </mesh>
            <mesh position={[0, 1.32, -0.3]}>
              <boxGeometry args={[1.15, 0.12, 0.16]} />
              <meshStandardMaterial color={WADA.lightGlaucous} flatShading />
            </mesh>
            <mesh position={[0, 1.06, -0.3]}>
              <octahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial
                color={WADA.paleLemon}
                emissive={WADA.paleLemon}
                emissiveIntensity={0.7}
                flatShading
              />
            </mesh>
          </group>
          <LowPolyTree position={[-1.25, 0.21, -0.45]} scale={0.85} tint={WADA.deepIndigo} />
          <LowPolyTree position={[1.25, 0.21, -0.55]} scale={0.8} tint={WADA.deepIndigo} />
        </>
      )}
    </group>
  );
}

function PaperPlane({
  curve,
  scrollProgressRef,
}: {
  curve: THREE.CatmullRomCurve3;
  scrollProgressRef: MutableRefObject<number>;
}) {
  const planeRef = useRef<THREE.Group>(null);
  const smoothProgress = useRef(0);
  const prevDir = useRef(new THREE.Vector3(0, 0, -1));
  const dummyObj = useMemo(() => new THREE.Object3D(), []);

  const { wingGeo, keelGeo } = useMemo(() => {
    const wings = new THREE.BufferGeometry();
    const wingVerts = new Float32Array([
      0, 0.02, 0.55,
      -0.48, 0.08, -0.42,
      -0.06, 0.02, -0.36,
      0, 0.02, 0.55,
      0.06, 0.02, -0.36,
      0.48, 0.08, -0.42,
    ]);
    wings.setAttribute('position', new THREE.BufferAttribute(wingVerts, 3));
    wings.computeVertexNormals();

    const keel = new THREE.BufferGeometry();
    const keelVerts = new Float32Array([
      0, 0.02, 0.55,
      -0.06, 0.02, -0.36,
      0, -0.17, -0.28,
      0, 0.02, 0.55,
      0, -0.17, -0.28,
      0.06, 0.02, -0.36,
    ]);
    keel.setAttribute('position', new THREE.BufferAttribute(keelVerts, 3));
    keel.computeVertexNormals();

    return { wingGeo: wings, keelGeo: keel };
  }, []);

  useFrame(({ clock }, delta) => {
    if (!planeRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    const target = scrollProgressRef.current;
    smoothProgress.current = THREE.MathUtils.lerp(
      smoothProgress.current,
      target,
      1 - Math.exp(-5.5 * clampedDelta),
    );

    const u = THREE.MathUtils.clamp(smoothProgress.current, 0.001, 0.999);
    const pos = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u).normalize();
    const elapsed = clock.getElapsedTime();

    planeRef.current.position.set(
      pos.x,
      pos.y + Math.sin(elapsed * 2.2) * 0.09,
      pos.z,
    );

    dummyObj.position.copy(planeRef.current.position);
    dummyObj.lookAt(
      planeRef.current.position.x + tangent.x,
      planeRef.current.position.y + tangent.y,
      planeRef.current.position.z + tangent.z,
    );

    const crossY = prevDir.current.x * tangent.z - prevDir.current.z * tangent.x;
    const bank = THREE.MathUtils.clamp(crossY * 18, -0.45, 0.45);
    prevDir.current.lerp(tangent, 0.15);

    planeRef.current.quaternion.slerp(dummyObj.quaternion, 0.25);
    planeRef.current.rotateZ(bank + Math.sin(elapsed * 1.6) * 0.06);
  });

  return (
    <group ref={planeRef} scale={1.15}>
      {/* Paper plane in Pale Lemon Yellow with Salvia Blue folded keel */}
      <mesh geometry={wingGeo}>
        <meshStandardMaterial
          color={WADA.paleLemon}
          emissive={WADA.paleLemon}
          emissiveIntensity={0.18}
          side={THREE.DoubleSide}
          roughness={0.62}
          flatShading
        />
      </mesh>
      <mesh geometry={keelGeo}>
        <meshStandardMaterial
          color={WADA.salviaBlue}
          side={THREE.DoubleSide}
          roughness={0.72}
          flatShading
        />
      </mesh>
      <mesh position={[0, -0.02, -0.34]}>
        <octahedronGeometry args={[0.055, 0]} />
        <meshBasicMaterial color={WADA.paleLemon} />
      </mesh>
    </group>
  );
}

function ArchipelagoWorld({
  scrollProgressRef,
}: {
  scrollProgressRef: MutableRefObject<number>;
}) {
  const { camera, size } = useThree();
  const smoothCamProgress = useRef(0);
  const lookTarget = useRef(new THREE.Vector3());

  const { flightCurve, islandCurve, trailPoints } = useMemo(() => {
    const waypoints: THREE.Vector3[] = [];
    const islandPts: THREE.Vector3[] = [];

    ISLAND_POSITIONS.forEach((pos, idx) => {
      const base = new THREE.Vector3(pos[0], pos[1], pos[2]);
      islandPts.push(base);
      waypoints.push(new THREE.Vector3(pos[0] - 0.15, pos[1] + 2.05, pos[2] + 0.55));
      if (idx < ISLAND_POSITIONS.length - 1) {
        const next = ISLAND_POSITIONS[idx + 1];
        waypoints.push(
          new THREE.Vector3(
            (pos[0] + next[0]) * 0.5,
            Math.max(pos[1], next[1]) + 2.9,
            (pos[2] + next[2]) * 0.5,
          ),
        );
      }
    });

    const fCurve = new THREE.CatmullRomCurve3(waypoints);
    const iCurve = new THREE.CatmullRomCurve3(islandPts);
    const pts = fCurve.getPoints(160);
    return { flightCurve: fCurve, islandCurve: iCurve, trailPoints: pts };
  }, []);

  const trailLine = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(trailPoints);
    const material = new THREE.LineBasicMaterial({
      color: WADA.salviaBlue,
      transparent: true,
      opacity: 0.34,
    });
    return new THREE.Line(geometry, material);
  }, [trailPoints]);

  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    smoothCamProgress.current = THREE.MathUtils.lerp(
      smoothCamProgress.current,
      scrollProgressRef.current,
      1 - Math.exp(-4.2 * clampedDelta),
    );

    const u = THREE.MathUtils.clamp(smoothCamProgress.current, 0, 1);
    const focus = islandCurve.getPointAt(u);
    const isDesktop = size.width >= 1024;

    if (isDesktop) {
      const desiredCamX = focus.x - 2.35;
      const desiredCamY = focus.y + 3.1;
      const desiredCamZ = focus.z + 9.2;
      camera.position.lerp(
        new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ),
        0.12,
      );
      lookTarget.current.lerp(
        new THREE.Vector3(focus.x - 1.75, focus.y + 0.85, focus.z - 1.3),
        0.12,
      );
    } else {
      const desiredCamX = focus.x;
      const desiredCamY = focus.y + 3.6;
      const desiredCamZ = focus.z + 11.4;
      camera.position.lerp(
        new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ),
        0.12,
      );
      lookTarget.current.lerp(
        new THREE.Vector3(focus.x, focus.y + 0.35, focus.z - 0.8),
        0.12,
      );
    }

    camera.lookAt(lookTarget.current);
  });

  return (
    <>
      <fogExp2 attach="fog" args={[WADA.darkTyrian, 0.015]} />
      <DuskSky />

      {/* Soft calm dusk lighting strictly from Sanzo Wada palette */}
      <ambientLight color={WADA.salviaBlue} intensity={0.72} />
      <hemisphereLight args={[WADA.lightGlaucous, WADA.deepIndigo, 0.95]} />
      <directionalLight position={[18, 12, 16]} color={WADA.paleLemon} intensity={0.9} />
      <directionalLight position={[-14, 9, 18]} color={WADA.salviaBlue} intensity={0.85} />
      <directionalLight position={[18, 12, -40]} color={WADA.grenadinePink} intensity={0.42} />

      <primitive object={trailLine} />

      <LowPolyCloud position={[-4.5, 4.5, -8]} scale={1.1} phase={0.4} />
      <LowPolyCloud position={[10.5, 5.2, -19]} scale={1.25} phase={1.7} />
      <LowPolyCloud position={[-3.2, 4.8, -34]} scale={1.0} phase={2.8} />
      <LowPolyCloud position={[11.2, 5.6, -48]} scale={1.3} phase={3.9} />
      <LowPolyCloud position={[-2.8, 4.4, -62]} scale={1.15} phase={5.1} />

      {ISLAND_POSITIONS.map((pos, idx) => (
        <FloatingIsland key={idx} index={idx} position={pos} />
      ))}

      <PaperPlane curve={flightCurve} scrollProgressRef={scrollProgressRef} />
    </>
  );
}

export function DuskArchipelago({ scrollProgressRef, onReady }: DuskArchipelagoProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [-0.2, 3.3, 9.2], fov: 46, near: 0.1, far: 240 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      onCreated={() => {
        if (onReady) {
          requestAnimationFrame(() => onReady());
        }
      }}
    >
      <ArchipelagoWorld scrollProgressRef={scrollProgressRef} />
    </Canvas>
  );
}
