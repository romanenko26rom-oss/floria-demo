"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const MODEL_URL = "/3D-Model/man%20with%20pipe%203d%20model-2.glb";

// Calibrated from model-2 GLB geometry (y in [0, 1], face front yaw ~ +9.1 deg)
const BASE_YAW_OFFSET = -0.16;

interface ShaderUniforms {
  uHeadYaw: { value: number };
  uHeadPitch: { value: number };
  uHeadRoll: { value: number };
  uEyeX: { value: number };
  uEyeY: { value: number };
  uBlink: { value: number };
}

export function HeroCharacter3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let rafId: number | null = null;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Scene & transparent renderer
    const scene = new THREE.Scene();

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20);
    const updateCameraForViewport = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      // 10% larger than the previous 68% height framing (~75% viewport height) while keeping shoulders framed on mobile
      const distForHeight = (1.47 / 1.1) / (2 * tanHalfFov);
      const distForWidth = (1.18 / 1.1) / (2 * tanHalfFov * Math.max(aspect, 0.35));
      const dist = Math.max(distForHeight, distForWidth);
      const frustumH = 2 * dist * tanHalfFov;
      // Anchor model bottom (y = 0) flush at the bottom center and push 10% further toward the bottom edge
      const bottomShift = Math.min(frustumH * 0.1, 0.14);
      const lookY = frustumH * 0.5 + bottomShift;
      camera.position.set(0, lookY, dist);
      camera.lookAt(0, lookY, 0);
      camera.updateProjectionMatrix();
    };
    updateCameraForViewport(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    // Cinematic lighting matching the moonlit base + sunlit cursor spotlight
    const hemiLight = new THREE.HemisphereLight(0x9ec5ff, 0x3b2c20, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 1.85);
    keyLight.position.set(-1.6, 2.4, 2.6);
    scene.add(keyLight);

    // Cool moonlight rim echoing the full moon in top-right of BG_IMAGE_2
    const rimLight = new THREE.DirectionalLight(0x8ec5ff, 1.25);
    rimLight.position.set(2.2, 2.0, -1.6);
    scene.add(rimLight);

    // Subtle warm spotlight light following cursor in 3D space
    const cursorLight = new THREE.PointLight(0xffe6ba, 0.0, 4.2, 1.6);
    cursorLight.position.set(0, 0.65, 1.1);
    scene.add(cursorLight);

    // Root pivot anchored at bottom center (y = 0)
    const characterRoot = new THREE.Group();
    characterRoot.position.set(0, 0, 0);
    scene.add(characterRoot);

    const uniforms: ShaderUniforms = {
      uHeadYaw: { value: 0 },
      uHeadPitch: { value: 0 },
      uHeadRoll: { value: 0 },
      uEyeX: { value: 0 },
      uEyeY: { value: 0 },
      uBlink: { value: 0 },
    };

    const enhanceMaterial = (mat: THREE.MeshStandardMaterial) => {
      mat.roughness = Math.max(mat.roughness, 0.84);
      mat.metalness = 0.0;
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uHeadYaw = uniforms.uHeadYaw;
        shader.uniforms.uHeadPitch = uniforms.uHeadPitch;
        shader.uniforms.uHeadRoll = uniforms.uHeadRoll;
        shader.uniforms.uEyeX = uniforms.uEyeX;
        shader.uniforms.uEyeY = uniforms.uEyeY;
        shader.uniforms.uBlink = uniforms.uBlink;

        // Vertex shader: smooth procedural head & neck rotation around neck pivot
        shader.vertexShader = shader.vertexShader
          .replace(
            "#include <common>",
            `#include <common>
            uniform float uHeadYaw;
            uniform float uHeadPitch;
            uniform float uHeadRoll;
            varying vec3 vModelPos;
            varying vec3 vModelNormal;

            mat3 floriaHeadRotMatrix(float yaw, float pitch, float roll) {
              float cy = cos(yaw), sy = sin(yaw);
              float cx = cos(pitch), sx = sin(pitch);
              float cz = cos(roll), sz = sin(roll);

              // Right-handed GLSL column-major rotation matrices matching Three.js
              mat3 rotY = mat3(
                cy, 0.0, -sy,
                0.0, 1.0, 0.0,
                sy, 0.0, cy
              );
              mat3 rotX = mat3(
                1.0, 0.0, 0.0,
                0.0, cx, sx,
                0.0, -sx, cx
              );
              mat3 rotZ = mat3(
                cz, sz, 0.0,
                -sz, cz, 0.0,
                0.0, 0.0, 1.0
              );
              return rotY * rotX * rotZ;
            }`
          )
          .replace(
            "#include <beginnormal_vertex>",
            `#include <beginnormal_vertex>
            vModelPos = position;
            vModelNormal = normal;
            float floriaHeadW = smoothstep(0.42, 0.485, position.y);
            mat3 floriaHeadMat = floriaHeadRotMatrix(
              uHeadYaw * floriaHeadW,
              uHeadPitch * floriaHeadW,
              uHeadRoll * floriaHeadW
            );
            objectNormal = normalize(floriaHeadMat * objectNormal);`
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            vec3 floriaNeckPivot = vec3(0.0, 0.46, -0.02);
            transformed = floriaNeckPivot + floriaHeadMat * (transformed - floriaNeckPivot);`
          );

        // Fragment shader: crisp cursor-tracking eyes & pupils + natural blinking calibrated to model-2
        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
            uniform float uEyeX;
            uniform float uEyeY;
            uniform float uBlink;
            varying vec3 vModelPos;
            varying vec3 vModelNormal;

            vec3 renderStylizedEye(vec2 uvEye, float eyeX, float eyeY, float blink) {
              // Warm-neutral stylized sclera matching the original knitted bust
              vec3 sclera = vec3(0.58, 0.57, 0.58);
              // Subtle upper-eyelid shading for depth
              sclera *= mix(1.0, 0.84, smoothstep(0.76, 1.0, uvEye.y));

              // Dark charcoal blocky pupil gliding smoothly inside the eye bounds
              vec2 pupilCenter = vec2(
                0.5 + clamp(eyeX, -1.0, 1.0) * 0.24,
                0.5 + clamp(eyeY, -1.0, 1.0) * 0.14
              );
              vec2 halfSize = vec2(0.24, 0.43);
              vec2 d = abs(uvEye - pupilCenter) - halfSize;
              float edge = max(d.x, d.y);
              float pupilMask = 1.0 - smoothstep(-0.025, 0.025, edge);

              vec3 pupilCol = vec3(0.018, 0.016, 0.018);

              // Subtle catchlight dot inside the upper corner of the pupil
              vec2 glintPos = pupilCenter + vec2(0.09, 0.19);
              float glint = 1.0 - smoothstep(0.035, 0.07, length((uvEye - glintPos) * vec2(1.0, 0.65)));
              pupilCol = mix(pupilCol, vec3(0.75, 0.78, 0.82), glint * 0.55);

              vec3 col = mix(sclera, pupilCol, pupilMask);

              // Natural eyelid blink closing smoothly from top and bottom
              vec3 lidCol = vec3(0.68, 0.41, 0.27);
              float lidClosed = step(1.0 - blink * 0.55, uvEye.y) + step(uvEye.y, blink * 0.45);
              col = mix(col, lidCol, clamp(lidClosed, 0.0, 1.0));
              return col;
            }`
          )
          .replace(
            "#include <map_fragment>",
            `#include <map_fragment>
            // Forward-facing eye rectangles measured directly from model-2 GLB
            if (vModelNormal.z > 0.55 && vModelPos.y > 0.677 && vModelPos.y < 0.7185) {
              // Viewer-left eye (character's right eye)
              if (vModelPos.x > -0.002 && vModelPos.x < 0.0665 && vModelPos.z > 0.155) {
                vec2 uvL = vec2(
                  (vModelPos.x - (-0.002)) / (0.0665 - (-0.002)),
                  (vModelPos.y - 0.677) / (0.7185 - 0.677)
                );
                diffuseColor.rgb = renderStylizedEye(uvL, uEyeX, uEyeY, uBlink);
              }
              // Viewer-right eye (character's left eye)
              else if (vModelPos.x > 0.1335 && vModelPos.x < 0.196 && vModelPos.z > 0.085) {
                vec2 uvR = vec2(
                  (vModelPos.x - 0.1335) / (0.196 - 0.1335),
                  (vModelPos.y - 0.677) / (0.7185 - 0.677)
                );
                diffuseColor.rgb = renderStylizedEye(uvR, uEyeX, uEyeY, uBlink);
              }
            }`
          );
      };
      mat.needsUpdate = true;
    };

    let loadedScene: THREE.Object3D | null = null;
    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;

        const model = gltf.scene;
        model.rotation.y = BASE_YAW_OFFSET;
        model.position.x = -0.02;

        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            const mats = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            for (const m of mats) {
              if (m instanceof THREE.MeshStandardMaterial) {
                enhanceMaterial(m);
              }
            }
          }
        });

        loadedScene = model;
        characterRoot.add(model);
      },
      undefined,
      (err) => {
        console.error("Failed to load 3D character model:", err);
      }
    );

    // Cursor tracking state (normalized relative to character's exact projected 3D eyes)
    const pointerTarget = { nx: 0, ny: 0, active: false };
    const headState = { yaw: 0, pitch: 0, roll: 0 };
    const bodyState = { yaw: 0, pitch: 0 };
    const eyeState = { x: 0, y: 0 };
    const lightState = { x: 0, y: 0.65, intensity: 0 };

    // Natural blink timer
    let nextBlinkAt = performance.now() + 2600 + Math.random() * 2400;
    let blinkStart = -1;
    const BLINK_DURATION_MS = 160;

    const eyeWorldPos = new THREE.Vector3(0, 0.698, 0.14);

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = mount.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const projected = eyeWorldPos.clone().project(camera);
      const eyeScreenX = rect.left + (projected.x * 0.5 + 0.5) * rect.width;
      const eyeScreenY = rect.top + (-projected.y * 0.5 + 0.5) * rect.height;

      const nx = THREE.MathUtils.clamp(
        (e.clientX - eyeScreenX) / (rect.width * 0.45),
        -1,
        1
      );
      const ny = THREE.MathUtils.clamp(
        (eyeScreenY - e.clientY) / (rect.height * 0.45),
        -1,
        1
      );

      pointerTarget.nx = nx;
      pointerTarget.ny = ny;
      pointerTarget.active = true;
    };

    const handlePointerLeave = () => {
      pointerTarget.nx = 0;
      pointerTarget.ny = 0;
      pointerTarget.active = false;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      updateCameraForViewport(w, h);
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mount);

    let lastNow = performance.now();
    const startTime = lastNow;

    const animate = (now: number) => {
      if (disposed) return;

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const elapsed = (now - startTime) / 1000;

      // Eyes react quickly (saccade), head follows smoothly right behind, shoulders subtly trail
      const eyeAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-16 * dt);
      const headAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
      const bodyAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-3.8 * dt);

      const idleYaw =
        !pointerTarget.active && !prefersReducedMotion
          ? Math.sin(elapsed * 0.7) * 0.03
          : 0;
      const idlePitch =
        !pointerTarget.active && !prefersReducedMotion
          ? Math.sin(elapsed * 0.9 + 1.2) * 0.015
          : 0;

      const targetHeadYaw = pointerTarget.nx * 0.48 + idleYaw;
      const targetHeadPitch = -pointerTarget.ny * 0.28 + idlePitch;
      const targetHeadRoll = -pointerTarget.nx * 0.065;

      headState.yaw += (targetHeadYaw - headState.yaw) * headAlpha;
      headState.pitch += (targetHeadPitch - headState.pitch) * headAlpha;
      headState.roll += (targetHeadRoll - headState.roll) * headAlpha;

      bodyState.yaw += (pointerTarget.nx * 0.14 - bodyState.yaw) * bodyAlpha;
      bodyState.pitch += (-pointerTarget.ny * 0.06 - bodyState.pitch) * bodyAlpha;

      eyeState.x += (pointerTarget.nx - eyeState.x) * eyeAlpha;
      eyeState.y += (pointerTarget.ny - eyeState.y) * eyeAlpha;

      // Natural periodic blink
      let blinkVal = 0;
      if (!prefersReducedMotion) {
        if (blinkStart < 0 && now >= nextBlinkAt) {
          blinkStart = now;
        }
        if (blinkStart >= 0) {
          const p = (now - blinkStart) / BLINK_DURATION_MS;
          if (p >= 1) {
            blinkStart = -1;
            nextBlinkAt = now + 3200 + Math.random() * 3400;
            blinkVal = 0;
          } else {
            blinkVal = Math.sin(p * Math.PI);
          }
        }
      }

      uniforms.uHeadYaw.value = headState.yaw;
      uniforms.uHeadPitch.value = headState.pitch;
      uniforms.uHeadRoll.value = headState.roll;
      uniforms.uEyeX.value = eyeState.x;
      uniforms.uEyeY.value = eyeState.y;
      uniforms.uBlink.value = blinkVal;

      // Subtle breathing motion & secondary torso follow anchored at bottom center
      characterRoot.rotation.y = bodyState.yaw;
      characterRoot.rotation.x = bodyState.pitch;
      characterRoot.position.y = prefersReducedMotion
        ? 0
        : Math.sin(elapsed * 1.55) * 0.005;

      // Warm cursor spotlight light illuminates the side of his face facing the spotlight
      const targetLightX = pointerTarget.nx * 1.3;
      const targetLightY = 0.65 + pointerTarget.ny * 0.65;
      const targetLightIntensity = pointerTarget.active ? 2.1 : 0.0;
      lightState.x += (targetLightX - lightState.x) * headAlpha;
      lightState.y += (targetLightY - lightState.y) * headAlpha;
      lightState.intensity +=
        (targetLightIntensity - lightState.intensity) * bodyAlpha;

      cursorLight.position.set(lightState.x, lightState.y, 1.15);
      cursorLight.intensity = lightState.intensity;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);

      if (loadedScene) {
        loadedScene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            for (const m of mats) {
              if (m instanceof THREE.MeshStandardMaterial) {
                m.map?.dispose();
                m.normalMap?.dispose();
                m.roughnessMap?.dispose();
                m.metalnessMap?.dispose();
              }
              m?.dispose();
            }
          }
        });
      }

      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1000] flex items-end justify-center"
    />
  );
}
