"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RESIDENCE_TIERS, type ResidenceTierId, formatKshCompact } from "@/lib/properties";

interface ResidenceExplorer3DProps {
  selectedTier: ResidenceTierId;
  onSelectTier: (tier: ResidenceTierId) => void;
}

function createLimestoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#DDD5C6";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const v = Math.random() > 0.5 ? "rgba(255,250,242,0.18)" : "rgba(95,86,74,0.11)";
      ctx.fillStyle = v;
      ctx.fillRect(x, y, Math.random() * 4 + 1, 1.5);
    }
    ctx.strokeStyle = "rgba(85,78,68,0.16)";
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createGlassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#232528");
    grad.addColorStop(0.5, "#1A1B1D");
    grad.addColorStop(1, "#2A241E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(168,124,79,0.35)";
    ctx.lineWidth = 2;
    for (let x = 0; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export default function ResidenceExplorer3D({
  selectedTier,
  onSelectTier,
}: ResidenceExplorer3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const selectedTierRef = useRef<ResidenceTierId>(selectedTier);
  const onSelectTierRef = useRef(onSelectTier);
  const [hoveredTier, setHoveredTier] = useState<ResidenceTierId | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    selectedTierRef.current = selectedTier;
  }, [selectedTier]);

  useEffect(() => {
    onSelectTierRef.current = onSelectTier;
  }, [onSelectTier]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x121211, 0.022);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(14.6, 9.8, 14.6);

    const ambientLight = new THREE.AmbientLight(0xf6efe4, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffe6c7, 2.2);
    keyLight.position.set(12, 18, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc89763, 1.35);
    rimLight.position.set(-12, 9, -8);
    scene.add(rimLight);

    const warmCoreLight = new THREE.PointLight(0xffb86b, 2.6, 18);
    warmCoreLight.position.set(0, 6.2, 0);
    scene.add(warmCoreLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const limestoneTex = createLimestoneTexture();
    const glassTex = createGlassTexture();

    // Monolithic architectural site plinth
    const plinthGeo = new THREE.CylinderGeometry(6.8, 7.2, 0.45, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1b1a18,
      roughness: 0.82,
      metalness: 0.15,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.22;
    plinth.receiveShadow = true;
    rootGroup.add(plinth);

    // Subtle bronze architectural compass ring on plinth
    const ringGeo = new THREE.RingGeometry(6.45, 6.53, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa87c4f,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    rootGroup.add(ring);

    const innerRingGeo = new THREE.RingGeometry(4.2, 4.24, 64);
    const innerRing = new THREE.Mesh(innerRingGeo, ringMat.clone());
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.02;
    rootGroup.add(innerRing);

    // Stylized acacia trees around garden villas
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x2c3b2c,
      roughness: 0.9,
      metalness: 0.05,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.9 });
    const treeCoords: [number, number][] = [
      [-4.6, 2.8],
      [-5.1, -1.6],
      [4.9, 2.2],
      [4.5, -2.9],
      [-1.8, 4.8],
      [2.2, -4.7],
    ];
    treeCoords.forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.9, 8), trunkMat);
      trunk.position.set(tx, 0.45, tz);
      rootGroup.add(trunk);
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.45, 0.24, 12), foliageMat);
      canopy.position.set(tx, 0.98, tz);
      rootGroup.add(canopy);
    });

    // Helper to collect interactive tier meshes + emissive bronze bands
    const interactiveMeshes: THREE.Object3D[] = [];
    const tierVisuals: Record<
      ResidenceTierId,
      {
        slabMats: THREE.MeshStandardMaterial[];
        glowMats: THREE.MeshStandardMaterial[];
      }
    > = {
      "Garden Townhouses": { slabMats: [], glowMats: [] },
      "Mid-Rise 2BR Suites": { slabMats: [], glowMats: [] },
      "Sky 3BR Residences": { slabMats: [], glowMats: [] },
      "Duplex Penthouse": { slabMats: [], glowMats: [] },
    };

    const registerTierMesh = (
      mesh: THREE.Mesh,
      tier: ResidenceTierId,
      isGlow = false
    ) => {
      mesh.userData.tier = tier;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      interactiveMeshes.push(mesh);
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (isGlow) {
        tierVisuals[tier].glowMats.push(mat);
      } else {
        tierVisuals[tier].slabMats.push(mat);
      }
    };

    // TIER 01: Garden Townhouses (flanking villas + dark stone lap pools)
    const villaOffsets: [number, number, number][] = [
      [-3.3, 0, 1.5],
      [3.3, 0, -1.5],
      [-2.9, 0, -2.5],
      [2.9, 0, 2.5],
    ];
    villaOffsets.forEach(([vx, , vz]) => {
      const baseMat = new THREE.MeshStandardMaterial({
        map: limestoneTex,
        color: 0xd9cfc0,
        roughness: 0.72,
        metalness: 0.08,
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 1.35), baseMat);
      body.position.set(vx, 0.48, vz);
      registerTierMesh(body, "Garden Townhouses");
      rootGroup.add(body);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.14, 1.62),
        new THREE.MeshStandardMaterial({
          color: 0xa87c4f,
          roughness: 0.4,
          metalness: 0.55,
        })
      );
      roof.position.set(vx, 1.0, vz);
      registerTierMesh(roof, "Garden Townhouses", true);
      rootGroup.add(roof);

      const pool = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.06, 0.48),
        new THREE.MeshStandardMaterial({
          color: 0x1c3a3e,
          roughness: 0.15,
          metalness: 0.7,
        })
      );
      pool.position.set(vx, 0.04, vz + (vz > 0 ? 0.98 : -0.98));
      rootGroup.add(pool);
    });

    // Central podium lobby
    const podium = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.35, 3.3),
      new THREE.MeshStandardMaterial({
        map: limestoneTex,
        color: 0xc9beac,
        roughness: 0.78,
      })
    );
    podium.position.set(0, 0.68, 0);
    podium.castShadow = true;
    podium.receiveShadow = true;
    rootGroup.add(podium);

    // Helper to build stacked architectural tower floors
    const buildTowerBand = (
      tier: ResidenceTierId,
      startY: number,
      floors: number,
      floorHeight: number,
      widthX: number,
      depthZ: number
    ) => {
      for (let i = 0; i < floors; i++) {
        const y = startY + i * floorHeight;

        const glassMat = new THREE.MeshStandardMaterial({
          map: glassTex,
          color: 0x262523,
          roughness: 0.22,
          metalness: 0.72,
          emissive: new THREE.Color(0x5a3e22),
          emissiveIntensity: 0.22,
        });
        const glassBlock = new THREE.Mesh(
          new THREE.BoxGeometry(widthX - 0.18, floorHeight - 0.14, depthZ - 0.18),
          glassMat
        );
        glassBlock.position.set(0, y + floorHeight * 0.5, 0);
        registerTierMesh(glassBlock, tier, true);
        rootGroup.add(glassBlock);

        // Cantilevered monolithic limestone floor slab
        const slabMat = new THREE.MeshStandardMaterial({
          map: limestoneTex,
          color: 0xe2d9ca,
          roughness: 0.65,
          metalness: 0.1,
        });
        const cantilever = i % 2 === 0 ? 0.26 : 0.1;
        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(widthX + cantilever, 0.14, depthZ + cantilever),
          slabMat
        );
        slab.position.set(0, y + floorHeight, 0);
        registerTierMesh(slab, tier);
        rootGroup.add(slab);
      }
    };

    // TIER 02: Mid-Rise 2BR Suites (Levels 03-08)
    buildTowerBand("Mid-Rise 2BR Suites", 1.38, 6, 0.62, 3.35, 2.85);

    // TIER 03: Sky 3BR Residences (Levels 09-14)
    buildTowerBand("Sky 3BR Residences", 5.1, 6, 0.64, 2.95, 2.55);

    // TIER 04: Duplex Penthouse Crown (Levels 15-16)
    buildTowerBand("Duplex Penthouse", 8.94, 2, 0.88, 2.55, 2.2);

    // Crown rooftop infinity pool + timber pergola
    const crownPool = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.12, 0.72),
      new THREE.MeshStandardMaterial({
        color: 0x265257,
        roughness: 0.12,
        metalness: 0.65,
        emissive: new THREE.Color(0x16383c),
        emissiveIntensity: 0.45,
      })
    );
    crownPool.position.set(0.35, 10.76, 0.42);
    registerTierMesh(crownPool, "Duplex Penthouse", true);
    rootGroup.add(crownPool);

    const pergola = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.09, 1.9),
      new THREE.MeshStandardMaterial({
        color: 0xa87c4f,
        roughness: 0.42,
        metalness: 0.58,
      })
    );
    pergola.position.set(-0.08, 11.25, -0.1);
    registerTierMesh(pergola, "Duplex Penthouse", true);
    rootGroup.add(pergola);

    // Orbit drag + raycaster interaction
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let userYawOffset = 0;
    let userPitchOffset = 0;
    let autoYaw = 0;
    const pointer = new THREE.Vector2(-99, -99);
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };

    const dom = renderer.domElement;
    dom.style.cursor = "grab";

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      dom.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        userYawOffset += dx * 0.008;
        userPitchOffset = Math.max(-0.35, Math.min(0.45, userPitchOffset + dy * 0.004));
        prevX = e.clientX;
        prevY = e.clientY;
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.tier) {
        const tier = hits[0].object.userData.tier as ResidenceTierId;
        setHoveredTier(tier);
        dom.style.cursor = "pointer";
      } else {
        setHoveredTier(null);
        dom.style.cursor = "grab";
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      isDragging = false;
      dom.style.cursor = "grab";
      if (dist < 6) {
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        if (hits.length > 0 && hits[0].object.userData.tier) {
          onSelectTierRef.current(hits[0].object.userData.tier as ResidenceTierId);
        }
      }
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const currentCamTarget = new THREE.Vector3(0, 5.5, 0);
    const desiredCamPos = new THREE.Vector3(14.6, 9.8, 14.6);
    const desiredTarget = new THREE.Vector3(0, 5.5, 0);
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!isDragging) {
        autoYaw += dt * 0.14;
      }

      rootGroup.rotation.y = autoYaw + userYawOffset;

      const activeTierObj =
        RESIDENCE_TIERS.find((t) => t.id === selectedTierRef.current) ||
        RESIDENCE_TIERS[2];

      desiredCamPos.set(
        activeTierObj.cameraPos[0],
        activeTierObj.cameraPos[1] + userPitchOffset * 5,
        activeTierObj.cameraPos[2]
      );
      desiredTarget.set(
        activeTierObj.cameraTarget[0],
        activeTierObj.cameraTarget[1],
        activeTierObj.cameraTarget[2]
      );

      camera.position.lerp(desiredCamPos, 0.05);
      currentCamTarget.lerp(desiredTarget, 0.06);
      camera.lookAt(currentCamTarget);

      // Update tier bronze glow & highlight
      const pulse = 0.72 + Math.sin(elapsed * 2.4) * 0.18;
      (Object.keys(tierVisuals) as ResidenceTierId[]).forEach((tierKey) => {
        const isActive = tierKey === selectedTierRef.current;
        tierVisuals[tierKey].glowMats.forEach((mat) => {
          mat.emissive.setHex(isActive ? 0xc89763 : 0x3b2a19);
          mat.emissiveIntensity = isActive ? pulse * 1.15 : 0.18;
        });
        tierVisuals[tierKey].slabMats.forEach((mat) => {
          mat.color.setHex(isActive ? 0xf5ead7 : 0xcbc2b3);
        });
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      limestoneTex.dispose();
      glassTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="relative flex h-[380px] w-full flex-col items-center justify-center border border-[#A87C4F]/30 bg-[#171614] p-8 text-center lg:h-[490px]">
        <p className="font-mono-tabular text-[11px] tracking-[0.26em] text-[#A87C4F] uppercase">
          Architectural Elevation Model
        </p>
        <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
          {[...RESIDENCE_TIERS].reverse().map((tier) => {
            const active = tier.id === selectedTier;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onSelectTier(tier.id)}
                className={`flex items-center justify-between border px-4 py-3 text-left transition ${
                  active
                    ? "border-[#C89763] bg-[#A87C4F]/20 text-[#F4F0E8]"
                    : "border-white/15 bg-white/[0.02] text-[#A59E92] hover:border-[#A87C4F]/60"
                }`}
              >
                <span className="text-xs font-medium">{tier.id}</span>
                <span className="font-mono-tabular text-[11px] text-[#C89763]">
                  {formatKshCompact(tier.priceKsh)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[380px] w-full overflow-hidden border border-white/10 bg-gradient-to-b from-[#1A1917] via-[#121211] to-[#0D0D0C] lg:h-[500px]">
      <div ref={mountRef} className="h-full w-full" />

      {/* Subtle architectural HUD overlays */}
      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 border border-white/15 bg-[#121211]/80 px-3 py-1.5 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C89763] animate-bronze-pulse" />
        <span className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#F4F0E8] uppercase">
          Interactive 3D Maquette · Drag to Orbit · Click Tier
        </span>
      </div>

      {hoveredTier && (
        <div className="pointer-events-none absolute top-4 right-4 border border-[#A87C4F]/60 bg-[#121211]/90 px-3 py-1.5 backdrop-blur-sm">
          <span className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#C89763] uppercase">
            Inspect: {hoveredTier}
          </span>
        </div>
      )}

      {/* Quick tier band selector inside canvas bottom */}
      <div className="absolute right-3 bottom-3 left-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {RESIDENCE_TIERS.map((tier) => {
          const active = tier.id === selectedTier;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => onSelectTier(tier.id)}
              className={`cursor-pointer border px-2.5 py-2 text-left transition backdrop-blur-md ${
                active
                  ? "border-[#C89763] bg-[#A87C4F]/25 text-[#F4F0E8]"
                  : "border-white/15 bg-[#121211]/75 text-[#B5AEA2] hover:border-[#A87C4F]/60 hover:text-[#F4F0E8]"
              }`}
            >
              <div className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#C89763]">
                {tier.code}
              </div>
              <div className="mt-0.5 truncate text-[11px] font-medium">
                {tier.id}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
