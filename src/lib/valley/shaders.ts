export const flowerVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uViewport;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform float uHover;
  uniform float uIntro;

  attribute vec3 aColor;
  attribute float aScale;
  attribute float aTile;
  attribute float aIsLeaf;
  attribute float aSeed;
  attribute vec3 aDisperseDir;

  varying vec3 vColor;
  varying float vTile;
  varying float vAlpha;
  varying float vCursorGlow;
  varying float vHover;
  varying float vSeed;
  varying float vBokeh;

  void main() {
    vColor = aColor;
    vTile = aTile;
    vHover = uHover;
    vSeed = aSeed;

    // Gentle organic breeze on petals and foliage
    vec3 pos = position;
    float swayPhase = uTime * (0.75 + aSeed * 0.55) + aSeed * 31.4159;
    pos.x += sin(swayPhase) * (0.14 + 0.1 * aIsLeaf);
    pos.y += cos(swayPhase * 0.85) * 0.09;

    // Hover transition: disperse outward into floating glowing particles
    float disperseAmount = uHover * uHover * (8.5 + 20.0 * aSeed);
    vec3 floatOffset = vec3(
      sin(uTime * 0.65 + aSeed * 19.0),
      cos(uTime * 0.55 + aSeed * 27.0) * 0.7 + 0.35,
      sin(uTime * 0.45 + aSeed * 13.0)
    ) * (2.6 * uHover);
    pos += aDisperseDir * disperseAmount + floatOffset;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.1);

    gl_Position = projectionMatrix * mvPosition;

    // Screen-space mouse repulsion & glow
    vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.0001);
    float aspect = uViewport.x / max(uViewport.y, 1.0);
    vec2 diff = ndc - uMouse;
    vec2 diffAspect = vec2(diff.x * aspect, diff.y);
    float mouseDist = length(diffAspect);

    float pushStrength = smoothstep(0.45, 0.0, mouseDist) * uMouseActive * (1.0 - uHover * 0.55);
    vec2 pushDir = mouseDist > 0.0001 ? normalize(diffAspect) : vec2(0.0, 1.0);
    pushDir.x /= aspect;
    gl_Position.xy += pushDir * pushStrength * 0.19 * gl_Position.w;

    vCursorGlow = smoothstep(0.34, 0.0, mouseDist) * uMouseActive;

    // Flowers bloom up as they approach; leaves grow in further back
    float flowerGrow = smoothstep(56.0, 10.0, dist);
    float leafGrow = smoothstep(6.0, 18.0, dist) * smoothstep(66.0, 26.0, dist);
    float growth = mix(flowerGrow, leafGrow, aIsLeaf);

    // Near-plane soft bokeh & smooth fade-out before clipping camera
    float nearFade = smoothstep(1.2, 4.8, dist);
    float farFog = exp(-dist * dist * 0.00105);

    // Foreground bokeh expansion
    float nearBokeh = smoothstep(9.5, 2.2, dist);
    vBokeh = clamp(nearBokeh * 0.85 + uHover * 0.88, 0.0, 1.0);

    float hoverSize = mix(1.0, 0.48 + 0.35 * aSeed, uHover);
    float cursorSwell = 1.0 + vCursorGlow * 0.38;
    float baseSize = aScale * (0.25 + 0.95 * growth) * (1.0 + nearBokeh * 0.95) * hoverSize * cursorSwell;

    float perspectiveScale = (uViewport.y * 0.55) / dist;
    gl_PointSize = clamp(baseSize * perspectiveScale * uPixelRatio * 0.95, 0.0, 195.0 * uPixelRatio);

    // Leaves dim slightly on hover so floating flower sparks dominate
    float leafHoverFade = mix(1.0, 1.0 - aIsLeaf * 0.72, uHover);
    // Soften opacity slightly on extreme close bokeh so foreground blooms feel dreamy
    float nearBokehSoft = mix(1.0, 0.72, nearBokeh);
    vAlpha = nearFade * farFog * (0.15 + 0.85 * growth) * leafHoverFade * nearBokehSoft * uIntro;
  }
