// ==========================================
// إعدادات قابلة للتعديل بسهولة
// ==========================================
const CONFIG = {
  partnerName: "Raneem",
  meetDate: new Date(2025, 9, 11), // 11/10/2025 (الشهر يبدأ من 0 لذا أكتوبر = 9)
  hallHalfW: 18,
  hallHalfD: 18,
  walkSpeed: 4.8,
  musicFile: "u.mp3",
  videoFile: "u.mp4",
  photos: [
    { file: "u1.jpeg", caption: " و المُره❤️" },
    { file: "u2.jpeg", caption: " مع بعض في الحلوه ✨" },
    { file: "u3.jpeg", caption: "No Comment✋🏻🫂" },
    { file: "u4.jpeg", caption: "صوره بعنوان المشبك✋🏻" },
    { file: "u5.jpeg", caption: " كيووتتت🤍" }
  ],
  // عدّل الرسايل دي بكلامك
  fireMessage: "اي رأيك في الفيدوو يروحيي بحبككك اووووييي ربناا يخليكيي لياا❤️",
  finalMessage: "شوفتكك فتحتي الهديه التالته بس عايز اقولك انك احليي هديه في حيااتيي ❤️",
  giftMessages: [
    "اسطرر عليكيي ينمنومتيي فتحتي الصندوق الصح طوول عمرركك اسطوريهه يروحيي بحبكك اوووييي Happy New Year يروحيي تاني سنه ليناا سواا و احب اقولك ان انتي احلي حاجه حصلتلي في حياتي ولو هتمني حاجه ف هياا اننا نفضل دايماا سوا علشان بجد اناا بحبكك اووووييي اوووييي",
    "لسهه في واحده جنب ديي بحبكككك.",
    "وصلتيي للتالته و الاخيره يروحي و عايز اقولك اني بحبك اوووييي و الرساله دي بكتبهاا يوم الاربع اليوم اللي قولتلك فيه هروح الشروق يارب متبقيش اتضايقتي مني انا بحبكك اووويي والله و زعلك يفرق معاياا اوووييييي و انتيي وحشتينييي"
  ]
};

// ==========================================
// متغيرات المشهد والحالة
// ==========================================
let scene, camera, renderer;
let raneem, companion; // Raneem هي القائدة، وأنت المرافق
let fireLight, ambientLightRef, hemiLightRef, mainPointRef, frontPointRef, moonLightRef;
let sparkleParticles, snowOutsideParticles;
let treeBulbs = [];
let galleryLights = [];
let clickablePhotos = [];
let clickableGifts = [];

let isNightMode = false;
let treeLightMode = 0; // 0: ألوان، 1: ذهبي، 2: مطفي
let cameraMode = 0;    // 0: عادية، 1: قريبة
let snowBoostTimer = 0;

let isDancing = false, danceTimer = 0;
let isHugging = false, hugTimer = 0;
let isSitting = false;

let keys = {};
let touchMove = { up: false, down: false, left: false, right: false };
let pointerDownPos = { x: 0, y: 0 };
let mouseNDC = new THREE.Vector2();
let raycaster = new THREE.Raycaster();

let camYaw = 0, camPitch = 0.28, targetCamYaw = 0, targetCamPitch = 0.28, camDist = 11;
let isDraggingCam = false, lastPointer = { x: 0, y: 0 };

let audioEl = null;
let videoEl = null, tvScreen = null, tvOn = false, resumeMusic = false;
let flames = [];
let fireHit, windowCtx, windowTex, flakes = [], typeTimer = null, surpriseShown = false;
const openedGifts = new Set();
let audioCtx = null;
let isMusicPlaying = false;
let speechTimeout = null;

// ==========================================
// تهيئة المشهد
// ==========================================
function init() {
  const container = document.getElementById("scene-container");

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b100d);
  scene.fog = new THREE.FogExp2(0x1b100d, 0.022);

  camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  buildLighting();
  buildGrandHall();
  buildFireplaceAndSign();
  buildWallCounterSign();
  buildSofaAndCocoa();
  buildTV();
  buildWindow();
  buildExtras();
  buildChristmasTreeAndGifts();
  buildPhotoFrames();
  buildGarlandsAndLights();
  buildParticles();

  // إنشاء Raneem (القائدة بشعر أطول وطاقية كريسماس) والمرافق (أنت بطاقية كريسماس)
  raneem = createCharacter(0xd95b78, 0x3b2318, { longHair: true, santaHat: true });
  raneem.position.set(0, 0, 2.5);
  scene.add(raneem);

  companion = createCharacter(0x2d4b73, 0x1c1410, { longHair: false, santaHat: true });
  companion.position.set(1.2, 0, 4.0);
  scene.add(companion);

  setupEvents();
  animate();
}

function buildLighting() {
  ambientLightRef = new THREE.AmbientLight(0xffe7c7, 0.75);
  scene.add(ambientLightRef);

  hemiLightRef = new THREE.HemisphereLight(0xfff0d4, 0x3b2218, 0.7);
  scene.add(hemiLightRef);

  mainPointRef = new THREE.PointLight(0xffcf87, 1.8, 55);
  mainPointRef.position.set(0, 6.2, 0);
  scene.add(mainPointRef);

  frontPointRef = new THREE.PointLight(0xffb469, 1.1, 24);
  frontPointRef.position.set(0, 3.2, 7.5);
  scene.add(frontPointRef);

  moonLightRef = new THREE.DirectionalLight(0x7aa4ff, 0.15);
  moonLightRef.position.set(10, 12, -14);
  scene.add(moonLightRef);
}

