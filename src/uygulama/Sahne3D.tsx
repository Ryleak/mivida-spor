import { useEffect, useRef, useState } from 'preact/hooks';
import type * as ThreeNS from 'three';
import type { EkipmanTipi, Hareket3D, HareketPozu, KasGrubu } from '../lib/hareketler';
import { yol } from '../lib/yol';

export type KameraAcisi = 'threeq' | 'side' | 'front' | 'back';

export interface Sahne3DOzellik {
  hareket: Hareket3D;
  fazIndeks: number;
  fazOrani: number;
  kameraAcisi: KameraAcisi;
  kameraTetik: number;
  otoDon: boolean;
}

type KemikAnahtari =
  | 'Hips'
  | 'Spine'
  | 'Spine1'
  | 'Spine2'
  | 'Neck'
  | 'LeftUpLeg'
  | 'RightUpLeg'
  | 'LeftLeg'
  | 'RightLeg'
  | 'LeftFoot'
  | 'RightFoot'
  | 'LeftArm'
  | 'RightArm'
  | 'LeftForeArm'
  | 'RightForeArm';

const KEMIK_ANAHTARLARI: readonly KemikAnahtari[] = [
  'Hips',
  'Spine',
  'Spine1',
  'Spine2',
  'Neck',
  'LeftUpLeg',
  'RightUpLeg',
  'LeftLeg',
  'RightLeg',
  'LeftFoot',
  'RightFoot',
  'LeftArm',
  'RightArm',
  'LeftForeArm',
  'RightForeArm',
];

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface DinamikParcalar {
  lever?: ThreeNS.Group;
  latBar?: ThreeNS.Mesh;
  sled?: ThreeNS.Mesh;
  barbell?: ThreeNS.Group;
  barType?: 'squat_barbell' | 'rdl_barbell' | 'hip_thrust';
  cableMesh?: ThreeNS.Mesh;
  cableAnchor?: ThreeNS.Vector3;
}

interface SahneKontrol {
  hareketiKur: (h: Hareket3D) => void;
  pozuUygula: (h: Hareket3D, fazIndeks: number, fazOrani: number) => void;
  kameraAyarla: (h: Hareket3D, aci: KameraAcisi) => void;
  otoDonAyarla: (acik: boolean) => void;
}