`;

export const flowerFragmentShader = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uTime;

  varying vec3 vColor;
  varying float vTile;
  varying float vAlpha;
  varying float vCursorGlow;
  varying float vHover;
  varying float vSeed;
  varying float vBokeh;

  vec2 getTileUV(vec2 pt, float tileIndex) {
    float col = mod(tileIndex, 4.0);
    float row = floor(tileIndex / 4.0);

    // Rotate sprite around center with subtle breeze
    vec2 centered = pt - 0.5;
    float angle = vSeed * 6.283185 + sin(uTime * 0.5 + vSeed * 12.0) * 0.12;
    float c = cos(angle);
    float s = sin(angle);
    vec2 rotated = vec2(centered.x * c - centered.y * s, centered.x * s + centered.y * c) + 0.5;

    // Pad slightly inside each 1/4 x 1/2 cell to prevent neighbor bleeding
    vec2 clamped = clamp(rotated, 0.04, 0.96);
    vec2 cellSize = vec2(0.25, 0.5);
    return (vec2(col, row) + clamped) * cellSize;
  }

  void main() {
    if (vAlpha <= 0.005) discard;

    vec2 spriteUV = getTileUV(gl_PointCoord, vTile);
    vec4 tex = texture2D(uAtlas, spriteUV);

    // Tile 6 is our soft glowing bokeh orb
    vec2 orbUV = getTileUV(gl_PointCoord, 6.0);
    vec4 orb = texture2D(uAtlas, orbUV);

    // Blend between crisp botanical petal sprite and soft bokeh/hover ember
    float alpha = mix(tex.a, orb.a, vBokeh * 0.78);
    if (alpha <= 0.01) discard;

    vec3 petalLight = mix(tex.rgb, orb.rgb, vBokeh * 0.7);
    vec3 baseCol = vColor * petalLight;

    // Cursor proximity glow + hover particle radiance
    vec3 glowTint = mix(vColor * 1.65 + vec3(0.28, 0.18, 0.35), vec3(1.0, 0.9, 0.65), 0.35);
    vec3 finalCol = mix(baseCol, glowTint, vCursorGlow * 0.72);
    finalCol += vColor * (vHover * 0.75 + vCursorGlow * 0.45);

    gl_FragColor = vec4(finalCol, alpha * vAlpha);
  }
`;

export const ambientVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uViewportHeight;
  uniform float uIntro;

  attribute float aScale;
  attribute float aTile;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vTile;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vTile = aTile;

    vec3 pos = position;
    pos.x += sin(uTime * 0.35 + aSeed * 25.0) * 1.4;
    pos.y += cos(uTime * 0.28 + aSeed * 19.0) * 0.9;
    pos.z += sin(uTime * 0.3 + aSeed * 17.0) * 1.4;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.1);

    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aScale * (uViewportHeight * 0.42 / dist) * uPixelRatio * 0.75, 1.5, 260.0 * uPixelRatio);

    float twinkle = 0.65 + 0.35 * sin(uTime * 1.4 + aSeed * 40.0);
    float nearFade = smoothstep(2.0, 7.0, dist);
    float farFade = exp(-dist * dist * 0.0008);
    vAlpha = nearFade * farFade * twinkle * uIntro;
  }
`;

export const ambientFragmentShader = /* glsl */ `
  uniform sampler2D uAtlas;

  varying vec3 vColor;
  varying float vTile;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.005) discard;
    float col = mod(vTile, 4.0);
    float row = floor(vTile / 4.0);
    vec2 uv = (vec2(col, row) + clamp(gl_PointCoord, 0.04, 0.96)) * vec2(0.25, 0.5);
    vec4 tex = texture2D(uAtlas, uv);
    float a = tex.a * vAlpha;
    if (a <= 0.005) discard;
    gl_FragColor = vec4(vColor * tex.rgb, a);
  }
`;

export const SplitRgbNoiseVignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uSpeedBoost: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uSpeedBoost;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233)) + uTime * 3.17) * 43758.5453);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float distFromCenter = length(centered);

      // Split-RGB chromatic shift stronger toward edges and during fast scrolling
      float rgbShift = (0.0014 + uSpeedBoost * 0.0045) * distFromCenter;
      vec2 offset = centered * rgbShift;

      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 color = vec3(r, g, b);

      // Subtle animated film grain / noise pass
      float grain = (rand(vUv * 512.0) - 0.5) * 0.028;
      color += grain;

      // Vignette that tightens as camera moves faster
      float innerRadius = mix(0.38, 0.24, clamp(uSpeedBoost, 0.0, 1.0));
      float outerRadius = mix(0.95, 0.72, clamp(uSpeedBoost, 0.0, 1.0));
      float vignette = 1.0 - smoothstep(innerRadius, outerRadius, distFromCenter);
      color *= mix(0.35, 1.0, vignette);

      gl_FragColor = vec4(max(color, 0.0), 1.0);
    }
  `,
};