function buildGrandHall() {
  // الأرضية الخشبية
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ color: 0x4d2d1d, roughness: 0.65, metalness: 0.1 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // سجادة حمراء في المنتصف
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 22),
    new THREE.MeshStandardMaterial({ color: 0x7a171c, roughness: 0.9 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.02, 1.2);
  scene.add(rug);

  // الحوائط الأربعة
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x3d221c, roughness: 0.85 });
  [[36, 0.5, 0, -18], [36, 0.5, 0, 18], [0.5, 36, -18, 0], [0.5, 36, 18, 0]].forEach(([w, d, x, z]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 10, d), wallMat);
    wall.position.set(x, 5, z);
    scene.add(wall);
  });
}

function buildFireplaceAndSign() {
  const hearth = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 2.2, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x5c3a2c, roughness: 0.8 })
  );
  hearth.position.set(0, 1.1, -17.3);
  scene.add(hearth);

  const fireMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.0, 0.5),
    new THREE.MeshBasicMaterial({ color: 0xff6a1a })
  );
  fireMesh.position.set(0, 0.85, -16.8);
  scene.add(fireMesh);
  fireMesh.visible = false;
  addMesh(scene, box(5, 0.22, 1.4), 0x2e1a12, 0, 2.2, -17.2);
  addMesh(scene, box(2.6, 1.4, 0.1), 0x120806, 0, 0.9, -16.72);
  [-0.6, -0.2, 0.2, 0.6].forEach((x, i) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.9, 10), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffc14d : 0xff6a1a }));
    f.position.set(x, 0.75, -16.55);
    scene.add(f);
    flames.push(f);
  });

  fireLight = new THREE.PointLight(0xff7b29, 3.2, 16);
  fireLight.position.set(0, 1.2, -16.2);
  scene.add(fireLight);

  // لافتة Merry Christmas Raneem فوق المدفأة
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 180;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#22100d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#ffd678";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  ctx.fillStyle = "#ffe6a3";
  ctx.font = "bold 64px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`Merry Christmas ${CONFIG.partnerName}`, canvas.width / 2, canvas.height / 2);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 1.05),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) })
  );
  sign.position.set(0, 7.9, -17.68);
  scene.add(sign);
}

function buildWallCounterSign() {
  // لوحة عداد أيام التعارف على الحائط الخلفي
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");

  const diffDays = Math.max(0, Math.floor((new Date() - CONFIG.meetDate) / (1000 * 60 * 60 * 24)));

  ctx.fillStyle = "#2a1312";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#ffcf70";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  ctx.fillStyle = "#ffe7b5";
  ctx.font = "bold 42px Tahoma, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`11/10/2025 • ${diffDays} Days`, canvas.width / 2, 92);

  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.95),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) })
  );
  panel.position.set(8, 4.7, -17.68);
  scene.add(panel);
}

function addMesh(parent, geo, color, x, y, z, extra = {}) {
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra }));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const ball = (r) => new THREE.SphereGeometry(r, 16, 16);

function buildSofaAndCocoa() {
  const red = 0x7a2029, cushion = 0x94303a;
  addMesh(scene, box(4, 0.45, 1.3), red, 0, 0.3, -11.5);
  addMesh(scene, box(4, 0.9, 0.3), red, 0, 0.9, -10.8);
  [-2.15, 2.15].forEach((x) => addMesh(scene, box(0.35, 0.8, 1.55), red, x, 0.55, -11.35));
  [-0.95, 0.95].forEach((x) => addMesh(scene, box(1.8, 0.14, 1.15), cushion, x, 0.57, -11.55));

  addMesh(scene, box(2.1, 0.12, 0.9), 0x3b2014, 0, 0.5, -13.1);
  [-0.9, 0.9].forEach((x) => addMesh(scene, box(0.12, 0.45, 0.7), 0x2a160e, x, 0.23, -13.1));
  [-0.45, 0.45].forEach((x) => {
    addMesh(scene, new THREE.CylinderGeometry(0.11, 0.1, 0.18, 16), 0xf5efe6, x, 0.65, -13.1);
    addMesh(scene, ball(0.055), 0xffffff, x, 0.75, -13.1);
  });
}

function buildTV() {
  addMesh(scene, box(2.9, 5.0, 0.2), 0x0c0c0e, 0, 4.7, -17.62, { metalness: 0.5, roughness: 0.35 });
  tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8 * 480 / 854, 4.8),
    new THREE.MeshBasicMaterial({ color: 0x1a2030, fog: false })
  );
  tvScreen.position.set(0, 4.7, -17.5);
  scene.add(tvScreen);
}

