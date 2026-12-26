// Reuse the same engine and animated asset as the standalone Haruka page.
type Runtime = typeof import("three") &
  typeof import("three/examples/jsm/loaders/GLTFLoader.js");

export async function mountWindSlime(
  host: HTMLButtonElement,
  cancelled: () => boolean,
) {
  const library = "/haruka/three.js";
  const T: Runtime = await import(/* webpackIgnore: true */ library);
  if (cancelled()) return;
  const { scene: model, animations } = await new T.GLTFLoader().loadAsync(
    "/haruka/wind.glb",
  );
  if (cancelled()) return;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 60);
  const mixer = new T.AnimationMixer(model);
  const idle = mixer.clipAction(animations.find((a) => a.name === "Idle")!);
  const pounce = mixer.clipAction(animations.find((a) => a.name === "Pounce")!);
  idle.play();
  mixer.update(0);
  const box = new T.Box3().setFromObject(model, true);
  const scale = 3.25 / box.getSize(new T.Vector3()).x;
  const group = new T.Group();
  group.add(model);
  group.scale.setScalar(scale);
  model.position.sub(box.getCenter(new T.Vector3()));
  const key = new T.DirectionalLight(0xfff4d8, 2.15);
  const rim = new T.DirectionalLight(0xb6ffff, 3.5);
  key.position.set(-3, 5, 3);
  rim.position.set(4, 4, -3);
  scene.add(group, key, rim, new T.HemisphereLight(0xdbefff, 0xc6dbd7, 1.65));

  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = 7 / Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  let target = -0.34,
    frame = 0,
    last = performance.now();
  const turn = (e: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    target = ((e.clientX - rect.left) / rect.width) * 1.2 - 0.6;
  };
  const reset = () => {
    target = -0.34;
  };
  function attack() {
    idle.stop();
    pounce.reset().setLoop(T.LoopOnce, 1).play();
  }
  mixer.addEventListener("finished", () => idle.reset().play());
  host.addEventListener("pointermove", turn);
  host.addEventListener("pointerleave", reset);
  host.addEventListener("click", attack);
  group.rotation.y = target;
  function draw(t: number) {
    const dt = Math.min((t - last) * 0.001, 0.06);
    last = t;
    mixer.update(dt);
    group.position.y = -0.12 + Math.sin(t * 0.0021) * 0.11;
    group.rotation.y += (target - group.rotation.y) * (1 - Math.exp(-dt * 7));
    group.rotation.z = Math.sin(t * 0.0018) * 0.045;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  draw(last);
  host.append(renderer.domElement);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    host.removeEventListener("click", attack);
    host.removeEventListener("pointermove", turn);
    host.removeEventListener("pointerleave", reset);
    renderer.domElement.remove();
    model.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        for (const material of [obj.material].flat()) {
          for (const value of Object.values(material)) {
            const texture = value as {
              isTexture?: boolean;
              dispose: () => void;
            };
            if (texture?.isTexture) texture.dispose();
          }
          material.dispose();
        }
      }
    });
    renderer.dispose();
  };
}
