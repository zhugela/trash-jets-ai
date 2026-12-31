import * as THREE from "three";

function disposeSprite(sprite) {
  if (!sprite) return;
  const material = sprite.material;
  if (material?.map) material.map.dispose();
  material?.dispose?.();
  sprite.geometry?.dispose?.();
}

function disposePlayer(player) {
  player.traverse((child) => {
    child.geometry?.dispose?.();
    const material = child.material;
    if (!material) return;
    if (material.map) material.map.dispose();
    material.dispose?.();
  });
}

function initializeCabin3d() {
  const frame = document.querySelector(".canvas-wrap");
  const fallback = document.getElementById("cabinCanvas");
  if (!frame || !fallback) return;

  const host = document.createElement("div");
  host.className = "scene-viewport";
  frame.insertBefore(host, fallback);
  host.appendChild(fallback);

  const restoreFallback = () => {
    window.update3DState = undefined;
    window.show3DBubble = undefined;
    if (host.parentNode) {
      frame.insertBefore(fallback, host);
      host.remove();
    }
    fallback.style.setProperty("opacity", "1", "important");
    fallback.style.setProperty("position", "relative", "important");
    fallback.style.setProperty("inset", "auto", "important");
    fallback.style.setProperty("width", "100%", "important");
    fallback.style.setProperty("height", "auto", "important");
    fallback.style.setProperty("aspect-ratio", "800 / 440", "important");
    fallback.style.setProperty("z-index", "1", "important");
  };

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  } catch (_) {
    renderer?.dispose?.();
    restoreFallback();
    return;
  }

  renderer.domElement.className = "cabin-3d";
  renderer.domElement.setAttribute("aria-label", "3D cabin view");
  host.appendChild(renderer.domElement);
  const scanlines = frame.querySelector(".scanlines");
  if (scanlines) host.appendChild(scanlines);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071311);
  const camera = new THREE.OrthographicCamera(-12, 12, 7, -7, 0.1, 100);
  camera.position.set(13, 15, 15);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xaaffb4, 0x07100d, 2.1));
  const key = new THREE.DirectionalLight(0xc8ffd2, 2.6);
  key.position.set(5, 12, 8);
  scene.add(key);
  const redLight = new THREE.PointLight(0xff4d3d, 0, 12);
  redLight.position.set(0, 5, 0);
  scene.add(redLight);

  const greenMat = new THREE.MeshStandardMaterial({ color: 0x21483b, roughness: 0.8, metalness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x10221d, roughness: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x7dff72, emissive: 0x183d1a, roughness: 0.65 });
  const fireMat = new THREE.MeshStandardMaterial({ color: 0xff573d, emissive: 0x7a160c, emissiveIntensity: 1.7 });
  const cabin = new THREE.Group();
  scene.add(cabin);
  const box = (size, material, position, parent = cabin) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  };

  box([18, 0.25, 10], darkMat, [0, -0.3, 0]);
  box([18, 3, 0.25], greenMat, [0, 1.2, -5]);
  box([18, 3, 0.25], greenMat, [0, 1.2, 5]);
  for (let x = -7.5; x <= 7.5; x += 3) {
    box([0.08, 1.5, 3.1], trimMat, [x, 1.35, -4.82]);
    box([0.08, 1.5, 3.1], trimMat, [x, 1.35, 4.82]);
  }
  box([2.2, 2.5, 1.5], darkMat, [8, 1, 0]);
  box([0.15, 1.8, 1.2], trimMat, [8.9, 1.35, 0]);

  const stationPos = {
    engine_top: [-5, 0, -2.8],
    engine_bottom: [-5, 0, 2.8],
    cockpit: [6.1, 0, 0],
    cabin: [0, 0, 0],
  };
  const stationMeshes = new Map();

  const stationSign = (id, station) => {
    if (station?.name) return `${String(station.name).slice(0, 12)} // ${id.toUpperCase()}`;
    return id === "engine_top" ? "ENGINE // TOP" : id === "engine_bottom" ? "ENGINE // LOW" : id.toUpperCase();
  };

  function labelTexture(text, color = "#91ff72", bg = "rgba(4,16,12,.92)") {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 96;
      const context = canvas.getContext("2d");
      if (!context) return null;
      context.fillStyle = bg;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = color;
      context.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
      context.fillStyle = color;
      context.font = "bold 25px monospace";
      context.textAlign = "center";
      context.fillText(String(text || "").slice(0, 25), 256, 59);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    } catch (_) {
      return null;
    }
  }

  function sprite(text, scale = [2.4, 0.45, 1], color = "#91ff72", bg) {
    const material = new THREE.SpriteMaterial({
      map: labelTexture(text, color, bg),
      color,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const object = new THREE.Sprite(material);
    object.scale.set(...scale);
    return object;
  }

  function replaceSpriteTexture(object, text, color, bg) {
    if (!object?.material) return;
    const old = object.material.map;
    const next = labelTexture(text, color, bg);
    object.material.map = next;
    object.material.color.set(color);
    object.material.needsUpdate = true;
    if (old && old !== next) old.dispose();
  }

  function markerRing(radius, material) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.07, 8, 36), material);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.52;
    ring.renderOrder = 2;
    return ring;
  }

  for (const [id, position] of Object.entries(stationPos)) {
    const group = new THREE.Group();
    group.position.set(...position);
    cabin.add(group);
    box([2.2, 0.55, 1.5], id === "cockpit" ? trimMat : greenMat, [0, 0.15, 0], group);
    box([1.55, 0.75, 0.85], darkMat, [0, 0.72, 0], group);
    const sign = sprite(
      stationSign(id),
      [2.5, 0.42, 1],
    );
    sign.position.set(0, 1.55, 0);
    group.add(sign);
    const standbyRing = markerRing(
      1.22,
      new THREE.MeshBasicMaterial({ color: 0x58d4ff, transparent: true, opacity: 0.3, depthTest: false, depthWrite: false }),
    );
    group.add(standbyRing);
    const focusRing = markerRing(
      1.48,
      new THREE.MeshBasicMaterial({ color: 0xff695e, transparent: true, opacity: 0.82, depthTest: false, depthWrite: false }),
    );
    focusRing.visible = false;
    group.add(focusRing);
    const focusLabel = sprite("⚠ FOCUS // ALERT", [2.05, 0.34, 1], "#ff695e", "rgba(52,10,8,.9)");
    focusLabel.position.set(0, 2.65, 0);
    focusLabel.visible = false;
    group.add(focusLabel);
    stationMeshes.set(id, {
      group,
      sign,
      standbyRing,
      focusRing,
      focusLabel,
      fire: null,
      bar: null,
      barText: "",
      barColor: "",
      stationName: "",
      active: false,
      pulsePhase: Math.random() * Math.PI * 2,
    });
  }

  const playerMeshes = new Map();
  function makePlayer(player) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32, 0.52, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0x58d4ff, roughness: 0.65 }),
    );
    group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffd39b }));
    head.position.y = 0.7;
    group.add(head);
    const tag = sprite(String(player.name || "CREW").slice(0, 14), [1.55, 0.3, 1], player.is_ai ? "#ff9b52" : "#d5f4d2");
    tag.position.y = 1.35;
    group.add(tag);
    cabin.add(group);
    return group;
  }

  function mapXY(x, y) {
    return [((Number(x) || 400) - 400) / 38, 0, ((Number(y) || 220) - 220) / 30];
  }

  function syncStation(id, crisis, station) {
    const item = stationMeshes.get(id);
    if (!item) return;
    const stationId = String(station?.id || id);
    const signText = stationSign(stationId, station);
    if (signText !== item.stationName) {
      replaceSpriteTexture(item.sign, signText, "#91ff72");
      item.stationName = signText;
    }
    const active = Boolean(crisis);
    item.active = active;
    item.standbyRing.visible = !active;
    item.focusRing.visible = active;
    item.focusLabel.visible = active;
    if (crisis && !item.fire) {
      item.fire = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.85, 7), fireMat);
      item.fire.position.set(0, 1.65, 0);
      item.fire.rotation.z = Math.PI;
      item.group.add(item.fire);
      item.bar = sprite("REPAIR 0%", [1.8, 0.3, 1], "#ff695e");
      item.bar.position.set(0, 2.15, 0);
      item.group.add(item.bar);
      item.barText = "REPAIR 0%";
      item.barColor = "#ff695e";
    }
    if (!active && item.fire) {
      item.group.remove(item.fire);
      item.fire.geometry.dispose();
      item.fire = null;
      item.group.remove(item.bar);
      disposeSprite(item.bar);
      item.bar = null;
      item.barText = "";
      item.barColor = "";
    }
    if (active && item.bar) {
      const progress = Math.round(Number(crisis.progress) || 0);
      const text = `REPAIR ${progress}%`;
      const color = progress > 65 ? "#91ff72" : "#ff695e";
      if (text !== item.barText || color !== item.barColor) {
        replaceSpriteTexture(item.bar, text, color);
        item.barText = text;
        item.barColor = color;
      }
    }
  }

  let currentState = null;
  let turbulence = 0;
  let bubbleSprite = null;
  let bubbleUntil = 0;

  function findBubbleOwner(sender) {
    const players = Array.isArray(currentState?.players) ? currentState.players : [];
    const match = players.find((player) => String(player.name || "") === String(sender || ""));
    return match ? playerMeshes.get(match.id) : null;
  }

  window.show3DBubble = (sender, text) => {
    try {
      if (!String(text || "").trim()) return;
      if (!bubbleSprite) bubbleSprite = sprite("", [3.4, 0.62, 1], "#07100d", "rgba(218,255,210,.94)");
      const owner = findBubbleOwner(sender);
      if (owner) {
        owner.add(bubbleSprite);
        bubbleSprite.position.set(0, 2.15, 0);
      } else {
        cabin.add(bubbleSprite);
        bubbleSprite.position.set(0, 3.1, 0);
      }
      replaceSpriteTexture(
        bubbleSprite,
        `${String(sender || "广播").slice(0, 10)}：${String(text).slice(0, 24)}`,
        "#07100d",
        "rgba(218,255,210,.94)",
      );
      bubbleUntil = performance.now() + 3000;
      bubbleSprite.visible = true;
      bubbleSprite.material.opacity = 1;
    } catch (_) {
      // 3D chat decoration is optional. The 2D chat log remains authoritative.
    }
  };

  window.update3DState = (state) => {
    currentState = state;
    const active = new Map(
      (Array.isArray(state?.crises) ? state.crises : [])
        .filter((crisis) => crisis && crisis.station != null)
        .map((crisis) => [String(crisis.station), crisis]),
    );
    const stations = new Map(
      (Array.isArray(state?.stations) ? state.stations : [])
        .filter((station) => station && station.id != null)
        .map((station) => [String(station.id), station]),
    );
    Object.keys(stationPos).forEach((id) => syncStation(id, active.get(id), stations.get(id)));
    const seen = new Set();
    (Array.isArray(state?.players) ? state.players : []).forEach((player) => {
      seen.add(player.id);
      let mesh = playerMeshes.get(player.id);
      if (!mesh) {
        mesh = makePlayer(player);
        playerMeshes.set(player.id, mesh);
      }
      const [x, , z] = mapXY(player.x, player.y);
      mesh.position.set(x, 0.2, z);
      mesh.children[0].material.color.set(player.color || (player.is_ai ? 0xff9b52 : 0x58d4ff));
      mesh.children[0].scale.y = player.interacting ? 1.2 : 1;
    });
    for (const [id, mesh] of playerMeshes) {
      if (!seen.has(id)) {
        cabin.remove(mesh);
        disposePlayer(mesh);
        playerMeshes.delete(id);
      }
    }
    const reportedTurbulence = Number(state?.stats?.turbulence);
    turbulence = Number.isFinite(reportedTurbulence)
      ? Math.max(0, Math.min(1, reportedTurbulence))
      : Math.min(1, active.size * 0.22);
  };

  function resize() {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const aspect = width / height;
    renderer.setSize(width, height, false);
    camera.left = -10 * aspect;
    camera.right = 10 * aspect;
    camera.top = 6;
    camera.bottom = -6;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  if (typeof ResizeObserver === "function") new ResizeObserver(resize).observe(host);
  resize();

  let rendering = true;
  function animate(time) {
    if (!rendering) return;
    requestAnimationFrame(animate);
    const wobble = Math.sin(time / 180) * 0.015 * turbulence;
    cabin.rotation.z += (wobble - cabin.rotation.z) * 0.08;
    cabin.rotation.x += (Math.cos(time / 230) * 0.012 * turbulence - cabin.rotation.x) * 0.08;
    redLight.intensity = (currentState?.crises?.length || 0) ? 1.8 + Math.sin(time / 90) * 0.7 : 0;
    for (const item of stationMeshes.values()) {
      if (item.fire) item.fire.rotation.y += 0.08;
      const wave = (Math.sin(time / 125 + item.pulsePhase) + 1) / 2;
      if (item.active) {
        item.focusRing.scale.setScalar(1 + wave * 0.14);
        item.focusRing.material.opacity = 0.42 + wave * 0.42;
        item.focusLabel.material.opacity = 0.72 + wave * 0.28;
      } else {
        item.standbyRing.material.opacity = 0.2 + wave * 0.12;
      }
    }
    if (bubbleSprite) {
      const remaining = bubbleUntil - performance.now();
      bubbleSprite.visible = remaining > 0;
      bubbleSprite.material.opacity = Math.max(0, Math.min(1, remaining > 600 ? 1 : remaining / 600));
    }
    try {
      renderer.render(scene, camera);
    } catch (_) {
      rendering = false;
      renderer.dispose?.();
      restoreFallback();
    }
  }
  requestAnimationFrame(animate);
}

initializeCabin3d();