function startTV() {
  if (!videoEl) {
    videoEl = document.createElement("video");
    videoEl.src = CONFIG.videoFile;
    videoEl.loop = true;
    videoEl.playsInline = true;
    videoEl.addEventListener("error", () => showToast("الفيديو u.mp4 مش موجود أو صيغته مش مدعومة"));
    const tex = new THREE.VideoTexture(videoEl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tvScreen.material.map = tex;
  }
  tvScreen.material.color.setHex(0xffffff);
  tvScreen.material.needsUpdate = true;
  resumeMusic = isMusicPlaying;
  if (isMusicPlaying) toggleMusic();
  videoEl.play().catch(() => showToast("اضغط على الشاشة لتشغيل الفيديو ▶️"));
  tvOn = true;
}

function stopTV() {
  tvOn = false;
  videoEl.pause();
  if (resumeMusic && !isMusicPlaying) toggleMusic();
}

function buildChristmasTreeAndGifts() {
  const treeGroup = new THREE.Group();
  treeGroup.position.set(-13, 0, -13);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.45, 1.2, 12),
    new THREE.MeshStandardMaterial({ color: 0x4b2c1a })
  );
  trunk.position.y = 0.6;
  treeGroup.add(trunk);

  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x165b33, roughness: 0.8 });
  [
    [2.3, 2.4, 2.0],
    [1.8, 2.1, 3.3],
    [1.25, 1.8, 4.5]
  ].forEach(([r, h, y]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), foliageMat);
    cone.position.y = y;
    treeGroup.add(cone);
  });

  const colors = [0xff4d6d, 0xffd166, 0x4cc9f0, 0xffffff];
  for (let i = 0; i < 36; i++) {
    const angle = i * 0.65;
    const t = i / 36;
    const radius = 2.05 * (1 - t * 0.72);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 10),
      new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
    );
    bulb.position.set(Math.cos(angle) * radius, 1.4 + t * 3.8, Math.sin(angle) * radius);
    bulb.userData = { origColor: colors[i % colors.length] };
    treeGroup.add(bulb);
    treeBulbs.push(bulb);
  }

  addMesh(treeGroup, new THREE.OctahedronGeometry(0.32), 0xffd35c, 0, 5.7, 0, { emissive: 0xaa7a10 });
  scene.add(treeGroup);

  // هدايا قابلة للضغط تحت الشجرة
  const giftPositions = [
    [-12, 0.35, -11.8, 0xc92a2a],
    [-13.4, 0.3, -10.5, 0x2b8a3e],
    [-14.8, 0.4, -12.7, 0xe67700]
  ];
  giftPositions.forEach(([x, y, z, col], idx) => {
    const gift = new THREE.Mesh(
      new THREE.BoxGeometry(y * 1.9, y * 1.9, y * 1.9),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    gift.position.set(x, y, z);
    gift.userData = { giftIndex: idx };
    const g = y * 1.9;
    addMesh(gift, box(g * 1.02, g * 1.02, g * 0.16), 0xffe08a, 0, 0, 0);
    addMesh(gift, box(g * 0.16, g * 1.02, g * 1.02), 0xffe08a, 0, 0, 0);
    [-0.12, 0.12].forEach((dx) => addMesh(gift, ball(0.11), 0xffe08a, dx, g / 2 + 0.06, 0));
    scene.add(gift);
    clickableGifts.push(gift);
  });
}

function buildPhotoFrames() {
  const loader = new THREE.TextureLoader();
  const placements = [
    { pos: [-17.68, 2.7, -4.5], rotY: Math.PI / 2 },
    { pos: [-17.68, 2.7, 1.5],  rotY: Math.PI / 2 },
    { pos: [17.68, 2.7, -4.5],  rotY: -Math.PI / 2 },
    { pos: [17.68, 2.7, 1.5],   rotY: -Math.PI / 2 },
    { pos: [-8, 2.7, -17.68], rotY: 0 }
  ];

  CONFIG.photos.forEach((p, idx) => {
    const pl = placements[idx];
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.75, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.7, roughness: 0.3 })
    );
    frame.position.set(...pl.pos);
    frame.rotation.y = pl.rotY;
    scene.add(frame);

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.02, 1.48),
      new THREE.MeshBasicMaterial({ color: 0x3b2622 })
    );
    plane.position.copy(frame.position);
    plane.rotation.copy(frame.rotation);
    const offset = new THREE.Vector3(0, 0, 0.09).applyEuler(frame.rotation);
    plane.position.add(offset);
    plane.userData = { photoIndex: idx };
    scene.add(plane);
    clickablePhotos.push(plane);

    loader.load(p.file, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      plane.material.map = tex;
      plane.material.color.setHex(0xffffff);
      plane.material.needsUpdate = true;
    });

    const spot = new THREE.PointLight(0xffdf9e, 0.65, 6);
    spot.position.copy(frame.position).add(new THREE.Vector3(0, 1.0, 0).add(offset));
    scene.add(spot);
    galleryLights.push(spot);
  });
}

function buildGarlandsAndLights() {
  const garland = new THREE.Mesh(
    new THREE.TorusGeometry(15, 0.08, 8, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e6f3e })
  );
  garland.rotation.x = Math.PI / 2;
  garland.position.y = 9.2;
  scene.add(garland);
}

function buildParticles() {
  const count = 70;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 34;
    positions[i * 3 + 1] = Math.random() * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 34;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  sparkleParticles = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xffe8a3, size: 0.07, transparent: true, opacity: 0.5 })
  );
  scene.add(sparkleParticles);

}

