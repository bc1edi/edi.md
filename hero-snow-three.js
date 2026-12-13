import * as THREE from "./assets/vendor/three.module.min.js";

/**
 * Three.js Orthographic WebGL Snow Engine for edi.md Hero.
 *
 * Strict physical contract:
 *  - Snow NEVER floats in empty air. Every snow accumulation mesh is bound 1:1
 *    to a real DOM surface (badge, individual letters, CTAs, or floor line) and
 *    inherits that surface's live (cx, cy, angle) transform every frame.
 *  - Falling GPU snowflakes collide with solid surfaces and accumulate into
 *    per-surface 1D heightfields; flakes falling through gaps keep falling to
 *    surfaces below.
 *  - Tilted surfaces relax snow downhill via angle-of-repose physics, spilling
 *    excess snow off the downhill edge as real falling avalanche particles that
 *    settle onto lower letters or the floor.
 *  - Edi's snowboard physically carves troughs into the snow heightfields and
 *    launches GPU powder-spray & rail-grind sparks.
 */

const SNOW_VERTEX_SHADER = `
  varying vec2 vUv;
  varying float vHeight;
  attribute float aHeight;
  void main() {
    vUv = uv;
    vHeight = aHeight;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SNOW_FRAGMENT_SHADER = `
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  varying float vHeight;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    if (vHeight < 0.35 || uOpacity < 0.01) discard;

    // Stylized edi.md / raspy pixel-crisp alpine snow palette
    vec3 iceShadow = vec3(0.79, 0.89, 0.95);   // #c9e3f2
    vec3 midSnow   = vec3(0.95, 0.98, 1.00);   // #f2faff
    vec3 crestSnow = vec3(1.00, 1.00, 1.00);   // #ffffff
    vec3 inkRim    = vec3(0.15, 0.145, 0.12);  // #26251e

    // Stepped shading bands for crisp pixel-art aesthetic
    vec3 col = vUv.y < 0.28 ? iceShadow : (vUv.y < 0.52 ? midSnow : crestSnow);

    // Subtle crisp top ink contour so white snow pops clearly against #f7f7f4 paper
    float rimMask = smoothstep(0.84, 0.95, vUv.y);
    col = mix(col, inkRim, rimMask * 0.24);

    // Gentle crystalline glints along the upper snow crest
    vec2 cell = floor(vec2(vUv.x * 28.0, vUv.y * 6.0));
    float spark = hash(cell + floor(uTime * 2.5));
    if (spark > 0.965 && vUv.y > 0.45 && vUv.y < 0.85) {
      col = vec3(1.0, 0.99, 0.94);
    }

    // Smooth edge alpha tapering where snow thickness approaches zero
    float edgeFade = smoothstep(0.35, 1.6, vHeight);
    gl_FragColor = vec4(col, uOpacity * edgeFade);
  }
`;

const PARTICLE_VERTEX_SHADER = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uDpr;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = max(1.0, aSize * uDpr);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.01) discard;
    // Crisp square pixel particle with subtle border depth for snowflakes
    vec2 uv = gl_PointCoord;
    bool isEdge = uv.x < 0.16 || uv.x > 0.84 || uv.y < 0.16 || uv.y > 0.84;
    vec3 col = vColor;
    // Give pure white flakes a subtle cool-blue pixel edge so they read clearly on #f7f7f4
    if (isEdge && vColor.r > 0.85 && vColor.g > 0.90 && vColor.b > 0.92) {
      col = vec3(0.56, 0.74, 0.86);
    }
    gl_FragColor = vec4(col, vAlpha);
  }
`;

class SnowSurface {
  constructor(spec, material) {
    this.id = spec.id;
    this.kind = spec.kind || "block"; // "badge" | "letter" | "cta" | "floor"
    this.cx = spec.cx;
    this.cy = spec.cy;
    this.width = Math.max(10, spec.width);
    this.angle = spec.angle || 0;
    this.maxH = spec.maxH || 12;
    this.bins = spec.bins || 12;
    this.z = spec.z || 0;
    this.enabled = spec.enabled !== undefined ? Boolean(spec.enabled) : true;
    this.h = new Float32Array(this.bins);
    this.nextH = new Float32Array(this.bins);
    this.rampTarget = null; // Optional wind-packed snow ramp / cushion height bias

    // Dynamic triangle strip geometry: 2 vertices per bin (bottom, top)
    const vertCount = this.bins * 2;
    this.positions = new Float32Array(vertCount * 3);
    this.uvs = new Float32Array(vertCount * 2);
    this.heights = new Float32Array(vertCount);
    const indices = [];

    for (let i = 0; i < this.bins; i += 1) {
      const u = this.bins > 1 ? i / (this.bins - 1) : 0.5;
      const lx = (u - 0.5) * this.width;
      const bIdx = i * 2;
      const tIdx = i * 2 + 1;

      this.positions[bIdx * 3] = lx;
      this.positions[bIdx * 3 + 1] = -1.5;
      this.positions[bIdx * 3 + 2] = 0;

      this.positions[tIdx * 3] = lx;
      this.positions[tIdx * 3 + 1] = 0;
      this.positions[tIdx * 3 + 2] = 0;

      this.uvs[bIdx * 2] = u;
      this.uvs[bIdx * 2 + 1] = 0;
      this.uvs[tIdx * 2] = u;
      this.uvs[tIdx * 2 + 1] = 1;

      if (i < this.bins - 1) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute("uv", new THREE.BufferAttribute(this.uvs, 2));
    this.geometry.setAttribute("aHeight", new THREE.BufferAttribute(this.heights, 1));
    this.geometry.setIndex(indices);

    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = this.enabled;
    this.dirty = true;
  }

  setRampBias(leftH, rightH, peakU = 0.5, peakExtra = 0) {
    if (!this.rampTarget || this.rampTarget.length !== this.bins) {
      this.rampTarget = new Float32Array(this.bins);
    }
    for (let i = 0; i < this.bins; i += 1) {
      const u = this.bins > 1 ? i / (this.bins - 1) : 0.5;
      const base = leftH + (rightH - leftH) * u;
      const d = Math.abs(u - peakU);
      const bump = peakExtra > 0 ? peakExtra * Math.max(0, Math.cos(Math.min(1, d * 2.2) * Math.PI * 0.5)) : 0;
      const hVal = Math.max(0, Math.min(this.maxH, base + bump));
      this.rampTarget[i] = hVal;
      if (hVal > this.h[i]) this.h[i] = hVal;
    }
    this.dirty = true;
  }

  compress(worldX, worldY, radiusPx, depthPx) {
    const dx = worldX - this.cx;
    const dy = worldY - this.cy;
    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);
    const localX = dx * cosA + dy * sinA;
    const localY = -dx * sinA + dy * cosA;
    if (localX < -this.width * 0.55 || localX > this.width * 0.55) return 0;
    if (localY < -this.maxH - 18 || localY > 22) return 0;

    let pushed = 0;
    for (let i = 0; i < this.bins; i += 1) {
      const bx = (i / (this.bins - 1) - 0.5) * this.width;
      const dist = Math.abs(bx - localX);
      if (dist <= radiusPx && this.h[i] > 0.8) {
        const k = Math.cos((dist / radiusPx) * Math.PI * 0.5);
        const dent = Math.min(this.h[i] - 0.6, depthPx * k * k);
        if (dent > 0) {
          this.h[i] -= dent;
          pushed += dent;
          this.dirty = true;
        }
      } else if (dist > radiusPx && dist <= radiusPx * 1.55) {
        const rimK = 1 - (dist - radiusPx) / (radiusPx * 0.55);
        this.h[i] = Math.min(this.maxH, this.h[i] + depthPx * 0.22 * rimK);
        this.dirty = true;
      }
    }
    return pushed;
  }