export default function Sahne3D(p: Sahne3DOzellik) {
  const tuvalRef = useRef<HTMLCanvasElement | null>(null);
  const kontrolRef = useRef<SahneKontrol | null>(null);
  const durumRef = useRef(p);
  durumRef.current = p;

  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    const tuval = tuvalRef.current;
    if (!tuval) return;
    let iptal = false;
    let animId = 0;
    let temizle: (() => void) | null = null;

    const kur = async () => {
      try {
        const [THREE, { GLTFLoader }, { OrbitControls }] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js'),
          import('three/addons/controls/OrbitControls.js'),
        ]);
        if (iptal) return;

        const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf3f4f6);
        scene.fog = new THREE.Fog(0xf3f4f6, 7.5, 16);

        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
        const controls = new OrbitControls(camera, tuval);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.minDistance = 1.35;
        controls.maxDistance = 6.5;
        controls.maxPolarAngle = Math.PI * 0.49;

        // 3 nokta stüdyo ışığı: temiz beyaz Xbot üzerinde net hacim ve yumuşak gölge
        scene.add(new THREE.HemisphereLight(0xffffff, 0xd8e0ec, 1.0));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
        keyLight.position.set(3.2, 5.2, 3.6);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 14;
        const d = 2.6;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0004;
        keyLight.shadow.radius = 3.0;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.85);
        rimLight.position.set(-3.4, 2.8, -3.0);
        scene.add(rimLight);

        const fillLight = new THREE.DirectionalLight(0xf8fafc, 0.35);
        fillLight.position.set(-2.5, 1.5, 2.5);
        scene.add(fillLight);

        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(10, 64),
          new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.92, metalness: 0 }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        scene.add(floor);

        // Ticari spor ekipmanı materyalleri
        const matSteel = new THREE.MeshStandardMaterial({
          color: 0x242a34,
          roughness: 0.38,
          metalness: 0.62,
        });
        const matPad = new THREE.MeshStandardMaterial({
          color: 0x2d333f,
          roughness: 0.68,
          metalness: 0.08,
        });
        const matChrome = new THREE.MeshStandardMaterial({
          color: 0xd1d5db,
          roughness: 0.2,
          metalness: 0.92,
        });
        const matPlate = new THREE.MeshStandardMaterial({
          color: 0x161920,
          roughness: 0.52,
          metalness: 0.25,
        });
        const matCable = new THREE.MeshStandardMaterial({
          color: 0x334155,
          roughness: 0.35,
          metalness: 0.8,
        });

        const bones: Record<string, ThreeNS.Bone> = {};
        const kasAgirliklari: Partial<Record<KasGrubu, ThreeNS.Mesh[]>> = {};
        const elAletleri: { left: ThreeNS.Group | null; right: ThreeNS.Group | null } = {
          left: null,
          right: null,
        };
        const equipGroup = new THREE.Group();
        scene.add(equipGroup);
        let dynamicParts: DinamikParcalar = {};
        let rigRoot: ThreeNS.Object3D | null = null;
        let sonEkipman: EkipmanTipi | null = null;

        // Sadece aktif çalışan kas gruplarında görünür olan temiz anatomik vurgular (siyah yamalar YOK!)
        const kasEkle = (
          grup: KasGrubu,
          rx: number,
          ry: number,
          rz: number,
          px: number,
          py: number,
          pz: number,
          ebeveyn: ThreeNS.Bone,
          rot: readonly [number, number, number] = [0, 0, 0],
        ) => {
          const geo = new THREE.SphereGeometry(1, 20, 14);
          geo.scale(rx, ry, rz);
          const mat = new THREE.MeshStandardMaterial({
            color: 0xef4444,
            emissive: 0xb91c1c,
            emissiveIntensity: 0.35,
            roughness: 0.42,
            metalness: 0.06,
            transparent: true,
            opacity: 0.88,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(px, py, pz);
          mesh.rotation.set(rot[0], rot[1], rot[2]);
          mesh.visible = false;
          ebeveyn.add(mesh);
          const liste = kasAgirliklari[grup] ?? [];
          liste.push(mesh);
          kasAgirliklari[grup] = liste;
        };

        const kasVurgulariniKur = () => {
          if (bones.Spine2) {
            kasEkle('chest', 8.8, 6.2, 4.4, 7.2, 8.0, 9.0, bones.Spine2, [0, 0.16, -0.05]);
            kasEkle('chest', 8.8, 6.2, 4.4, -7.2, 8.0, 9.0, bones.Spine2, [0, -0.16, 0.05]);
            kasEkle('back', 8.2, 13.0, 5.2, 10.6, 2.5, -6.2, bones.Spine2, [0, -0.25, 0.14]);
            kasEkle('back', 8.2, 13.0, 5.2, -10.6, 2.5, -6.2, bones.Spine2, [0, 0.25, -0.14]);
            kasEkle('back', 10.0, 9.0, 4.4, 0, 8.2, -8.8, bones.Spine2);
          }
          if (bones.Spine1) {
            for (const y of [7.8, 2.4, -2.8]) {
              kasEkle('abs', 3.9, 2.4, 2.3, 4.1, y, 9.8, bones.Spine1);
              kasEkle('abs', 3.9, 2.4, 2.3, -4.1, y, 9.8, bones.Spine1);
            }
          }
          if (bones.Hips) {
            kasEkle('glutes', 9.2, 9.8, 7.2, 7.6, -5.0, -7.8, bones.Hips);
            kasEkle('glutes', 9.2, 9.8, 7.2, -7.6, -5.0, -7.8, bones.Hips);
          }
          const kollar: [ThreeNS.Bone | undefined, number][] = [
            [bones.LeftArm, 1],
            [bones.RightArm, -1],
          ];
          for (const [arm, s] of kollar) {
            if (!arm) continue;
            kasEkle('delts', 7.4, 7.0, 7.2, s * 2.5, 1.0, 0.4, arm);
            kasEkle('biceps', 8.0, 3.9, 4.2, s * 15.8, 0.8, 3.4, arm);
            kasEkle('triceps', 8.4, 4.4, 4.2, s * 15.0, -1.6, -3.2, arm);
          }
          const bacaklar: [ThreeNS.Bone | undefined, ThreeNS.Bone | undefined, number][] = [
            [bones.LeftUpLeg, bones.LeftLeg, 1],
            [bones.RightUpLeg, bones.RightLeg, -1],
          ];
          for (const [up, low, s] of bacaklar) {
            if (up) {
              kasEkle('quads', 6.2, 16.5, 5.2, s * 0.5, -22.0, 4.4, up);
              kasEkle('hamstrings', 7.4, 16.5, 5.4, s * 0.5, -22.5, -4.6, up);
              kasEkle('adductors', 4.6, 12.5, 4.8, -s * 4.4, -17.0, 0.2, up);
            }
            if (low) {
              kasEkle('calves', 5.2, 11.4, 4.8, 0, -16.0, -3.6, low);
            }
          }
        };

        const dambilYap = () => {
          const g = new THREE.Group();
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 14, 16), matChrome);
          handle.rotation.z = Math.PI / 2;
          g.add(handle);
          for (const x of [-8.2, 8.2]) {
            const w = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.8, 5.0, 20), matPlate);
            w.rotation.z = Math.PI / 2;
            w.position.x = x;
            w.castShadow = true;
            g.add(w);
          }
          return g;
        };

        const barYap = (uzunluk = 2.0) => {
          const g = new THREE.Group();
          const bar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.015, 0.015, uzunluk, 16),
            matChrome,
          );
          bar.rotation.z = Math.PI / 2;
          bar.castShadow = true;
          g.add(bar);
          for (const x of [-0.78, -0.71, 0.71, 0.78]) {
            const plaka = new THREE.Mesh(
              new THREE.CylinderGeometry(0.21, 0.21, 0.042, 28),
              matPlate,
            );
            plaka.rotation.z = Math.PI / 2;
            plaka.position.x = x;
            plaka.castShadow = true;
            g.add(plaka);
          }
          return g;
        };

        const kutu = (
          w: number,
          h: number,
          dp: number,
          mat: ThreeNS.Material,
          x: number,
          y: number,
          z: number,
          rx = 0,
        ) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), mat);
          m.position.set(x, y, z);
          m.rotation.x = rx;
          m.castShadow = true;
          m.receiveShadow = true;
          equipGroup.add(m);
          return m;
        };

        const silindir = (
          r: number,
          h: number,
          mat: ThreeNS.Material,
          x: number,
          y: number,
          z: number,
          rz = Math.PI / 2,
        ) => {
          const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), mat);
          m.position.set(x, y, z);
          m.rotation.z = rz;
          m.castShadow = true;
          equipGroup.add(m);
          return m;
        };

        const kabloEkle = (anchorVec: ThreeNS.Vector3) => {
          const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 8), matCable);
          equipGroup.add(mesh);
          dynamicParts.cableMesh = mesh;
          dynamicParts.cableAnchor = anchorVec;
        };

        const ekipmanKur = (tip: EkipmanTipi) => {
          if (sonEkipman === tip) return;
          sonEkipman = tip;
          while (equipGroup.children.length > 0) {
            const cocuk = equipGroup.children[0];
            if (!cocuk) break;
            equipGroup.remove(cocuk);
          }
          dynamicParts = {};
          if (elAletleri.left) elAletleri.left.visible = false;
          if (elAletleri.right) elAletleri.right.visible = false;

          if (tip === 'leg_curl_machine' || tip === 'leg_ext_machine') {
            kutu(0.46, 1.56, 0.36, matSteel, -0.74, 0.78, 0.3);
            for (let i = 0; i < 10; i++)
              kutu(0.28, 0.055, 0.2, matPlate, -0.74, 0.22 + i * 0.075, 0.3);
            kutu(1.28, 0.07, 0.07, matSteel, -0.28, 0.04, -0.32);
            kutu(1.28, 0.07, 0.07, matSteel, -0.28, 0.04, 0.45);
            kutu(0.08, 0.07, 0.85, matSteel, 0.34, 0.04, 0.06);
            kutu(0.48, 0.11, 0.5, matPad, 0, 0.54, 0.08);
            kutu(0.08, 0.52, 0.08, matSteel, 0, 0.27, 0.04);
            kutu(0.46, 0.64, 0.1, matPad, 0, 0.9, -0.24, -0.14);
            kutu(0.08, 0.7, 0.08, matSteel, 0, 0.56, -0.3, -0.14);
            if (tip === 'leg_curl_machine') {
              silindir(0.085, 0.52, matPad, 0, 0.76, 0.22);
              silindir(0.022, 0.16, matSteel, -0.24, 0.88, 0.22, 0);
              silindir(0.022, 0.16, matSteel, 0.24, 0.88, 0.22, 0);
            } else {
              silindir(0.022, 0.18, matSteel, -0.28, 0.66, 0.1, 0);
              silindir(0.022, 0.18, matSteel, 0.28, 0.66, 0.1, 0);
            }
            const pivot = new THREE.Group();
            pivot.position.set(0, 0.61, 0.44);
            const camW = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 24), matSteel);
            camW.rotation.z = Math.PI / 2;
            camW.position.set(-0.34, 0, 0);
            pivot.add(camW);
            const armB = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.45, 0.055), matSteel);
            armB.position.set(-0.28, -0.21, 0);
            armB.castShadow = true;
            pivot.add(armB);
            const roller = new THREE.Mesh(
              new THREE.CylinderGeometry(0.075, 0.075, 0.52, 20),
              matPad,
            );
            roller.rotation.z = Math.PI / 2;
            roller.position.set(0, -0.43, tip === 'leg_curl_machine' ? -0.09 : 0.09);
            roller.castShadow = true;
            pivot.add(roller);
            equipGroup.add(pivot);
            dynamicParts.lever = pivot;
          } else if (tip === 'incline_bench_db' || tip === 'incline45_db') {
            kutu(0.56, 0.06, 0.07, matSteel, 0, 0.03, -0.58);
            kutu(0.56, 0.06, 0.07, matSteel, 0, 0.03, 0.48);
            kutu(0.08, 0.07, 1.1, matSteel, 0, 0.05, -0.05);
            kutu(0.08, 0.44, 0.08, matSteel, 0, 0.24, 0.22);
            kutu(0.08, 0.68, 0.08, matSteel, 0, 0.36, -0.34, 0.28);
            kutu(0.34, 0.08, 0.36, matPad, 0, 0.45, 0.26, -0.18);
            const is45 = tip === 'incline45_db';
            kutu(
              0.34,
              0.08,
              0.78,
              matPad,
              0,
              is45 ? 0.74 : 0.7,
              is45 ? -0.14 : -0.18,
              is45 ? 0.9 : 0.68,
            );
            if (elAletleri.left) elAletleri.left.visible = true;
            if (elAletleri.right) elAletleri.right.visible = true;
          } else if (
            tip === 'shoulder_bench_db' ||
            tip === 'pec_deck' ||
            tip === 'abduct_machine'
          ) {
            kutu(0.52, 0.06, 0.72, matSteel, 0, 0.03, -0.04);
            kutu(0.46, 0.1, 0.46, matPad, 0, 0.52, 0.06);
            kutu(0.08, 0.5, 0.08, matSteel, 0, 0.26, 0.04);
            kutu(0.4, 0.72, 0.1, matPad, 0, 0.92, -0.24, -0.1);
            if (tip === 'shoulder_bench_db') {
              if (elAletleri.left) elAletleri.left.visible = true;
              if (elAletleri.right) elAletleri.right.visible = true;
            } else if (tip === 'pec_deck') {
              kutu(0.44, 1.78, 0.34, matSteel, 0, 0.89, -0.56);
            } else {
              kutu(0.44, 1.38, 0.32, matSteel, 0, 0.69, 0.76);
            }
          } else if (tip === 'horiz_press') {
            kutu(0.56, 0.07, 1.48, matSteel, 0, 0.04, 0.24);
            kutu(0.48, 0.1, 0.46, matPad, 0, 0.52, -0.14);
            kutu(0.46, 0.72, 0.1, matPad, 0, 0.9, -0.44, -0.12);
            dynamicParts.sled = kutu(0.62, 0.52, 0.08, matSteel, 0, 0.68, 0.72);
          } else if (tip === 'squat_barbell' || tip === 'rdl_barbell') {
            const bb = barYap(2.05);
            equipGroup.add(bb);
            dynamicParts.barbell = bb;
            dynamicParts.barType = tip;
          } else if (tip === 'hip_thrust') {
            kutu(0.68, 0.14, 0.48, matPad, 0, 0.35, -0.4);
            kutu(0.62, 0.28, 0.42, matSteel, 0, 0.14, -0.4);
            const bb = barYap(1.95);
            const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.46, 20), matPad);
            foam.rotation.z = Math.PI / 2;
            bb.add(foam);
            equipGroup.add(bb);
            dynamicParts.barbell = bb;
            dynamicParts.barType = 'hip_thrust';
          } else if (tip === 'bulgarian_db') {
            kutu(0.56, 0.42, 0.38, matPad, 0, 0.21, -0.62);
            if (elAletleri.left) elAletleri.left.visible = true;
            if (elAletleri.right) elAletleri.right.visible = true;
          } else if (tip === 'single_row_db') {
            kutu(0.42, 0.12, 0.85, matPad, 0.32, 0.52, 0.28);
            kutu(0.36, 0.46, 0.72, matSteel, 0.32, 0.23, 0.28);
            if (elAletleri.right) elAletleri.right.visible = true;
          } else if (tip === 'calf_block') {
            kutu(0.58, 0.12, 0.26, matSteel, 0, 0.06, 0.08);
          } else if (tip === 'lat_pulldown') {
            kutu(0.46, 2.25, 0.34, matSteel, 0, 1.12, 0.76);
            kutu(0.08, 0.08, 0.88, matSteel, 0, 2.22, 0.38);
            kutu(0.44, 0.1, 0.44, matPad, 0, 0.54, 0.04);
            kutu(0.08, 0.52, 0.08, matSteel, 0, 0.27, 0.04);
            silindir(0.07, 0.44, matPad, 0, 0.74, 0.24);
            const bar = new THREE.Mesh(
              new THREE.CylinderGeometry(0.016, 0.016, 1.05, 16),
              matChrome,
            );
            bar.rotation.z = Math.PI / 2;
            bar.position.set(0, 1.88, 0.04);
            equipGroup.add(bar);
            dynamicParts.latBar = bar;
            kabloEkle(new THREE.Vector3(0, 2.2, 0.04));
          } else if (tip === 'cable_row') {
            kutu(0.44, 1.85, 0.34, matSteel, 0, 0.92, 1.18);
            kutu(0.46, 0.1, 0.64, matPad, 0, 0.48, -0.08);
            kutu(0.08, 0.46, 0.08, matSteel, 0, 0.24, -0.08);
            kutu(0.44, 0.36, 0.06, matSteel, 0, 0.5, 0.74, 0.25);
            kabloEkle(new THREE.Vector3(0, 0.86, 1.02));
          } else if (tip === 'cable_crunch' || tip === 'face_pull' || tip === 'cable_pushdown') {
            kutu(0.44, 2.2, 0.32, matSteel, 0, 1.1, 1.02);
            if (tip === 'cable_crunch') kutu(0.64, 0.03, 0.82, matPad, 0, 0.015, -0.08);
            kabloEkle(new THREE.Vector3(0, tip === 'face_pull' ? 1.54 : 2.12, 0.86));
          } else if (tip === 'overhead_tri') {
            kutu(0.44, 2.2, 0.32, matSteel, 0, 1.1, -0.92);
            kabloEkle(new THREE.Vector3(0, 1.48, -0.76));
          } else if (tip === 'pullup_rack') {
            kutu(0.07, 2.24, 0.07, matSteel, -0.68, 1.12, 0);
            kutu(0.07, 2.24, 0.07, matSteel, 0.68, 1.12, 0);
            kutu(1.42, 0.07, 0.8, matSteel, 0, 0.035, 0);
            silindir(0.022, 1.38, matChrome, 0, 2.18, 0);
          } else if (tip === 'standing_db') {
            if (elAletleri.left) elAletleri.left.visible = true;
            if (elAletleri.right) elAletleri.right.visible = true;
          }
        };

        const pozuUygula = (h: Hareket3D, fazIndeks: number, fazOrani: number) => {
          if (!rigRoot) return;
          const faz = h.fazlar[fazIndeks] ?? h.fazlar[0];
          if (!faz) return;
          const pA: HareketPozu | undefined = h.pozlar[faz.bas];
          const pB: HareketPozu | undefined = h.pozlar[faz.bitis];
          if (!pA || !pB) return;

          const e = ease(Math.max(0, Math.min(1, fazOrani)));
          rigRoot.position.set(
            lerp(pA.rootPos[0], pB.rootPos[0], e),
            lerp(pA.rootPos[1], pB.rootPos[1], e),
            lerp(pA.rootPos[2], pB.rootPos[2], e),
          );
          rigRoot.rotation.set(
            lerp(pA.rootRot[0], pB.rootRot[0], e),
            lerp(pA.rootRot[1], pB.rootRot[1], e),
            lerp(pA.rootRot[2], pB.rootRot[2], e),
          );

          for (const k of KEMIK_ANAHTARLARI) {
            const bone = bones[k];
            if (!bone) continue;
            const a = pA[k] ?? ([0, 0, 0] as const);
            const b = pB[k] ?? ([0, 0, 0] as const);
            bone.rotation.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e));
          }

          if (dynamicParts.lever && pA.leverAngle !== undefined && pB.leverAngle !== undefined)
            dynamicParts.lever.rotation.x = lerp(pA.leverAngle, pB.leverAngle, e);
          if (dynamicParts.latBar && pA.barY !== undefined && pB.barY !== undefined)
            dynamicParts.latBar.position.y = lerp(pA.barY, pB.barY, e);
          if (dynamicParts.sled && pA.sledZ !== undefined && pB.sledZ !== undefined)
            dynamicParts.sled.position.z = lerp(pA.sledZ, pB.sledZ, e);

          rigRoot.updateMatrixWorld(true);
          if (dynamicParts.barbell && bones.LeftHand && bones.RightHand) {
            const pL = new THREE.Vector3();
            const pR = new THREE.Vector3();
            bones.LeftHand.getWorldPosition(pL);
            bones.RightHand.getWorldPosition(pR);
            const mid = pL.add(pR).multiplyScalar(0.5);
            if (dynamicParts.barType === 'squat_barbell' && bones.Neck) {
              const nk = new THREE.Vector3();
              bones.Neck.getWorldPosition(nk);
              dynamicParts.barbell.position.set(0, nk.y - 0.04, nk.z - 0.12);
            } else if (dynamicParts.barType === 'hip_thrust' && bones.Hips) {
              const hp = new THREE.Vector3();
              bones.Hips.getWorldPosition(hp);
              dynamicParts.barbell.position.set(0, hp.y + 0.09, hp.z + 0.07);
            } else {
              dynamicParts.barbell.position.set(0, mid.y, mid.z + 0.04);
            }
          }

          if (
            dynamicParts.cableMesh &&
            dynamicParts.cableAnchor &&
            bones.LeftHand &&
            bones.RightHand
          ) {
            const pL = new THREE.Vector3();
            const pR = new THREE.Vector3();
            bones.LeftHand.getWorldPosition(pL);
            bones.RightHand.getWorldPosition(pR);
            const end = dynamicParts.latBar
              ? new THREE.Vector3(0, dynamicParts.latBar.position.y, dynamicParts.latBar.position.z)
              : pL.add(pR).multiplyScalar(0.5);
            const start = dynamicParts.cableAnchor;
            const dir = new THREE.Vector3().subVectors(end, start);
            const len = Math.max(0.05, dir.length());
            dynamicParts.cableMesh.position.copy(start).addScaledVector(dir, 0.5);
            dynamicParts.cableMesh.scale.set(1, len, 1);
            dynamicParts.cableMesh.quaternion.setFromUnitVectors(
              new THREE.Vector3(0, 1, 0),
              dir.normalize(),
            );
          }

          // Sadece aktif çalışan kas grupları renklenir; diğerleri gizli kalır (temiz beyaz Xbot!).
          const pulse =
            faz.anahtar === 'con' || faz.anahtar === 'hold'
              ? 0.45 + 0.35 * Math.sin(fazOrani * Math.PI)
              : 0.22;
          for (const [kas, liste] of Object.entries(kasAgirliklari) as [
            KasGrubu,
            ThreeNS.Mesh[],
          ][]) {
            const birincil = h.birincil.includes(kas);
            const yardimci = h.yardimci.includes(kas);
            for (const mesh of liste) {
              const mat = mesh.material as ThreeNS.MeshStandardMaterial;
              if (birincil) {
                mesh.visible = true;
                mat.color.setHex(0xe11d48);
                mat.emissive.setHex(0xbe123c);
                mat.emissiveIntensity = pulse;
              } else if (yardimci) {
                mesh.visible = true;
                mat.color.setHex(0xf59e0b);
                mat.emissive.setHex(0xb45309);
                mat.emissiveIntensity = 0.24;
              } else {
                mesh.visible = false;
              }
            }
          }
        };

        const kameraAyarla = (h: Hareket3D, aci: KameraAcisi) => {
          const t = h.kamera.hedef;
          if (aci === 'threeq')
            camera.position.set(h.kamera.pos[0], h.kamera.pos[1], h.kamera.pos[2]);
          else if (aci === 'side') camera.position.set(3.0, t[1] + 0.35, t[2]);
          else if (aci === 'front') camera.position.set(0.05, t[1] + 0.35, 3.1);
          else camera.position.set(-0.05, t[1] + 0.35, -3.0);
          controls.target.set(t[0], t[1], t[2]);
          controls.update();
        };

        const resize = () => {
          const rect = tuval.parentElement?.getBoundingClientRect();
          if (rect && rect.width > 10 && rect.height > 10) {
            renderer.setSize(rect.width, rect.height, false);
            camera.aspect = rect.width / rect.height;
            camera.updateProjectionMatrix();
          }
        };
        const ro = new ResizeObserver(resize);
        if (tuval.parentElement) ro.observe(tuval.parentElement);
        resize();

        const loader = new GLTFLoader();
        loader.load(
          yol('modeller/Xbot.glb'),
          (gltf) => {
            if (iptal) return;
            rigRoot = gltf.scene;
            rigRoot.traverse((obj) => {
              if ((obj as ThreeNS.Mesh).isMesh) {
                const m = obj as ThreeNS.Mesh;
                m.castShadow = true;
                m.receiveShadow = true;
                const matAd = (m.material as ThreeNS.Material | undefined)?.name ?? '';
                if (matAd.includes('Joint')) {
                  // Siyah yerine temiz açık gümüş-gri eklemler (beyaz mankenle pürüzsüz uyum)
                  m.material = new THREE.MeshStandardMaterial({
                    color: 0xcbd2dd,
                    roughness: 0.48,
                    metalness: 0.14,
                  });
                } else {
                  m.material = new THREE.MeshStandardMaterial({
                    color: 0xf1f3f7,
                    roughness: 0.46,
                    metalness: 0.05,
                  });
                }
              }
              if ((obj as ThreeNS.Bone).isBone) {
                const kisa = obj.name.replace(/^mixamorig:?/i, '');
                bones[kisa] = obj as ThreeNS.Bone;
              }
            });
            scene.add(rigRoot);
            kasVurgulariniKur();

            if (bones.LeftHand && bones.RightHand) {
              elAletleri.left = dambilYap();
              elAletleri.left.position.set(5, 0, 3);
              elAletleri.left.visible = false;
              bones.LeftHand.add(elAletleri.left);

              elAletleri.right = dambilYap();
              elAletleri.right.position.set(-5, 0, 3);
              elAletleri.right.visible = false;
              bones.RightHand.add(elAletleri.right);
            }

            kontrolRef.current = {
              hareketiKur: (h) => {
                ekipmanKur(h.ekipman);
                kameraAyarla(h, durumRef.current.kameraAcisi);
              },
              pozuUygula,
              kameraAyarla,
              otoDonAyarla: (acik) => {
                controls.autoRotate = acik;
                controls.autoRotateSpeed = 2.4;
              },
            };

            const cur = durumRef.current;
            ekipmanKur(cur.hareket.ekipman);
            kameraAyarla(cur.hareket, cur.kameraAcisi);
            pozuUygula(cur.hareket, cur.fazIndeks, cur.fazOrani);
            controls.autoRotate = cur.otoDon;
            controls.autoRotateSpeed = 2.4;
            setYukleniyor(false);
          },
          undefined,
          () => {
            if (!iptal) {
              setYukleniyor(false);
              setHata('3D model yüklenemedi. Sayfayı yenileyip tekrar dene.');
            }
          },
        );

        const dongu = () => {
          if (iptal) return;
          animId = requestAnimationFrame(dongu);
          controls.update();
          renderer.render(scene, camera);
        };
        animId = requestAnimationFrame(dongu);

        temizle = () => {
          cancelAnimationFrame(animId);
          ro.disconnect();
          controls.dispose();
          renderer.dispose();
        };
      } catch {
        if (!iptal) {
          setYukleniyor(false);
          setHata('WebGL başlatılamadı.');
        }
      }
    };

    void kur();
    return () => {
      iptal = true;
      kontrolRef.current = null;
      temizle?.();
    };
  }, []);

  useEffect(() => {
    kontrolRef.current?.hareketiKur(p.hareket);
  }, [p.hareket]);

  useEffect(() => {
    kontrolRef.current?.pozuUygula(p.hareket, p.fazIndeks, p.fazOrani);
  }, [p.hareket, p.fazIndeks, p.fazOrani]);

  useEffect(() => {
    kontrolRef.current?.kameraAyarla(p.hareket, p.kameraAcisi);
  }, [p.hareket, p.kameraAcisi, p.kameraTetik]);

  useEffect(() => {
    kontrolRef.current?.otoDonAyarla(p.otoDon);
  }, [p.otoDon]);

  return (
    <div class="sahne-kutu">
      <canvas
        ref={tuvalRef}
        class="sahne-tuval"
        aria-label={`${p.hareket.ad} 3D hareket görünümü`}
      />
      {yukleniyor && <div class="sahne-durum">3D hareket stüdyosu yükleniyor…</div>}
      {hata && <div class="sahne-durum kotu">{hata}</div>}
    </div>
  );
}