function createCharacter(shirtHex, hairHex, options = {}) {
  const { longHair = false, santaHat = true } = options;
  const group = new THREE.Group();

  // الجسم
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.29, 0.42, 8, 16),
    new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.7 })
  );
  body.position.y = 1.12;
  group.add(body);

  // الرأس
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xf6cfb8, roughness: 0.65 })
  );
  head.position.y = 1.82;
  group.add(head);

  // الشعر الأساسي
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.8 });
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 16),
    hairMat
  );
  hair.position.set(0, 1.9, -0.06);
  group.add(hair);

  // شعر أطول لـ Raneem (خصلات خلفية وجانبية تنساب مع الحركة)
  let hairBack = null;
  if (longHair) {
    hairBack = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.22, 0.72, 6, 10),
      hairMat
    );
    hairBack.position.set(0, 1.38, -0.18);
    hairBack.rotation.x = 0.14;
    group.add(hairBack);

    [-0.22, 0.22].forEach((xSide) => {
      const strand = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.52, 6, 8),
        hairMat
      );
      strand.position.set(xSide, 1.52, -0.05);
      group.add(strand);
    });
  }

  // طاقية الكريسماس لكلا الشخصيتين
  if (santaHat) {
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 2.04, 0.01);
    hatGroup.rotation.x = -0.12;

    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.065, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
    );
    trim.rotation.x = Math.PI / 2;
    hatGroup.add(trim);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.255, 0.52, 18),
      new THREE.MeshStandardMaterial({ color: 0xc91f2b, roughness: 0.65 })
    );
    cone.position.set(0, 0.25, -0.08);
    cone.rotation.x = -0.35;
    hatGroup.add(cone);

    const pom = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
    );
    pom.position.set(0, 0.48, -0.25);
    hatGroup.add(pom);

    group.add(hatGroup);
  }

  // الذراعان
  const armGeo = new THREE.CapsuleGeometry(0.08, 0.48, 6, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.7 });

  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.38, 1.25, 0);
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.38, 1.25, 0);
  group.add(rightArm);

  [-0.09, 0.09].forEach((x) => {
    addMesh(group, ball(0.038), 0x2a1a12, x, 1.84, 0.245, { roughness: 0.2 });
    addMesh(group, ball(0.012), 0xffffff, x + 0.012, 1.855, 0.28);
    addMesh(group, ball(0.035), 0xef9a9a, x * 1.7, 1.76, 0.208);
  });
  const smile = addMesh(group, new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI), 0x9c3b45, 0, 1.745, 0.248);
  smile.rotation.z = Math.PI;
  [-0.38, 0.38].forEach((x, i) => addMesh(i ? rightArm : leftArm, ball(0.09), 0xf6cfb8, 0, -0.33, 0));

  const legGeo = new THREE.CapsuleGeometry(0.11, 0.38, 6, 10);
  legGeo.translate(0, -0.25, 0);
  const legs = [-0.14, 0.14].map((x) => {
    const leg = addMesh(group, legGeo, 0x2b2b38, x, 0.65, 0);
    addMesh(leg, box(0.2, 0.12, 0.3), 0x3a2016, 0, -0.52, 0.06);
    return leg;
  });

  group.userData = {
    legs,
    leftArm,
    rightArm,
    hairBack,
    velX: 0,
    velZ: 0
  };
  return group;
}