  resize(width, maxH) {
    this.width = Math.max(10, width);
    if (maxH !== undefined) this.maxH = maxH;
    for (let i = 0; i < this.bins; i += 1) {
      const u = this.bins > 1 ? i / (this.bins - 1) : 0.5;
      const lx = (u - 0.5) * this.width;
      this.positions[i * 2 * 3] = lx;
      this.positions[(i * 2 + 1) * 3] = lx;
    }
    this.dirty = true;
  }

  syncTransform(cx, cy, angle, stageH) {
    this.cx = cx;
    this.cy = cy;
    this.angle = angle;
    this.mesh.position.set(cx, stageH - cy, this.z);
    // CSS positive angle = clockwise; Three.js positive rotation.z = counter-clockwise
    this.mesh.rotation.z = -angle;
  }

  depositAtLocalX(localX, amount) {
    const u = (localX / this.width) + 0.5;
    if (u < 0 || u > 1) return false;
    const center = Math.round(u * (this.bins - 1));
    const weights = [0.45, 1.0, 0.45];
    for (let k = -1; k <= 1; k += 1) {
      const idx = center + k;
      if (idx >= 0 && idx < this.bins) {
        const edgeMask = idx === 0 || idx === this.bins - 1 ? 0.55 : 1.0;
        this.h[idx] = Math.min(this.maxH * edgeMask, this.h[idx] + amount * weights[k + 1]);
      }
    }
    this.dirty = true;
    return true;
  }

  getHeightAtWorldX(worldX) {
    const dx = worldX - this.cx;
    const cosA = Math.cos(this.angle);
    const localX = Math.abs(cosA) > 0.2 ? dx / cosA : dx;
    const u = localX / this.width + 0.5;
    if (u < -0.02 || u > 1.02) return 0;
    const f = Math.min(this.bins - 1, Math.max(0, u * (this.bins - 1)));
    const i0 = Math.floor(f);
    const i1 = Math.min(this.bins - 1, i0 + 1);
    const frac = f - i0;
    return this.h[i0] * (1 - frac) + this.h[i1] * frac;
  }

