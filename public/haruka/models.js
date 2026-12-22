import * as T from "./three.js";

const $ = (selector) => document.querySelector(selector);
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(v));

function halo() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "white");
  g.addColorStop(0.32, "rgba(255,255,255,.4)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}

function character(gltf, size) {
  const root = new T.Group(),
    model = gltf.scene;
  const mixer = new T.AnimationMixer(model);
  const idle = mixer.clipAction(
    gltf.animations.find((a) => /idle/i.test(a.name)),
  );
  const attacks = gltf.animations
    .filter((a) => a !== idle.getClip())
    .map((clip) => mixer.clipAction(clip).setLoop(T.LoopOnce, 1));
  idle.play();
  mixer.update(0);
  const bounds = new T.Box3().setFromObject(model, true);
  const center = bounds.getCenter(new T.Vector3());
  const scale = size / bounds.getSize(new T.Vector3()).y;
  // Keep the slimes' takeoff and landing timing while fitting their travel in the viewer.
  for (const action of attacks) {
    const tracks = action.getClip().tracks;
    const mouth = tracks.find((t) => t.name === "Tongue01.position");
    if (mouth && ["TongueLash", "Feast"].includes(action.getClip().name)) {
      for (const segment of tracks.filter((t) =>
        /^Tongue\d+\.position$/.test(t.name),
      )) {
        if (segment.values.length !== mouth.values.length) continue;
        for (let i = 0; i < segment.values.length; i++) {
          segment.values[i] =
            mouth.values[i] + 0.39 * (segment.values[i] - mouth.values[i]);
        }
      }
    }
    const track = action
      .getClip()
      .tracks.find((t) => t.name === "Base.position");
    if (!track) continue;
    const values = track.values;
    for (const [axis, distance] of [
      [1, 0.84],
      [2, 1.15],
    ]) {
      let peak = 0;
      for (let i = axis; i < values.length; i += 3)
        peak = Math.max(peak, Math.abs(values[i]));
      const factor = Math.min(1, distance / (peak * scale));
      for (let i = axis; i < values.length; i += 3) values[i] *= factor;
    }
  }
  const pivot = new T.Group();
  pivot.add(model);
  pivot.position.set(-center.x, -bounds.min.y, -center.z);
  root.add(pivot);
  root.scale.setScalar(scale);
  model.traverse((o) => {
    if (o.isMesh) {
      o.frustumCulled = false;
      o.material.metalness = 0;
      if (o.material.name === "Mulberry")
        o.material.color.setRGB(0.089, 0.009, 0.018);
      if (o.material.name === "Wet raspberry") {
        o.material.color.setRGB(0.73, 0.108, 0.17);
        o.material.roughness = 0.18;
      }
    }
  });

  let current = null;
  const reset = () => {
    mixer.stopAllAction();
    idle.reset().play();
    current = null;
  };
  mixer.addEventListener("finished", () => {
    current = null;
    idle.reset().play();
  });
  return {
    root,
    attacks,
    reset,
    animate(dt) {
      mixer.update(dt);
    },
    get current() {
      return current;
    },
    act(move = attacks[0]) {
      mixer.stopAllAction();
      current = move;
      move.reset().play();
    },
  };
}

function waystone(stone, earth, texture) {
  const root = new T.Group(),
    model = stone.scene;
  root.add(model);
  root.scale.setScalar(0.185);
  const crystal = model.getObjectByName("Waystone_Crystal");
  const awakeColor = new T.Color(0x9bfaff);
  const bands = model.getObjectByName("Waystone_Grooves");
  const limit = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const fill = new T.Plane(new T.Vector3(0, -1, 0), 0);
  crystal.material = new T.MeshStandardMaterial({
    color: 0x9bfaff,
    emissive: 0x32eeff,
    flatShading: true,
  });
  bands.material = new T.MeshBasicMaterial({
    color: 0x9dffff,
    side: T.DoubleSide,
  });
  model.traverse((o) => {
    if (o.isMesh)
      o.material.clippingPlanes = o === bands ? [limit, fill] : [limit];
  });
  const light = new T.PointLight(0x46ffef, 0, 6);
  const shine = new T.Sprite(
    new T.SpriteMaterial({
      map: texture,
      color: 0x47fff5,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  shine.scale.set(9, 9, 1);
  root.add(light, shine);
  const column = new T.Mesh(
    new T.CylinderGeometry(0.6, 2.8, 40, 24, 1, true),
    new T.MeshBasicMaterial({
      color: 0x66fffc,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  column.position.y = 20;
  root.add(column);
  const chips = Array.from({ length: 18 }, (_, i) => {
    const name = i < 10 ? "Slab_" + "ABCDE"[i % 5] : "Clod_" + "ABC"[i % 3];
    const chip = earth.scene.getObjectByName(name).clone();
    chip.scale.setScalar(i < 10 ? 1 : 1.5);
    root.add(chip);
    return chip;
  });
  const positions = new Float32Array(120 * 3);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(positions, 3));
  const sparks = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0xa1fff4,
      map: texture,
      transparent: true,
      size: 0.12,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  sparks.frustumCulled = false;
  root.add(sparks);
  let time = 0;
  return {
    root,
    act() {
      time = 0;
    },
    animate(dt, still) {
      time = still ? 10 : time + dt;
      const t = time,
        rise = clamp((t - 1.2) / 4.6);
      const strain = Math.sin(Math.PI * rise);
      // Integrate the two cosine ramps used by Haruka's slow wake.
      const ramp = (x, k) =>
        (x - (k * Math.sin((Math.PI * x) / k)) / Math.PI) / 2;
      const height =
        (rise < 0.14
          ? ramp(rise, 0.14)
          : rise > 0.82
            ? 0.84 - ramp(1 - rise, 0.18)
            : rise - 0.07) / 0.84;
      model.position.y = -21 * (1 - height) + strain * 0.07 * Math.sin(57 * t);
      model.position.x = strain * 0.05 * Math.sin(45 * t);
      const lit = clamp((t - 6.1) / 2),
        lift = ease((t - 8.1) / 0.8);
      fill.constant = lit * 2.75;
      crystal.position.y = lift * (0.7 + 0.19 * Math.sin(t * 2));
      crystal.material.color.set(0x364945).lerp(awakeColor, lit);
      crystal.material.emissiveIntensity = 0.015 + 2.6 * lit;
      light.position.set(0, lit * 15, 3);
      light.intensity = lit * 3;
      shine.position.set(0, 15.65 + crystal.position.y, 1);
      shine.material.opacity = lit * 0.75;
      column.material.opacity = 0.37 * Math.sin(Math.PI * lift);
      chips.forEach((chip, i) => {
        const angle = (i * 2 * Math.PI) / (i < 10 ? 10 : 8);
        const burst = ease((t - 4.45 - (i % 3) * 0.09) / 1.35);
        const r = (i < 10 ? 1.8 : 3) + burst * (i < 10 ? 4 : 5);
        const jump = Math.sin(Math.PI * burst);
        chip.position.set(
          r * Math.cos(angle),
          -0.36 +
            0.17 * Math.sin(t * 32 + i) * clamp(1 - t / 6) +
            jump * (i < 10 ? 2 : 5) -
            ease((t - 6) / 2) * 2,
          r * Math.sin(angle),
        );
        chip.rotation.set(
          jump * 1.4,
          -angle,
          0.23 * Math.sin(i) + strain * 0.4,
        );
        chip.visible = t < 8;
      });
      sparks.material.opacity = 0.18 + 0.8 * lit;
      for (let i = 0; i < 120; i++) {
        const a = 4.2 * i + t * 0.23,
          r = 1 + (i % 12) * 0.47;
        positions.set(
          [
            Math.sin(a) * r,
            (i * 2.31 + time * (1 + (i % 5) * 0.33)) % 22,
            Math.cos(a) * r,
          ],
          i * 3,
        );
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

// Release frames follow T1SlimeWind and SlimeFlight. Keep trajectories inside the portrait.
function projectiles(earth, texture) {
  const root = new T.Group();
  const rock = earth.scene.getObjectByName("Clod_A").clone();
  rock.position.set(0, 0, 0);
  const box = new T.Box3().setFromObject(rock);
  rock.scale.setScalar(1.05 / box.getSize(new T.Vector3()).length());
  rock.position
    .copy(box.getCenter(new T.Vector3()))
    .multiplyScalar(-rock.scale.x);
  const shot = new T.Group();
  shot.add(rock);
  root.add(shot);
  const gusts = [39, 62].map(() => {
    const group = new T.Group();
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: texture,
        color: 0x86ffe9,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    group.add(glow);
    const ring = new T.CylinderGeometry(0.22, 0.27, 0.06, 28, 1, true, 0, 4.8);
    const mat = new T.MeshBasicMaterial({
      color: 0xc7fff4,
      side: T.DoubleSide,
    });
    for (let i = 0; i < 3; i++) {
      const arc = new T.Mesh(ring, mat);
      arc.rotation.set(i * 1.05, i * 2, 0.4);
      group.add(arc);
    }
    root.add(group);
    return group;
  });
  return {
    root,
    update(move, heading) {
      root.rotation.y = heading;
      const frame = 60 * (move?.time || 0),
        name = move?.getClip().name;
      shot.visible = name === "RockShot" && frame >= 18 && frame <= 110;
      if (shot.visible) {
        const rise = ease((frame - 18) / 36),
          t = clamp((frame - 83) / 27);
        shot.position.set(
          -0.45,
          1.78 * rise + 0.4 * Math.sin(Math.PI * t) - 1.05 * t,
          1.75 + t * 2.2,
        );
        shot.scale.setScalar((1 - ease((t - 0.76) / 0.24)) * rise);
        shot.rotation.set(t * 7, frame * 0.04, t);
      }
      gusts.forEach((g, i) => {
        const t = (frame - [39, 62][i]) / 26;
        g.visible = name === "AirVolley" && t >= 0 && t <= 1;
        if (!g.visible) return;
        g.position.set(0, 1.9 - 0.9 * t, 0.8 + 3 * t);
        g.rotation.z = t * 12;
        g.scale.setScalar(1 - ease((t - 0.72) / 0.28));
      });
    },
  };
}

export async function prepare(motion) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) throw Error("WebGL unavailable");
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  const loader = new T.GLTFLoader();
  const [mossback, wind, gorger, stone, earth] = await Promise.all(
    ["mossback", "wind", "gorger", "stone", "earth"].map((n) =>
      loader.loadAsync(n + ".glb"),
    ),
  );
  const texture = halo();
  const subjects = [
    character(mossback, 2.45),
    character(wind, 2.25),
    character(gorger, 2.65),
    waystone(stone, earth, texture),
  ];
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.1, 70);
  const effects = projectiles(earth, texture);
  world.add(effects.root);
  const key = new T.DirectionalLight(0xffefd8, 2.25),
    rim = new T.DirectionalLight(0xa7ffff, 3.4);
  key.position.set(4, 6, 4);
  rim.position.set(-4, 4, -4);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(5, 3),
    new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      color: 0x000000,
      opacity: 0.93,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  world.add(new T.HemisphereLight(0xddeaff, 0xd1bfb2, 1.8), key, rim, shadow);
  canvas.className = "model";
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "button");
  let active = -1,
    selected = 0,
    subject,
    angle = 0,
    drag,
    last = 0,
    frame;
  function resize() {
    if (!canvas.isConnected) return;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(
      0,
      active === 3 ? 2.6 : 3.15,
      8.2 * Math.max(1, 0.85 / camera.aspect),
    );
    camera.lookAt(0, active === 3 ? 1.31 : 1.86, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  function draw(ms) {
    const dt = Math.min(0.08, (ms - last) / 1000);
    last = ms;
    subject.animate(motion.matches ? 0 : dt, motion.matches);
    subject.root.rotation.y =
      angle + (motion.matches || drag ? 0 : 0.09 * Math.sin(ms * 0.00064));
    effects.root.visible = active === 3;
    if (active === 3) {
      effects.update(subject.current, subject.root.rotation.y);
      const buttons = $("#moves").children;
      subject.attacks.forEach((a, i) =>
        buttons[i].classList.toggle("playing", subject.current === a),
      );
    }
    renderer.render(world, camera);
    if (!motion.matches) frame = requestAnimationFrame(draw);
  }
  function show(index, force = false) {
    if (!force && index === active) return;
    active = index;
    cancelAnimationFrame(frame);
    if (subject) world.remove(subject.root);
    if (index !== 3 && index !== 4) return;
    const id = index === 3 ? selected : 3;
    subject = subjects[id];
    if (index === 4) subject.act();
    else {
      subject.reset();
      const labels = {
        SwipeL: "Swipe",
        BogSlam: "Bog slam",
        TongueLash: "Tongue lash",
        AirVolley: "Air volley",
        RockShot: "Rock shot",
      };
      $("#moves").replaceChildren(
        ...subject.attacks.map((move) => {
          const btn = document.createElement("button");
          const name = move.getClip().name;
          btn.textContent = labels[name] || name;
          btn.onclick = () => subject.act(move);
          return btn;
        }),
      );
    }
    canvas.setAttribute(
      "aria-label",
      ["Mossback", "Wind Slime", "Gear Gorger", "Waystone"][id] +
        ". Drag to turn or press to animate.",
    );
    $(index === 3 ? "#bestiary" : "#wake-stone").prepend(canvas);
    angle = id === 3 ? 0.1 : -0.38;
    world.add(subject.root);
    resize();
    last = performance.now();
    draw(last);
  }
  function act() {
    if (!motion.matches) subject?.act();
  }
  $("#replay").onclick = act;
  function updateMotion() {
    $("#moves").hidden = $("#replay").hidden = motion.matches;
    show(active, true);
  }
  motion.addEventListener("change", updateMotion);
  updateMotion();
  document.querySelectorAll(".switch button").forEach(
    (btn, i, buttons) =>
      (btn.onclick = () => {
        selected = i;
        buttons.forEach((b) =>
          b.setAttribute("aria-pressed", String(btn === b)),
        );
        $("#bestiary h2").textContent = btn.textContent;

        show(3, true);
      }),
  );
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, angle };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    angle = drag.angle + (e.clientX - drag.x) * 0.013;
    if (motion.matches) draw(performance.now());
  };
  canvas.onpointerup = (e) => {
    if (drag && Math.abs(e.clientX - drag.x) < 5) act();
    drag = null;
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      act();
    }
  };
  return { show };
}