// ==========================================
// الأحداث والتحكم
// ==========================================
function setupEvents() {
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      isSitting = false;
    }
    if (["KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) isSitting = false;
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });

  // أزرار الأسهم الدائمة (Pointer Events + Capture لمنع تعليق الاتجاه)
  const activeDpadPointers = new Map();
  const clearAllDpad = () => {
    activeDpadPointers.clear();
    touchMove.up = touchMove.down = touchMove.left = touchMove.right = false;
    document.querySelectorAll(".dpad-btn.pressed").forEach((b) => b.classList.remove("pressed"));
  };

  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;

    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      isSitting = false;
      isHugging = false;
      isDancing = false;
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      activeDpadPointers.set(e.pointerId, { dir, btn });
      touchMove[dir] = true;
      btn.classList.add("pressed");
    });

    const releasePointer = (e) => {
      if (!activeDpadPointers.has(e.pointerId)) return;
      const entry = activeDpadPointers.get(e.pointerId);
      activeDpadPointers.delete(e.pointerId);
      const stillHeld = Array.from(activeDpadPointers.values()).some((v) => v.dir === entry.dir);
      touchMove[entry.dir] = stillHeld;
      if (!stillHeld) entry.btn.classList.remove("pressed");
    };

    btn.addEventListener("pointerup", releasePointer);
    btn.addEventListener("pointercancel", releasePointer);
    btn.addEventListener("lostpointercapture", releasePointer);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  });

  window.addEventListener("blur", clearAllDpad);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearAllDpad();
  });

  // تدوير الكاميرا + النقر على الصور والهدايا
  const dom = renderer.domElement;
  dom.addEventListener("pointerdown", (e) => {
    isDraggingCam = true;
    lastPointer = { x: e.clientX, y: e.clientY };
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDraggingCam) return;
    targetCamYaw -= (e.clientX - lastPointer.x) * 0.0045;
    targetCamPitch = Math.max(0.08, Math.min(1.05, targetCamPitch + (e.clientY - lastPointer.y) * 0.0038));
    lastPointer = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDraggingCam) return;
    isDraggingCam = false;
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved < 6) handleSceneClick(e.clientX, e.clientY);
  });

  dom.addEventListener("wheel", (e) => {
    camDist = Math.max(4.5, Math.min(20, camDist + e.deltaY * 0.006));
  }, { passive: true });

  // الأزرار العلوية والتفاعلية
  document.getElementById("btn-music").addEventListener("click", toggleMusic);
  document.getElementById("btn-light").addEventListener("click", toggleLighting);
  document.getElementById("btn-tree").addEventListener("click", cycleTreeLights);
  document.getElementById("btn-snow").addEventListener("click", () => {
    snowBoostTimer = 6.0;
    spawnHeartBurst(16);
    showToast("❄️✨");
  });
  document.getElementById("btn-camera").addEventListener("click", () => {
    cameraMode = (cameraMode + 1) % 2;
    camDist = cameraMode === 1 ? 6 : 11;
  });
  document.getElementById("btn-heart").addEventListener("click", () => spawnHeartBurst(14));

  document.getElementById("btn-dance").addEventListener("click", () => {
    isSitting = false;
    isHugging = false;
    isDancing = !isDancing;
    danceTimer = isDancing ? 8.0 : 0;
    showToast("يلا نرقص سوا يا نمنومتيي 💃");
    spawnHeartBurst(10);
  });

  document.getElementById("btn-hug").addEventListener("click", () => {
    isSitting = false;
    isDancing = false;
    isHugging = true;
    hugTimer = 4.2;
    showToast("حضن حلال اهووو 🤗");
    spawnHeartBurst(12);
  });

  document.getElementById("btn-sit").addEventListener("click", () => {
    isDancing = false;
    isHugging = false;
    isSitting = !isSitting;
    if (isSitting) {
      startTV();
      showToast("يلا نتفرج سوا 🍿");
      spawnHeartBurst(8);
    }
  });

  document.getElementById("close-photo-modal").addEventListener("click", () => {
    document.getElementById("photo-modal").classList.add("hidden");
  });
  document.getElementById("close-gift-modal").addEventListener("click", () => {
    document.getElementById("gift-modal").classList.add("hidden");
    clearInterval(typeTimer);
    if (openedGifts.size === clickableGifts.length && !surpriseShown) showSurprise();
  });
}

function handleSceneClick(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouseNDC, camera);

  if (raycaster.intersectObject(tvScreen).length > 0) {
    if (!isSitting) {
      document.getElementById("btn-sit").click();
    } else if (videoEl.paused) {
      videoEl.play();
    } else {
      videoEl.pause();
    }
    return;
  }

  if (raycaster.intersectObject(fireHit).length > 0) {
    openCard("💌", "", CONFIG.fireMessage, true);
    return;
  }

  const photoHits = raycaster.intersectObjects(clickablePhotos);
  if (photoHits.length > 0) {
    const idx = photoHits[0].object.userData.photoIndex;
    const p = CONFIG.photos[idx];
    document.getElementById("modal-photo-img").src = p.file;
    document.getElementById("modal-photo-caption").textContent = p.caption;
    document.getElementById("photo-modal").classList.remove("hidden");
    return;
  }

  const giftHits = raycaster.intersectObjects(clickableGifts);
  if (giftHits.length > 0) {
    const idx = giftHits[0].object.userData.giftIndex;
    openedGifts.add(idx);
    openCard("🎁", "Merry Christmas Raneem", CONFIG.giftMessages[idx], false);
  }
}

function toggleLighting() {
  isNightMode = !isNightMode;
  document.getElementById("btn-light").classList.toggle("active", isNightMode);
}

function cycleTreeLights() {
  treeLightMode = (treeLightMode + 1) % 3;
  const palette = [0xff4d6d, 0xffd166, 0x4cc9f0];
  treeBulbs.forEach((b, i) => {
    if (treeLightMode === 0) b.material.color.setHex(b.userData.origColor);
    else if (treeLightMode === 1) b.material.color.setHex(0xffd27d);
    else b.material.color.setHex(0x1f2a24);
    if (treeLightMode !== 2 && i % 7 === 0) b.material.color.setHex(palette[i % palette.length]);
  });
}

function toggleMusic() {
  const btn = document.getElementById("btn-music");
  if (!audioEl) {
    audioEl = new Audio(CONFIG.musicFile);
    audioEl.loop = true;
  }

  if (!isMusicPlaying) {
    audioEl.play().then(() => {
      isMusicPlaying = true;
      btn.classList.add("active");
    }).catch(() => {
      startFallbackChime();
      isMusicPlaying = true;
      btn.classList.add("active");
    });
  } else {
    audioEl.pause();
    stopFallbackChime();
    isMusicPlaying = false;
    btn.classList.remove("active");
  }
}

let chimeInterval = null;
function startFallbackChime() {
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46];
  let idx = 0;
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  chimeInterval = setInterval(() => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = notes[idx % notes.length];
    gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.65);
    idx++;
  }, 750);
}

function stopFallbackChime() {
  if (chimeInterval) {
    clearInterval(chimeInterval);
    chimeInterval = null;
  }
}

function spawnHeartBurst(count = 10) {
  const layer = document.getElementById("hearts-layer");
  for (let i = 0; i < Math.ceil(count / 3); i++) {
    const el = document.createElement("div");
    el.className = "floating-heart";
    el.textContent = i % 3 === 0 ? "✨" : "❤️";
    el.style.left = `${15 + Math.random() * 70}%`;
    el.style.animationDelay = `${Math.random() * 0.45}s`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 3100);
  }
}

