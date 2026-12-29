import * as THREE from "three";

const names = { free: "自由", robot: "机器人", smpl: "真人" };

// Keep the original full-screen renderer and OrbitControls. Only the two
// previews need offscreen targets, each with its own Spark sort order.
export function createViews(renderer, scene, freeCamera, onSelect) {
  const container = document.getElementById("camera-previews");
  const cameras = { free: freeCamera, robot: freeCamera.clone(), smpl: freeCamera.clone() };
  const available = { free: true, robot: false, smpl: false };
  const overlay = new THREE.Scene();
  const screen = new THREE.OrthographicCamera(0, 1, 1, 0, 0, 2);
  const rectangle = new THREE.PlaneGeometry();
  let primary = "free";

  function createPreview() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "camera-preview";
    const label = document.createElement("span");
    button.append(label);
    button.addEventListener("click", () => {
      const id = button.dataset.camera;
      onSelect(id === "free" ? null : id);
    });
    const tile = new THREE.Mesh(rectangle, new THREE.ShaderMaterial({
      uniforms: {
        image: { value: null },
        size: { value: new THREE.Vector2() },
        radius: { value: 0 },
      },
      vertexShader: `
        varying vec2 coord;
        void main() {
          coord = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        varying vec2 coord;
        uniform sampler2D image;
        uniform vec2 size;
        uniform float radius;
        void main() {
          vec2 edge = (abs(coord - .5) - .5) * size + radius;
          float dist = length(max(edge, 0.)) - radius;
          gl_FragColor = vec4(texture2D(image, coord).rgb, 1. - smoothstep(-.75, .25, dist));
          #include <colorspace_fragment>
        }`,
      transparent: true, depthTest: false, depthWrite: false,
    }));
    overlay.add(tile);
    return { button, label, tile, target: null, spark: null };
  }

  const previews = [createPreview(), createPreview()];
  function labels() {
    const ids = Object.keys(cameras).filter(id => id !== primary);
    previews.forEach(({ button, label, tile }, i) => {
      const id = ids[i];
      button.dataset.camera = id;
      button.disabled = !available[id];
      label.textContent = names[id] + (button.disabled ? " · 等待数据" : "");
      tile.visible = available[id];
    });
  }

  function resize() {
    const canvas = renderer.domElement.getBoundingClientRect();
    screen.right = canvas.width;
    screen.top = canvas.height;
    screen.updateProjectionMatrix();
    cameras[primary].aspect = canvas.width / canvas.height;
    cameras[primary].updateProjectionMatrix();
    for (const preview of previews) {
      const { button, tile } = preview;
      const camera = cameras[button.dataset.camera];
      const { left, top, width, height } = button.getBoundingClientRect();
      if (!width || !height) continue;
      const scale = Math.min(renderer.getPixelRatio(), 640 / Math.max(width, height));
      preview.width = Math.round(width * scale);
      preview.height = Math.round(height * scale);
      preview.target?.setSize(preview.width, preview.height);
      tile.material.uniforms.size.value.set(width, height);
      tile.material.uniforms.radius.value = parseFloat(getComputedStyle(button).borderRadius);
      tile.scale.set(width, height, 1);
      tile.position.set(left - canvas.left + width / 2, canvas.bottom - top - height / 2, -1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
  }

  function pose(id, point, fov) {
    if (available[id] !== !!point) {
      available[id] = !!point;
      labels();
    }
    if (!point) return;
    const camera = cameras[id];
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.copy(point.eyePosition);
    camera.lookAt(point.lookTarget);
  }

  function select(id) {
    if (!available[id]) return false;
    if (primary !== id) {
      primary = id;
      labels();
      resize();
    }
    return true;
  }

  function render(surface) {
    renderer.render(scene, cameras[primary]);
    for (const preview of previews) {
      const { button, tile, width, height } = preview;
      if (!tile.visible) continue;
      const camera = cameras[button.dataset.camera];
      if (surface && !preview.spark) {
        // Upgrade the grid target once, even when a splat scene finishes
        // loading after the user has already switched modes several times.
        const spark = new surface.constructor({ renderer, target: { width, height }, minSortIntervalMs: 33 });
        preview.target?.dispose();
        preview.spark = spark;
        preview.target = spark.target;
      }
      if (surface) {
        preview.spark.renderTarget({ scene, camera });
      } else {
        preview.target ??= new THREE.WebGLRenderTarget(width, height, { colorSpace: THREE.SRGBColorSpace });
        const previous = renderer.getRenderTarget();
        try {
          renderer.setRenderTarget(preview.target);
          renderer.render(scene, camera);
        } finally {
          renderer.setRenderTarget(previous);
        }
      }
      tile.material.uniforms.image.value = preview.target.texture;
    }

    const autoClear = renderer.autoClear;
    try {
      renderer.autoClear = false;
      renderer.render(overlay, screen);
    } finally {
      renderer.autoClear = autoClear;
    }
  }

  function show() {
    container.replaceChildren(...previews.map(p => p.button));
    labels();
    resize();
  }

  function hide() {
    container.replaceChildren();
    // Retain the two sort workers for reuse. Releasing their GPU targets
    // here avoids holding preview framebuffers while single-view is active.
    for (const { target } of previews) target?.dispose();
  }

  return { show, hide, pose, select, render, resize };
}