  worldPointAtLocalX(localX, extraUp = 0) {
    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);
    // In CSS coords (y down): local right = (cosA, sinA), local up = (sinA, -cosA)
    return {
      x: this.cx + localX * cosA + extraUp * sinA,
      y: this.cy + localX * sinA - extraUp * cosA,
    };
  }

  relaxAndSpill(dt, spillCallback) {
    const n = this.bins;
    const dx = this.width / Math.max(1, n - 1);
    const tiltSlope = Math.tan(this.angle); // positive = slopes down to the right in CSS coords
    const repose = 0.55; // natural snow angle of repose
    const rate = Math.min(0.42, dt * 8.5);
    const isFloor = this.kind === "floor";

    this.nextH.set(this.h);

    for (let i = 0; i < n - 1; i += 1) {
      const dh = this.h[i + 1] - this.h[i];
      // Total effective slope (height diff + tilt)
      const effSlope = dh / dx - tiltSlope;
      if (Math.abs(effSlope) > repose) {
        const excess = (Math.abs(effSlope) - repose) * dx * rate;
        if (effSlope > 0) {
          // Slide from i+1 -> i (leftward)
          const move = Math.min(this.h[i + 1] * 0.45, excess);
          this.nextH[i + 1] -= move;
          this.nextH[i] += move;
        } else {
          // Slide from i -> i+1 (rightward)
          const move = Math.min(this.h[i] * 0.45, excess);
          this.nextH[i] -= move;
          this.nextH[i + 1] += move;
        }
      }
    }

    // Spill off downhill edges on tilted elevated surfaces OR heavy overhanging cornices -> real falling snow clumps!
    if (!isFloor) {
      const isTilted = Math.abs(this.angle) > 0.035;
      const checkEdges = isTilted ? [this.angle < 0 ? 0 : n - 1] : [0, n - 1];
      for (let e = 0; e < checkEdges.length; e += 1) {
        const edgeIdx = checkEdges[e];
        const edgeH = this.nextH[edgeIdx];
        const thresh = isTilted ? 2.0 : this.maxH * 0.52;
        if (edgeH > thresh) {
          const spill = Math.min(edgeH - 1.1, edgeH * dt * (isTilted ? 2.5 : 0.85));
          this.nextH[edgeIdx] -= spill;
          if (spillCallback && spill > 0.045) {
            const localX = edgeIdx === 0 ? -this.width * 0.51 : this.width * 0.51;
            const pt = this.worldPointAtLocalX(localX, edgeH * 0.35);
            const dirX = edgeIdx === 0 ? -1 : 1;
            spillCallback(pt.x, pt.y, dirX * (isTilted ? 18 + Math.abs(this.angle) * 65 : 6), spill);
          }
        }
      }
    }

    // Clamp heights (keep rich edge snow mass so overhanging gravity cornices visibly form at corners!)
    const isJoint = this.kind === "joint";
    for (let i = 0; i < n; i += 1) {
      if (this.rampTarget && !isFloor) {
        const targetH = this.rampTarget[i];
        if (this.nextH[i] < targetH) {
          this.nextH[i] += (targetH - this.nextH[i]) * Math.min(0.18, dt * 1.6);
        }
      }
      const cap = (i === 0 || i === n - 1) && !isJoint && !this.rampTarget ? this.maxH * 0.78 : this.maxH;
      const v = Math.max(0, Math.min(cap, this.nextH[i]));
      if (Math.abs(v - this.h[i]) > 0.005) this.dirty = true;
      this.h[i] = v;
    }
  }

  getLoad() {
    const n = this.bins;
    let sum = 0;
    let moment = 0;
    for (let i = 0; i < n; i += 1) {
      const uSigned = n > 1 ? (i / (n - 1)) * 2 - 1 : 0; // -1 (left edge) .. +1 (right edge)
      sum += this.h[i];
      moment += this.h[i] * uSigned;
    }
    const maxTotal = Math.max(1, n * this.maxH);
    const mass = Math.min(1, sum / (maxTotal * 0.65));
    const torque = sum > 0.5 ? Math.max(-1, Math.min(1, (moment / sum) * 1.8)) : 0;
    const leftEdge = Math.min(1, (this.h[0] + this.h[Math.min(1, n - 1)]) / Math.max(1, this.maxH * 1.4));
    const rightEdge = Math.min(1, (this.h[n - 1] + this.h[Math.max(0, n - 2)]) / Math.max(1, this.maxH * 1.4));
    return { mass, torque, leftEdge, rightEdge };
  }

  carve(worldX, worldY, radiusPx) {
    // Check vertical proximity to surface top
    const dx = worldX - this.cx;
    const dy = worldY - this.cy;
    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);
    const localX = dx * cosA + dy * sinA;
    const localY = -dx * sinA + dy * cosA; // negative = above surface in CSS coords
    if (localX < -this.width * 0.52 || localX > this.width * 0.52) return 0;
    if (localY < -this.maxH - 16 || localY > 18) return 0;

    let removed = 0;
    const binW = this.width / Math.max(1, this.bins - 1);
    for (let i = 0; i < this.bins; i += 1) {
      const bx = (i / (this.bins - 1) - 0.5) * this.width;
      const dist = Math.abs(bx - localX);
      if (dist <= radiusPx && this.h[i] > 1.0) {
        const factor = 1 - dist / radiusPx;
        const cut = Math.min(this.h[i] - 0.8, 2.8 * factor);
        if (cut > 0) {
          this.h[i] -= cut;
          removed += cut;
          this.dirty = true;
        }
      }
    }
    return removed;
  }

  scaleAll(factor) {
    for (let i = 0; i < this.bins; i += 1) {
      this.h[i] *= factor;
    }
    this.dirty = true;
  }

  clear() {
    this.h.fill(0);
    this.rampTarget = null;
    this.dirty = true;
  }

  uploadGeometry() {
    if (!this.dirty) return;
    this.dirty = false;
    const isElevated = this.kind !== "floor" && this.kind !== "joint";
    const isJoint = this.kind === "joint";
    for (let i = 0; i < this.bins; i += 1) {
      const hi = this.h[i];
      const u = this.bins > 1 ? i / (this.bins - 1) : 0.5;
      const baseLx = (u - 0.5) * this.width;
      const isOuter = i === 0 || i === this.bins - 1;
      const isNearOuter = i === 1 || i === this.bins - 2;

      // Overhanging gravity cornice: heavy snow bulges outward & droops slightly at block corners (scaled cleanly for small mobile glyphs!)
      const loadRatio = Math.min(1, hi / Math.max(1, this.maxH * 0.72));
      const corniceScale = this.kind === "letter" ? Math.min(1, this.width / 36) : 1;
      const flare = isElevated && isOuter ? (i === 0 ? -1 : 1) * (2.6 * loadRatio * corniceScale) : 0;
      const droop = isElevated
        ? (isOuter ? 4.2 * loadRatio * corniceScale : isNearOuter ? 1.6 * loadRatio * corniceScale : 0)
        : isJoint
          ? (isOuter ? 0.8 : 2.2 * Math.sin(u * Math.PI) * Math.min(1, this.width / 26))
          : 0;
      const visualH = isOuter && isElevated && !this.rampTarget ? hi * 0.72 : hi;

      const bIdx = i * 2;
      const tIdx = i * 2 + 1;
      this.positions[bIdx * 3] = baseLx + flare;
      this.positions[bIdx * 3 + 1] = -1.5 - droop;
      this.positions[tIdx * 3] = baseLx + flare * 0.65;
      this.positions[tIdx * 3 + 1] = Math.max(0, visualH - droop * 0.35);
      this.heights[bIdx] = visualH + droop;
      this.heights[tIdx] = visualH + droop;
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aHeight.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
  }
}