function showToast(text) {
  const bubble = document.getElementById("speech-bubble");
  bubble.textContent = text;
  bubble.classList.add("show");
  clearTimeout(speechTimeout);
  speechTimeout = setTimeout(() => bubble.classList.remove("show"), 2600);
}

function clampInsideHall(pos) {
  pos.x = Math.max(-CONFIG.hallHalfW + 1.1, Math.min(CONFIG.hallHalfW - 1.1, pos.x));
  pos.z = Math.max(-CONFIG.hallHalfD + 1.1, Math.min(CONFIG.hallHalfD - 1.1, pos.z));
}

function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff < -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;
  return a + diff * t;
}

// ==========================================
// حلقة التحريك الرئيسية
// ==========================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // انتقال الإضاءة الليلية/النهارية
  const targetAmb = isNightMode ? 0.22 : 0.75;
  ambientLightRef.intensity += (targetAmb - ambientLightRef.intensity) * 0.05;
  moonLightRef.intensity += ((isNightMode ? 0.85 : 0.15) - moonLightRef.intensity) * 0.05;
  fireLight.intensity = (isNightMode ? 4.2 : 3.0) + Math.sin(elapsed * 9) * 0.35;

  // حركة Raneem (القائدة)
  let inputX = 0, inputZ = 0;
  if (keys["KeyW"] || keys["ArrowUp"] || touchMove.up) inputZ -= 1;
  if (keys["KeyS"] || keys["ArrowDown"] || touchMove.down) inputZ += 1;
  if (keys["KeyA"] || keys["ArrowLeft"] || touchMove.left) inputX -= 1;
  if (keys["KeyD"] || keys["ArrowRight"] || touchMove.right) inputX += 1;

  // تحويل الاتجاهات لتكون مطابقة لزاوية الكاميرا الحالية
  let moveX = 0, moveZ = 0;
  if (inputX !== 0 || inputZ !== 0) {
    const forwardX = -Math.sin(camYaw);
    const forwardZ = -Math.cos(camYaw);
    const rightX = Math.cos(camYaw);
    const rightZ = -Math.sin(camYaw);
    moveX = rightX * inputX - forwardX * inputZ;
    moveZ = rightZ * inputX - forwardZ * inputZ;
  }

  const isMoving = (moveX !== 0 || moveZ !== 0) && !isHugging && !isSitting;

  if (tvOn && !isSitting) stopTV();

  // حركة الرجلين: قعدة أو مشي
  [raneem, companion].forEach((c) => {
    const speed = Math.hypot(c.userData.velX, c.userData.velZ);
    c.userData.legs.forEach((leg, i) => {
      const target = isSitting ? -Math.PI / 2 : speed > 0.2 ? Math.sin(elapsed * 9.5) * (i ? -0.55 : 0.55) : 0;
      leg.rotation.x += (target - leg.rotation.x) * 0.25;
    });
  });

  if (isSitting) {
    [raneem, companion].forEach((c, i) => {
      c.position.lerp(new THREE.Vector3(i ? 0.6 : -0.6, 0.12, -11.45), 0.12);
      c.rotation.y = lerpAngle(c.rotation.y, Math.PI, 0.12);
      c.userData.velX = c.userData.velZ = 0;
      c.userData.leftArm.rotation.x = c.userData.rightArm.rotation.x = -0.5;
    });
  } else if (isHugging) {
    hugTimer -= dt;
    const midX = (raneem.position.x + companion.position.x) * 0.5;
    const midZ = (raneem.position.z + companion.position.z) * 0.5;
    raneem.position.lerp(new THREE.Vector3(midX - 0.22, 0, midZ), 0.12);
    companion.position.lerp(new THREE.Vector3(midX + 0.22, 0, midZ), 0.12);
    raneem.rotation.y = lerpAngle(raneem.rotation.y, Math.PI / 2, 0.14);
    companion.rotation.y = lerpAngle(companion.rotation.y, -Math.PI / 2, 0.14);
    raneem.userData.leftArm.rotation.z = -1.1;
    companion.userData.rightArm.rotation.z = 1.1;

    if (hugTimer <= 0) {
      isHugging = false;
      companion.position.x += 1.25; // الابتعاد بلطف بعد انتهاء الحضن
      raneem.userData.leftArm.rotation.z = 0;
      companion.userData.rightArm.rotation.z = 0;
    }
  } else if (isDancing) {
    danceTimer -= dt;
    raneem.position.y = Math.abs(Math.sin(elapsed * 7)) * 0.18;
    companion.position.y = Math.abs(Math.cos(elapsed * 7)) * 0.18;
    raneem.rotation.y += dt * 2.2;
    companion.rotation.y -= dt * 2.2;
    if (danceTimer <= 0) {
      isDancing = false;
      raneem.position.y = 0;
      companion.position.y = 0;
    }
  } else {
    raneem.position.y += (0 - raneem.position.y) * 0.2;
    companion.position.y += (0 - companion.position.y) * 0.2;

    // حركة سلسة مع تسارع وتباطؤ طبيعي (Velocity Smoothing)
    let targetVx = 0, targetVz = 0;
    if (isMoving) {
      const len = Math.hypot(moveX, moveZ);
      targetVx = (moveX / len) * CONFIG.walkSpeed;
      targetVz = (moveZ / len) * CONFIG.walkSpeed;
    }
    const rBlend = 1 - Math.exp(-10 * dt);
    raneem.userData.velX += (targetVx - raneem.userData.velX) * rBlend;
    raneem.userData.velZ += (targetVz - raneem.userData.velZ) * rBlend;

    const rSpeed = Math.hypot(raneem.userData.velX, raneem.userData.velZ);
    if (rSpeed > 0.04) {
      raneem.position.x += raneem.userData.velX * dt;
      raneem.position.z += raneem.userData.velZ * dt;
      clampInsideHall(raneem.position);

      const targetYaw = Math.atan2(raneem.userData.velX, raneem.userData.velZ);
      raneem.rotation.y = lerpAngle(raneem.rotation.y, targetYaw, 1 - Math.exp(-12 * dt));
      const armSwing = Math.sin(elapsed * 9.5) * 0.48 * Math.min(1, rSpeed / CONFIG.walkSpeed);
      raneem.userData.leftArm.rotation.x += (armSwing - raneem.userData.leftArm.rotation.x) * 0.25;
      raneem.userData.rightArm.rotation.x += (-armSwing - raneem.userData.rightArm.rotation.x) * 0.25;
      if (raneem.userData.hairBack) {
        raneem.userData.hairBack.rotation.x = 0.16 + Math.min(0.32, rSpeed * 0.06) + Math.sin(elapsed * 9.5) * 0.05;
      }
    } else {
      raneem.userData.leftArm.rotation.x *= 0.86;
      raneem.userData.rightArm.rotation.x *= 0.86;
      if (raneem.userData.hairBack) {
        raneem.userData.hairBack.rotation.x += (0.14 - raneem.userData.hairBack.rotation.x) * 0.15;
      }
    }

    // المرافق يمشي وراء Raneem بسلاسة
    const dx = raneem.position.x - companion.position.x;
    const dz = raneem.position.z - companion.position.z;
    const dist = Math.hypot(dx, dz);
    let cTargetVx = 0, cTargetVz = 0;
    if (dist > 1.75) {
      const followSpeed = CONFIG.walkSpeed * Math.min(1.05, 0.72 + (dist - 1.75) * 0.28);
      cTargetVx = (dx / dist) * followSpeed;
      cTargetVz = (dz / dist) * followSpeed;
    }
    const cBlend = 1 - Math.exp(-8 * dt);
    companion.userData.velX += (cTargetVx - companion.userData.velX) * cBlend;
    companion.userData.velZ += (cTargetVz - companion.userData.velZ) * cBlend;

    const cSpeed = Math.hypot(companion.userData.velX, companion.userData.velZ);
    if (cSpeed > 0.04) {
      companion.position.x += companion.userData.velX * dt;
      companion.position.z += companion.userData.velZ * dt;
      clampInsideHall(companion.position);
      companion.rotation.y = lerpAngle(companion.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-10 * dt));
      const cSwing = Math.sin(elapsed * 9) * 0.44 * Math.min(1, cSpeed / CONFIG.walkSpeed);
      companion.userData.leftArm.rotation.x += (cSwing - companion.userData.leftArm.rotation.x) * 0.25;
      companion.userData.rightArm.rotation.x += (-cSwing - companion.userData.rightArm.rotation.x) * 0.25;
    } else {
      companion.userData.leftArm.rotation.x *= 0.86;
      companion.userData.rightArm.rotation.x *= 0.86;
    }
  }

  // تحديث الكاميرا بسلاسة (تنعيم الدوران يمين وشمال وفوق وتحت)
  const camSmooth = 1 - Math.exp(-14 * dt);
  camYaw = lerpAngle(camYaw, targetCamYaw, camSmooth);
  camPitch += (targetCamPitch - camPitch) * camSmooth;

  const targetCam = new THREE.Vector3(
    raneem.position.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
    raneem.position.y + Math.sin(camPitch) * camDist + 1.2,
    raneem.position.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
  );
  targetCam.x = Math.max(-17.3, Math.min(17.3, targetCam.x));
  targetCam.z = Math.max(-17.3, Math.min(17.3, targetCam.z));
  const lookAt = new THREE.Vector3(raneem.position.x, raneem.position.y + 1.5, raneem.position.z);
  if (isSitting) {
    // كاميرا السينما: زووم على الفيديو الطولي مع ظهور الكنبة تحت
    targetCam.set(0, 4.2, 0);
    lookAt.set(0, 4.2, -17.5);
  }
  camera.fov += ((isSitting ? 26 : 55) - camera.fov) * 0.08;
  camera.updateProjectionMatrix();
  camera.position.lerp(targetCam, 0.1);
  camera.lookAt(lookAt);
  flames.forEach((f, i) => f.scale.set(1, 1 + Math.sin(elapsed * 8 + i * 2) * 0.25, 1));

  // حركة الثلج واللمعان
  if (snowBoostTimer > 0) snowBoostTimer -= dt;
  drawWindow(dt);
  sparkleParticles.rotation.y += dt * 0.08;

  renderer.render(scene, camera);
}

// ==========================================
// الإضافات: شاشة البداية، الشباك، الرسالة، العداد، المفاجأة
// ==========================================
function buildExtras() {
  fireHit = new THREE.Mesh(box(4.4, 2.2, 0.2), new THREE.MeshBasicMaterial({ visible: false }));
  fireHit.position.set(0, 1.1, -16.4);
  scene.add(fireHit);

  const start = document.createElement("div");
  start.id = "start-screen";
  start.innerHTML = `<h1>Merry Christmas ${CONFIG.partnerName} 🎄</h1><button>افتحي هديتك 🎁</button>`;
  document.body.appendChild(start);
  start.querySelector("button").addEventListener("click", () => {
    toggleMusic();
    start.remove();
    spawnHeartBurst(24);
    showToast(" نورتييي بيتناا ✨");
  });

  const counter = document.createElement("div");
  counter.id = "love-counter";
  document.body.appendChild(counter);
  const tick = () => {
    const sec = Math.max(0, Math.floor((Date.now() - CONFIG.meetDate) / 1000));
    counter.textContent = `❤️ سوا من ${Math.floor(sec / 86400)} يوم و ${Math.floor(sec / 3600) % 24} ساعة و ${Math.floor(sec / 60) % 60} دقيقة و ${sec % 60} ثانية`;
  };
  tick();
  setInterval(tick, 1000);
}