export function createHeroSnowThree(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  let stageW = 1;
  let stageH = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -200, 200);
  camera.position.z = 100;

  const snowUniforms = {
    uOpacity: { value: 0 },
    uTime: { value: 0 },
  };
  const snowMaterial = new THREE.ShaderMaterial({
    vertexShader: SNOW_VERTEX_SHADER,
    fragmentShader: SNOW_FRAGMENT_SHADER,
    uniforms: snowUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const surfaceMap = new Map();
  const surfaceList = [];

  // 3D tumbling ice/box shatter shards for dynamic badge freeze & crumble
  const shardGeo = new THREE.PlaneGeometry(1, 1);
  const shardList = [];

  // Falling frozen subtitle letters -> shatter into fine snow powder & light floor accumulation
  const glyphTexCache = new Map();
  const fallingCharList = [];

  const getFrozenGlyphTexture = (ch) => {
    const key = String(ch || "").toUpperCase();
    if (glyphTexCache.has(key)) return glyphTexCache.get(key);
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 56;
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.font = "700 34px 'Montserrat', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    // Subtle dark glacial outline
    g.lineWidth = 3;
    g.strokeStyle = "#1f4e6b";
    g.strokeText(key, 24, 30);
    // Frosted ice gradient fill
    const grad = g.createLinearGradient(0, 10, 0, 44);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.45, "#a6e1fa");
    grad.addColorStop(1, "#4aa4d4");
    g.fillStyle = grad;
    g.fillText(key, 24, 30);
    // Tiny frost glint on top of glyph
    g.fillStyle = "#ffffff";
    g.fillRect(19, 13, 4, 2);

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    glyphTexCache.set(key, tex);
    return tex;
  };

  const clearFallingChars = () => {
    for (let i = 0; i < fallingCharList.length; i += 1) {
      scene.remove(fallingCharList[i].mesh);
      fallingCharList[i].mesh.material.dispose();
    }
    fallingCharList.length = 0;
  };

  const dropFrozenChar = (ch, x, y, fontSize = 18) => {
    const tex = getFrozenGlyphTexture(ch);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(shardGeo, mat);
    const sz = Math.max(14, fontSize * 1.35);
    mesh.scale.set(sz * (48 / 56), sz, 1);
    mesh.position.set(x, stageH - y, 22);
    scene.add(mesh);

    fallingCharList.push({
      mesh,
      x,
      y,
      vx: -10 + (Math.random() - 0.5) * 26,
      vy: -(18 + Math.random() * 34),
      rotZ: (Math.random() - 0.5) * 0.2,
      rotY: 0,
      omZ: (Math.random() - 0.5) * 5.2,
      omY: (Math.random() - 0.5) * 4.5,
    });

    // Tiny frost release sparkle at detach point
    for (let i = 0; i < 3; i += 1) {
      spawnFx({
        kind: "snow",
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 28,
        vy: -(12 + Math.random() * 24),
        life: 0.35 + Math.random() * 0.2,
        size: 2.0 + Math.random() * 1.2,
        r: 0.78,
        g: 0.94,
        b: 1.0,
      });
    }
  };

  const clearShards = () => {
    for (let i = 0; i < shardList.length; i += 1) {
      scene.remove(shardList[i].mesh);
      shardList[i].mesh.material.dispose();
    }
    shardList.length = 0;
  };

  const setSurfaceEnabled = (id, enabled) => {
    const s = surfaceMap.get(id);
    if (!s) return;
    s.enabled = Boolean(enabled);
    s.mesh.visible = s.enabled;
    if (!s.enabled) s.clear();
  };

  const shatterBox = (id, cx, cy, width, height, angle = 0) => {
    const s = surfaceMap.get(id);
    if (s) {
      // Dump all snow sitting on the box into real falling snow clumps before disabling!
      for (let i = 0; i < s.bins; i += 1) {
        if (s.h[i] > 0.6) {
          const u = s.bins > 1 ? i / (s.bins - 1) : 0.5;
          const pt = s.worldPointAtLocalX((u - 0.5) * s.width, s.h[i] * 0.5);
          spawnFx({
            kind: "avalanche",
            x: pt.x,
            y: pt.y,
            vx: (u - 0.5) * 90 + (Math.random() - 0.5) * 30,
            vy: -(25 + Math.random() * 55),
            life: 1.5,
            size: 3.2 + Math.random() * 1.8,
            mass: Math.min(2.0, s.h[i] * 0.45),
            r: 0.96,
            g: 0.99,
            b: 1.0,
            ignoreId: id,
          });
        }
      }
      s.clear();
      s.enabled = false;
      s.mesh.visible = false;
    }

    // Spawn 18 crisp tumbling pixel ice/badge shards in Three.js!
    const shardColors = [0xeaf8ff, 0xc4ecff, 0x7fd4f7, 0xffffff, 0x26485c];
    const cols = 6;
    const rows = 3;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const cellW = width / cols;
    const cellH = height / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const lx = ((c + 0.5) / cols - 0.5) * width;
        const ly = ((r + 0.5) / rows) * height; // cy is top edge!
        const wx = cx + lx * cosA - ly * sinA;
        const wy = cy + lx * sinA + ly * cosA;
        const colHex = shardColors[(r * cols + c) % shardColors.length];
        const mat = new THREE.MeshBasicMaterial({
          color: colHex,
          transparent: true,
          opacity: 0.96,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(shardGeo, mat);
        const sw = Math.max(5, cellW * (0.45 + Math.random() * 0.42));
        const sh = Math.max(4, cellH * (0.55 + Math.random() * 0.4));
        mesh.scale.set(sw, sh, 1);
        mesh.position.set(wx, stageH - wy, 24 + Math.random() * 12);
        scene.add(mesh);

        shardList.push({
          mesh,
          x: wx,
          y: wy,
          vx: (lx / Math.max(1, width * 0.5)) * (55 + Math.random() * 65) + (Math.random() - 0.5) * 45,
          vy: -(35 + Math.random() * 85) + r * 18,
          rotX: Math.random() * 2,
          rotY: Math.random() * 2,
          rotZ: -angle,
          omX: (Math.random() - 0.5) * 11,
          omY: (Math.random() - 0.5) * 11,
          omZ: (Math.random() - 0.5) * 9,
          age: 0,
          life: 1.35 + Math.random() * 0.45,
          bounced: false,
        });
      }
    }

    // Icy mist + frost burst particles
    for (let i = 0; i < 22; i += 1) {
      const u = Math.random();
      spawnFx({
        kind: "snow",
        x: cx + (u - 0.5) * width,
        y: cy + Math.random() * height,
        vx: (u - 0.5) * 150 + (Math.random() - 0.5) * 50,
        vy: -(30 + Math.random() * 90),
        life: 0.55 + Math.random() * 0.45,
        size: 2.5 + Math.random() * 2.8,
        r: i % 3 === 0 ? 0.55 : 0.92,
        g: i % 3 === 0 ? 0.88 : 0.98,
        b: 1.0,
      });
    }
  };

  // Unified GPU Particle Pool: 320 ambient snowflakes + 220 dynamic powder/avalanche/spark particles
  const SNOWFLAKE_COUNT = 300;
  const FX_COUNT = 220;
  const TOTAL_PTS = SNOWFLAKE_COUNT + FX_COUNT;

  const ptPos = new Float32Array(TOTAL_PTS * 3);
  const ptCol = new Float32Array(TOTAL_PTS * 3);
  const ptSize = new Float32Array(TOTAL_PTS);
  const ptAlpha = new Float32Array(TOTAL_PTS);

  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute("position", new THREE.BufferAttribute(ptPos, 3));
  ptGeo.setAttribute("aColor", new THREE.BufferAttribute(ptCol, 3));
  ptGeo.setAttribute("aSize", new THREE.BufferAttribute(ptSize, 1));
  ptGeo.setAttribute("aAlpha", new THREE.BufferAttribute(ptAlpha, 1));

  const ptUniforms = { uDpr: { value: dpr } };
  const ptMat = new THREE.ShaderMaterial({
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
    uniforms: ptUniforms,
    transparent: true,
    depthWrite: false,
  });
  const pointsObj = new THREE.Points(ptGeo, ptMat);
  pointsObj.frustumCulled = false;
  scene.add(pointsObj);

  const flakes = [];
  for (let i = 0; i < SNOWFLAKE_COUNT; i += 1) {
    const z = -30 + Math.random() * 55; // Parallax depth
    const depthFactor = 0.72 + ((z + 30) / 55) * 0.55;
    flakes.push({
      x: Math.random() * 1400,
      y: Math.random() * 900,
      z,
      vx: -(12 + Math.random() * 20) * depthFactor,
      vy: (48 + Math.random() * 68) * depthFactor,
      size: (Math.random() > 0.65 ? 3.6 : 2.5) * depthFactor,
      phase: Math.random() * Math.PI * 2,
      bright: Math.random() > 0.35,
    });
  }

  const fxPool = [];
  for (let i = 0; i < FX_COUNT; i += 1) {
    fxPool.push({
      alive: false,
      kind: "snow", // "snow" | "avalanche" | "spark"
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.5,
      size: 3,
      mass: 0,
      ignoreId: null,
      r: 1,
      g: 1,
      b: 1,
    });
  }
  let fxCursor = 0;

  const spawnFx = (opts) => {
    const p = fxPool[fxCursor];
    fxCursor = (fxCursor + 1) % FX_COUNT;
    p.alive = true;
    p.kind = opts.kind || "snow";
    p.x = opts.x;
    p.y = opts.y;
    p.vx = opts.vx;
    p.vy = opts.vy;
    p.age = 0;
    p.life = opts.life || 0.6;
    p.size = opts.size || 3;
    p.mass = opts.mass || 0;
    p.ignoreId = opts.ignoreId || null;
    p.r = opts.r ?? 1;
    p.g = opts.g ?? 1;
    p.b = opts.b ?? 1;
  };

  let snowfallRate = 0; // 0..1
  let windStrength = 0; // 0..1
  let snowOpacity = 0;  // 0..1
  let melting = false;
  let elapsed = 0;

  const resize = (w, h) => {
    stageW = Math.max(1, w);
    stageH = Math.max(1, h);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(stageW, stageH, false);
    camera.left = 0;
    camera.right = stageW;
    camera.top = stageH;
    camera.bottom = 0;
    camera.updateProjectionMatrix();
    ptUniforms.uDpr.value = dpr;
  };

  const setSurfaces = (specs) => {
    const keep = new Set();
    for (let i = 0; i < specs.length; i += 1) {
      const sp = specs[i];
      keep.add(sp.id);
      let surf = surfaceMap.get(sp.id);
      if (!surf) {
        surf = new SnowSurface(sp, snowMaterial);
        surfaceMap.set(sp.id, surf);
        surfaceList.push(surf);
        scene.add(surf.mesh);
      } else {
        surf.resize(sp.width, sp.maxH);
      }
      surf.syncTransform(sp.cx, sp.cy, sp.angle || 0, stageH);
    }
    for (let i = surfaceList.length - 1; i >= 0; i -= 1) {
      const s = surfaceList[i];
      if (!keep.has(s.id)) {
        scene.remove(s.mesh);
        s.dispose();
        surfaceMap.delete(s.id);
        surfaceList.splice(i, 1);
      }
    }
  };

  const updateSurfaceTransform = (id, cx, cy, angle) => {
    const s = surfaceMap.get(id);
    if (s) s.syncTransform(cx, cy, angle, stageH);
  };

  // Grounded snow-drift fillet wedged directly inside the narrow V-notch between two interlocked words
  const updateJointBridge = (id, x1, y1, x2, y2, fillRatio, leftCapH = 6, rightCapH = 6) => {
    const s = surfaceMap.get(id);
    if (!s) return;
    const active = fillRatio > 0.04;
    s.enabled = active;
    s.mesh.visible = active;
    if (!active) return;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const span = Math.hypot(dx, dy);
    if (span < 2 || span > 140) {
      s.enabled = false;
      s.mesh.visible = false;
      return;
    }
    const cx = (x1 + x2) * 0.5;
    const cy = (y1 + y2) * 0.5;
    const angle = Math.atan2(dy, dx);
    s.resize(span + 8, s.maxH);
    s.syncTransform(cx, cy, angle, stageH);

    const lH = Math.min(s.maxH, Math.max(2.5, leftCapH) * fillRatio);
    const rH = Math.min(s.maxH, Math.max(2.5, rightCapH) * fillRatio);
    const dip = 1.6 * fillRatio;
    for (let i = 0; i < s.bins; i += 1) {
      const u = s.bins > 1 ? i / (s.bins - 1) : 0.5;
      const lin = lH + (rH - lH) * u;
      const saddle = Math.max(1.5 * fillRatio, lin - Math.sin(u * Math.PI) * dip);
      s.h[i] = Math.min(s.maxH, saddle);
    }
    s.dirty = true;
  };

  const setSurfaceRamp = (id, leftH, rightH, peakU = 0.5, peakExtra = 0) => {
    const s = surfaceMap.get(id);
    if (s) s.setRampBias(leftH, rightH, peakU, peakExtra);
  };

  const compressAt = (x, y, radiusPx = 18, depthPx = 3.2) => {
    let total = 0;
    for (let i = 0; i < surfaceList.length; i += 1) {
      if (!surfaceList[i].enabled) continue;
      total += surfaceList[i].compress(x, y, radiusPx, depthPx);
    }
    if (total > 0.15) {
      emitSnowBurst(x, y, Math.min(18, Math.round(7 + total * 1.4)), 58 + depthPx * 5, 42 + depthPx * 4);
    }
    return total;
  };

  const tryCollideParticle = (px, py, prevY, depositAmount, ignoreSurfaceId = null) => {
    // Test elevated surfaces first, then floor
    for (let i = 0; i < surfaceList.length; i += 1) {
      const s = surfaceList[i];
      if (!s.enabled || s.id === ignoreSurfaceId) continue;
      // Quick broadphase X check
      const halfW = s.width * 0.52;
      if (px < s.cx - halfW - 14 || px > s.cx + halfW + 14) continue;
      // Project into surface local coordinates (CSS y-down)
      const cosA = Math.cos(s.angle);
      const sinA = Math.sin(s.angle);
      const dx = px - s.cx;
      const dy = py - s.cy;
      const localX = dx * cosA + dy * sinA;
      if (localX < -s.width * 0.5 || localX > s.width * 0.5) continue;
      const localY = -dx * sinA + dy * cosA;
      const prevDy = prevY - s.cy;
      const prevLocalY = -dx * sinA + prevDy * cosA;

      const u = localX / s.width + 0.5;
      const bin = Math.min(s.bins - 1, Math.max(0, Math.round(u * (s.bins - 1))));
      const topLocalY = -s.h[bin];

      // Particle crossed the snow top from above (prevLocalY <= topLocalY + 6 && localY >= topLocalY - 1)
      if (prevLocalY <= topLocalY + 6 && localY >= topLocalY - 1 && localY <= 18) {
        s.depositAtLocalX(localX, depositAmount);
        return s.id;
      }
    }
    return null;
  };

  const emitSnowBurst = (x, y, count = 14, spreadVx = 76, upVy = 72) => {
    for (let i = 0; i < count; i += 1) {
      const r1 = Math.random();
      const r2 = Math.random();
      const cool = r2 > 0.45 ? 1.0 : 0.85;
      spawnFx({
        kind: "snow",
        x: x + (r1 - 0.5) * 14,
        y: y - 2 - r2 * 6,
        vx: (r1 - 0.5) * spreadVx * 2,
        vy: -(24 + r2 * upVy),
        life: 0.48 + r2 * 0.36,
        size: 2.5 + Math.random() * 2.5,
        r: cool,
        g: cool + 0.08 * (1 - cool),
        b: 1.0,
      });
    }
  };

  const emitPowderSpray = (x, y, dirX = 1, intensity = 1) => {
    const count = Math.max(1, Math.round(2 * intensity));
    const sign = dirX >= 0 ? 1 : -1;
    for (let i = 0; i < count; i += 1) {
      const r = Math.random();
      spawnFx({
        kind: "snow",
        x: x + sign * (6 + r * 8),
        y: y - 2 - r * 4,
        vx: sign * (30 + r * 54),
        vy: -(24 + r * 46),
        life: 0.36 + r * 0.24,
        size: 2.5 + r * 2.2,
        r: r > 0.35 ? 1.0 : 0.82,
        g: r > 0.35 ? 1.0 : 0.92,
        b: 1.0,
      });
    }
  };

  const emitRailSparks = (x, y, dirX = -1) => {
    const sign = dirX >= 0 ? 1 : -1;
    const palette = [
      [0.96, 0.31, 0.0],  // #f54e00
      [1.0, 0.84, 0.0],   // #ffd600
      [1.0, 0.97, 0.90],  // #fff8e6
    ];
    for (let i = 0; i < 3; i += 1) {
      const r = Math.random();
      const c = palette[Math.floor(Math.random() * palette.length)];
      spawnFx({
        kind: "spark",
        x: x + sign * (4 + r * 6),
        y: y - 1,
        vx: sign * (45 + r * 82),
        vy: -(32 + r * 58),
        life: 0.24 + r * 0.22,
        size: 2.4 + r * 2.0,
        r: c[0],
        g: c[1],
        b: c[2],
      });
    }
  };

  const carveAt = (x, y, vx, radiusPx = 16) => {
    let total = 0;
    for (let i = 0; i < surfaceList.length; i += 1) {
      total += surfaceList[i].carve(x, y, radiusPx);
    }
    if (total > 0.1) {
      emitPowderSpray(x, y, vx >= 0 ? -1 : 1, Math.min(2.2, total * 0.65));
    }
    return total;
  };

  const getSnowHeightAt = (id, worldX) => {
    const s = surfaceMap.get(id);
    return s ? s.getHeightAtWorldX(worldX) : 0;
  };

  const getSurfaceLoad = (id) => {
    const s = surfaceMap.get(id);
    return s ? s.getLoad() : { mass: 0, torque: 0, leftEdge: 0, rightEdge: 0 };
  };

  const seedFloorMound = (centerX, width, peakH) => {
    const fl = surfaceMap.get("floor");
    if (!fl) return;
    const localCenter = centerX - fl.cx;
    for (let i = 0; i < fl.bins; i += 1) {
      const bx = (i / (fl.bins - 1) - 0.5) * fl.width;
      const dist = Math.abs(bx - localCenter);
      if (dist < width * 0.5) {
        const k = Math.cos((dist / (width * 0.5)) * Math.PI * 0.5);
        fl.h[i] = Math.min(fl.maxH, Math.max(fl.h[i], peakH * k * k));
      }
    }
    fl.dirty = true;
  };

  // Sculpt a crisp wind-packed snow takeoff ramp on the floor (e.g. flush against the left side of let's talk!)
  const seedFloorRamp = (startX, endX, startH, endH) => {
    const fl = surfaceMap.get("floor");
    if (!fl) return;
    const xMin = Math.min(startX, endX);
    const xMax = Math.max(startX, endX);
    const span = Math.max(8, xMax - xMin);
    const ascending = endX >= startX;
    for (let i = 0; i < fl.bins; i += 1) {
      const wx = fl.cx + (i / (fl.bins - 1) - 0.5) * fl.width;
      if (wx >= xMin && wx <= xMax) {
        const rawU = (wx - xMin) / span;
        const u = ascending ? rawU : 1 - rawU;
        const hVal = startH + (endH - startH) * (u * u * 0.72 + u * 0.28);
        fl.h[i] = Math.min(fl.maxH, Math.max(fl.h[i], hVal));
      } else if (wx > xMax && wx <= xMax + 8 && ascending) {
        const fade = 1 - (wx - xMax) / 8;
        fl.h[i] = Math.min(fl.maxH, Math.max(fl.h[i], endH * fade * 0.7));
      }
    }
    fl.dirty = true;
  };

  const clearAll = () => {
    snowfallRate = 0;
    windStrength = 0;
    snowOpacity = 0;
    melting = false;
    clearShards();
    clearFallingChars();
    for (let i = 0; i < surfaceList.length; i += 1) {
      const isJoint = surfaceList[i].kind === "joint";
      surfaceList[i].enabled = !isJoint;
      surfaceList[i].mesh.visible = !isJoint;
      surfaceList[i].clear();
    }
    for (let i = 0; i < FX_COUNT; i += 1) fxPool[i].alive = false;
  };

  const setMode = ({ rate = 0, wind = 0, opacity = 1, melt = false }) => {
    snowfallRate = rate;
    windStrength = wind;
    snowOpacity = opacity;
    melting = melt;
  };

  const stepAndRender = (dt) => {
    elapsed += dt;
    snowUniforms.uTime.value = elapsed;
    snowUniforms.uOpacity.value = snowOpacity;

    const active = snowOpacity > 0.005 || snowfallRate > 0.005 || shardList.length > 0 || fallingCharList.length > 0;
    if (!active) {
      let anyFx = false;
      for (let i = 0; i < FX_COUNT; i += 1) {
        if (fxPool[i].alive) {
          anyFx = true;
          break;
        }
      }
      if (!anyFx) {
        renderer.clear();
        return;
      }
    }

    // 1. Update ambient GPU snowflakes + real surface collision accumulation
    const windExtra = windStrength * 52;
    const activeFlakes = Math.round(SNOWFLAKE_COUNT * Math.min(1, snowfallRate));
    for (let i = 0; i < SNOWFLAKE_COUNT; i += 1) {
      const f = flakes[i];
      const pi = i * 3;
      if (i >= activeFlakes || snowfallRate <= 0.01) {
        ptAlpha[i] = 0;
        continue;
      }
      const prevY = f.y;
      f.x += (f.vx - windExtra + Math.sin(elapsed * 2.1 + f.phase) * 10) * dt;
      f.y += f.vy * dt;

      // Collide foreground/midground flakes so snow builds richly & organically on real surfaces
      let hit = null;
      if (!melting && f.z > -20 && snowOpacity > 0.1) {
        hit = tryCollideParticle(f.x, f.y, prevY, stageW < 640 ? 1.85 : 2.35);
      }

      if (hit || f.y > stageH + 8) {
        f.y = -6 - Math.random() * 26;
        f.x = Math.random() * (stageW + 180);
      }
      if (f.x < -16) f.x = stageW + 16;

      ptPos[pi] = f.x;
      ptPos[pi + 1] = stageH - f.y;
      ptPos[pi + 2] = f.z;
      const c = f.bright ? 1.0 : 0.88;
      ptCol[pi] = c;
      ptCol[pi + 1] = f.bright ? 1.0 : 0.95;
      ptCol[pi + 2] = 1.0;
      ptSize[i] = f.size;
      ptAlpha[i] = Math.min(0.95, snowfallRate) * (f.z < -15 ? 0.65 : 0.95);
    }

    // 2. Relax snow heightfields + spill avalanches off downhill edges of tilted letters/blocks
    for (let i = 0; i < surfaceList.length; i += 1) {
      const s = surfaceList[i];
      if (!s.enabled) continue;
      if (s.kind === "joint") {
        if (melting) s.scaleAll(Math.max(0, 1 - dt * 2.4));
        s.uploadGeometry();
        continue;
      }
      // Subtle organic accumulation boost from ambient snowfall across all solid surfaces so every letter builds a lush snow cap
      if (!melting && snowfallRate > 0.25 && snowOpacity > 0.15) {
        const rateMul = s.kind === "letter" ? 2.6 : s.kind === "badge" ? 2.4 : s.kind === "floor" ? 1.5 : 1.8;
        const bin = Math.floor(Math.random() * s.bins);
        const edgeMask = bin === 0 || bin === s.bins - 1 ? 0.55 : 1.0;
        s.h[bin] = Math.min(s.maxH * edgeMask, s.h[bin] + dt * rateMul * snowfallRate * (stageW < 640 ? 1.2 : 1.6));
        s.dirty = true;
      }
      if (melting) {
        s.scaleAll(Math.max(0, 1 - dt * 2.1));
      } else if (snowOpacity > 0.05) {
        s.relaxAndSpill(dt, (sx, sy, svx, mass) => {
          spawnFx({
            kind: "avalanche",
            x: sx,
            y: sy,
            vx: svx + (Math.random() - 0.5) * 16,
            vy: 14 + Math.random() * 22,
            life: 1.4,
            size: 3.0 + Math.random() * 1.5,
            mass: Math.min(2.2, mass * 1.3),
            r: 0.96,
            g: 0.99,
            b: 1.0,
            ignoreId: s.id,
          });
        });
      }
      s.uploadGeometry();
    }

    // 3. Update dynamic FX particles (powder spray, real avalanches, rail sparks)
    for (let i = 0; i < FX_COUNT; i += 1) {
      const p = fxPool[i];
      const idx = SNOWFLAKE_COUNT + i;
      const pi = idx * 3;
      if (!p.alive) {
        ptAlpha[idx] = 0;
        continue;
      }
      p.age += dt;
      if (p.age >= p.life || p.y > stageH + 10) {
        p.alive = false;
        ptAlpha[idx] = 0;
        continue;
      }
      const prevY = p.y;
      const grav = p.kind === "spark" ? 260 : 340;
      p.vy += grav * dt;
      p.vx *= p.kind === "spark" ? 0.96 : 0.98;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.kind === "avalanche" && p.mass > 0 && !melting) {
        const landed = tryCollideParticle(p.x, p.y, prevY, p.mass, p.ignoreId);
        if (landed) {
          p.alive = false;
          ptAlpha[idx] = 0;
          continue;
        }
      }

      ptPos[pi] = p.x;
      ptPos[pi + 1] = stageH - p.y;
      ptPos[pi + 2] = 35;
      ptCol[pi] = p.r;
      ptCol[pi + 1] = p.g;
      ptCol[pi + 2] = p.b;
      ptSize[idx] = p.size;
      ptAlpha[idx] = Math.max(0, 1 - p.age / p.life);
    }

    ptGeo.attributes.position.needsUpdate = true;
    ptGeo.attributes.aColor.needsUpdate = true;
    ptGeo.attributes.aSize.needsUpdate = true;
    ptGeo.attributes.aAlpha.needsUpdate = true;

    // 4. Update 3D tumbling ice shatter shards under real gravity
    const floorSurf = surfaceMap.get("floor");
    const floorY = floorSurf ? floorSurf.cy : stageH - 70;
    for (let i = shardList.length - 1; i >= 0; i -= 1) {
      const sh = shardList[i];
      sh.age += dt;
      if (sh.age >= sh.life) {
        scene.remove(sh.mesh);
        sh.mesh.material.dispose();
        shardList.splice(i, 1);
        continue;
      }
      sh.vy += 860 * dt;
      sh.vx *= 0.992;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      if (!sh.bounced && sh.y >= floorY - 2 && sh.vy > 0) {
        sh.bounced = true;
        sh.y = floorY - 2;
        sh.vy = -sh.vy * 0.28;
        sh.vx *= 0.65;
      }
      sh.rotX += sh.omX * dt;
      sh.rotY += sh.omY * dt;
      sh.rotZ += sh.omZ * dt;
      sh.mesh.position.set(sh.x, stageH - sh.y, sh.mesh.position.z);
      sh.mesh.rotation.set(sh.rotX, sh.rotY, sh.rotZ);
      const fade = sh.age > sh.life * 0.6 ? Math.max(0, (sh.life - sh.age) / (sh.life * 0.4)) : 1;
      sh.mesh.material.opacity = fade * 0.95;
    }

    // 5. Update falling frozen subtitle letters -> shatter into fine snow powder & light floor accumulation!
    for (let i = fallingCharList.length - 1; i >= 0; i -= 1) {
      const fc = fallingCharList[i];
      fc.vy += 760 * dt;
      fc.vx *= 0.994;
      fc.x += fc.vx * dt;
      fc.y += fc.vy * dt;
      fc.rotZ += fc.omZ * dt;
      fc.rotY += fc.omY * dt;
      fc.mesh.position.set(fc.x, stageH - fc.y, 22);
      fc.mesh.rotation.set(0, fc.rotY, fc.rotZ);

      const floorSnowH = floorSurf ? floorSurf.getHeightAtWorldX(fc.x) : 0;
      const hitY = floorY - floorSnowH - 2;
      if (fc.y >= hitY && fc.vy > 0) {
        // Shatter into fine snow powder!
        for (let k = 0; k < 7; k += 1) {
          const r1 = Math.random();
          const r2 = Math.random();
          spawnFx({
            kind: "snow",
            x: fc.x + (r1 - 0.5) * 10,
            y: hitY - 1,
            vx: (r1 - 0.5) * 76,
            vy: -(16 + r2 * 48),
            life: 0.42 + r2 * 0.34,
            size: 1.8 + r2 * 1.8,
            r: k % 2 === 0 ? 1.0 : 0.84,
            g: k % 2 === 0 ? 1.0 : 0.94,
            b: 1.0,
          });
        }
        // Deposit a light, natural snow accumulation onto the floor where the letter shattered!
        if (floorSurf && !melting) {
          floorSurf.depositAtLocalX(fc.x - floorSurf.cx, stageW < 640 ? 1.0 : 1.35);
        }
        scene.remove(fc.mesh);
        fc.mesh.material.dispose();
        fallingCharList.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  };

  return {
    resize,
    setSurfaces,
    updateSurfaceTransform,
    updateJointBridge,
    setSurfaceRamp,
    setSurfaceEnabled,
    shatterBox,
    dropFrozenChar,
    setMode,
    carveAt,
    compressAt,
    emitSnowBurst,
    emitPowderSpray,
    emitRailSparks,
    getSnowHeightAt,
    getSurfaceLoad,
    seedFloorMound,
    seedFloorRamp,
    clearAll,
    stepAndRender,
  };
}

if (typeof window !== "undefined") {
  window.createHeroSnowThree = createHeroSnowThree;
  window.dispatchEvent(new CustomEvent("hero-snow-ready"));
}