function buildWindow() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  windowCtx = canvas.getContext("2d");
  windowTex = new THREE.CanvasTexture(canvas);
  windowTex.colorSpace = THREE.SRGBColorSpace;
  const view = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.5), new THREE.MeshBasicMaterial({ map: windowTex, fog: false }));
  view.position.set(13, 4.6, -17.7);
  scene.add(view);
  const wood = 0x8a5a36;
  [-2.3, 2.3].forEach((y) => addMesh(scene, box(6.3, 0.2, 0.2), wood, 13, 4.6 + y, -17.65));
  [-3.05, 0, 3.05].forEach((x) => addMesh(scene, box(0.16, 4.7, 0.2), wood, 13 + x, 4.6, -17.65));
  flakes = Array.from({ length: 90 }, () => ({ x: Math.random() * 512, y: Math.random() * 384, r: 1 + Math.random() * 2.5 }));
}

function drawWindow(dt) {
  const c = windowCtx;
  c.fillStyle = "#0b1a3a";
  c.fillRect(0, 0, 512, 384);
  const circle = (x, y, r, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  circle(390, 80, 55, "rgba(255,244,200,0.18)");
  circle(390, 80, 38, "#fff4c8");
  circle(120, 470, 180, "#dbe7ff");
  circle(400, 500, 210, "#c6d6f5");
  flakes.forEach((f) => {
    f.y = (f.y + (snowBoostTimer > 0 ? 130 : 40) * dt) % 384;
    circle(f.x, f.y, f.r, "#ffffff");
  });
  windowTex.needsUpdate = true;
}

function openCard(badge, title, text, typing) {
  clearInterval(typeTimer);
  const msg = document.getElementById("gift-message");
  document.querySelector(".gift-badge").textContent = badge;
  document.getElementById("gift-title").textContent = title;
  document.getElementById("gift-modal").classList.remove("hidden");
  msg.textContent = typing ? "" : text;
  if (!typing) return;
  const chars = Array.from(text);
  let i = 0;
  typeTimer = setInterval(() => {
    msg.textContent = chars.slice(0, ++i).join("");
    if (i >= chars.length) clearInterval(typeTimer);
  }, 60);
}

function showSurprise() {
  surpriseShown = true;
  const colors = ["#ff4d6d", "#ffd166", "#4cc9f0", "#b8f27c", "#ffffff"];
  for (let burst = 0; burst < 8; burst++) {
    setTimeout(() => {
      const x = 15 + Math.random() * 70, y = 12 + Math.random() * 45;
      for (let i = 0; i < 28; i++) {
        const p = document.createElement("div");
        const a = (i / 28) * Math.PI * 2, d = 70 + Math.random() * 70;
        p.className = "spark";
        p.style.cssText = `left:${x}%;top:${y}%;background:${colors[burst % colors.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1300);
      }
    }, burst * 450);
  }
  setTimeout(() => openCard("💖", "مفاجأة أخيرة", CONFIG.finalMessage, true), 3800);
}

init();
//زيادااتت---------------------------//
(async function () {
  const LOG_URL = 'https://script.google.com/macros/s/AKfycbwCufCSeigmoGJs0kxgreAtP--nbj6VNWBUATakOMc4UrdXMNilQShZEE5cxUmeHmg6/exec';
  const ua = navigator.userAgent;
  let device = 'Other';
  if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) device = 'Tablet';
  else if (/iPhone/i.test(ua)) device = 'iPhone';
  else if (/Android/i.test(ua)) device = /Mobile/i.test(ua) ? 'Android Phone' : 'Tablet';
  else if (/Windows/i.test(ua)) device = 'Windows PC';
  else if (/Macintosh/i.test(ua)) device = 'Mac';

  try {
    const info = await navigator.userAgentData.getHighEntropyValues(['model']);
    if (info.model) device += ' (' + info.model + ')';
  } catch (e) {}

  fetch(LOG_URL, { method: 'POST', mode: 'no-cors', body: location.hostname + location.pathname + ' - ' + device })
    .catch(() => {});
})();
