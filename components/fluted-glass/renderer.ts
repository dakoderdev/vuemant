import { fullscreenVertex, glassFragment, panelFragment } from "./shaders";

const SETTINGS = {
  // Glass
  ribsPerHeight: 23.04,
  angle: 0,
  curvature: 1,
  ior: 1.55,
  thickness: 3.7,
  distance: 0.29,
  dispersion: 0.63,
  streak: 0.06,
  aberration: 0.05,
  distortion: 0,
  scatter: 0,
  fresnel: 0,
  perspective: 0.36,
  // Grain
  grain: 0.03,
  grainSize: 1,
  clearBelow: 0.65,
  fullAbove: 0.35,
  fadeAbove: 0.5,
  atWhite: 0.3,
  // Panel
  panelLight: "#ffe0b5",
  panelWarm: "#b5763c",
  panelEdge: "#1a0c05",
  glowX: 0,
  glowY: 0.1,
  glowFalloff: 1,
  glowBrightness: 1,
  // Measures glowFalloff, mottleScale and perspective across the canvas width instead of its height.
  fitWidth: false,
  mottle: 0.54,
  mottleScale: 1.6,
  // Light arc
  arcSize: 0.6,
  arcRim: 0.3,
  arcFade: 0.7,
  arcX: -0.3,
  arcY: 0,
  arcMouseX: 0,
  arcMouseY: 0.6,
  arcLag: 6,
  // Rendering
  speed: 0.15,
  renderScale: 0.75,
  maxDpr: 2,
};

/** Lighter rendering for phones and tablets. The panel is soft enough that the glass hides the difference. */
const TOUCH_RENDERING = { renderScale: 0.5, maxDpr: 1.5 };

/** Without a cursor to follow, the arc now and then glides to a new height, then rests. Times are in seconds. */
const WANDER = { firstAfter: 1.5, every: 8, lag: 2, min: 0.25, max: 0.45 };

/** Shortest time between frames on touch devices, in ms. Gives 30 fps, plenty for such slow movement. */
export const TOUCH_FRAME_GAP = 30;

/** Whether this is a phone or tablet, where drawing costs heat and battery. */
export const isTouchDevice = () => window.matchMedia("(pointer: coarse)").matches;

/** Lighting per page, as changes to the settings above. */
const SCENES = {
  hero: {},
  // Brightest at the top left, behind the logo and title, and still lit at the right edge.
  heading: {
    fitWidth: true,
    perspective: 0.82,
    glowX: -0.3,
    glowY: 0.35,
    glowFalloff: 0.73,
    glowBrightness: 0.66,
    mottle: 0.8,
    mottleScale: 3.6,
    arcSize: 2.4,
    arcRim: 0.1,
    arcFade: 0,
    arcX: -0.5,
  },
} satisfies Record<string, Partial<typeof SETTINGS>>;

export type Scene = keyof typeof SCENES;

function sceneUniforms(scene: Scene, aspect: number) {
  const settings = { ...SETTINGS, ...SCENES[scene] };
  const unit = settings.fitWidth ? aspect : 1;
  return {
    uGX: settings.glowX,
    uGY: settings.glowY,
    uGF: settings.glowFalloff / unit,
    // A portrait screen is filled by the brightest part of the hero, so it is turned down there.
    uGB: settings.glowBrightness * (scene === "hero" && aspect < 1 ? 0.86 : 1),
    uMot: settings.mottle,
    uMS: settings.mottleScale / unit,
    uBl: settings.arcFade,
    // A wider arc on portrait screens curves less, so less of the dark shows above it.
    uBs: scene === "hero" && aspect < 1 ? 1.4 : settings.arcSize,
    uBf: settings.arcRim,
    uAX: settings.arcX,
    uAY: settings.arcY - (scene === "hero" && aspect < 1 ? 0.1 : 0),
    // Perspective builds up across the width, so a narrow portrait screen needs more of it to show any.
    uPersp: scene === "hero" && aspect < 1 ? 0.9 : settings.perspective / unit,
  };
}

const GLASS_UNIFORMS = {
  uAng: (SETTINGS.angle * Math.PI) / 180,
  uCurv: SETTINGS.curvature,
  uIor: SETTINGS.ior,
  uThick: SETTINGS.thickness,
  uDist: SETTINGS.distance,
  uDisp: SETTINGS.dispersion,
  uStreak: SETTINGS.streak,
  uAb: SETTINGS.aberration,
  uDistort: SETTINGS.distortion,
  uScatter: SETTINGS.scatter,
  uGI: SETTINGS.grain,
  uCB: SETTINGS.clearBelow,
  uFA: SETTINGS.fullAbove,
  uFB: SETTINGS.fadeAbove,
  uAW: SETTINGS.atWhite,
  uRS: SETTINGS.fresnel,
  uG: 0,
  uBy: 0,
};

type Program = {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
};

export type Spring = { value: number; velocity: number };

function hexToRgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

export function createProgram(gl: WebGL2RenderingContext, fragment: string): Program {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, fullscreenVertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Could not create shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed to compile");
    }
    gl.attachShader(program, shader);
    // Freed together with the program.
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Program failed to link");
  }

  const uniforms: Program["uniforms"] = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)?.name;
    if (name) uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

/** Critically damped spring step towards `target`. */
export function stepSpring(spring: Spring, target: number, lag: number, dt: number) {
  if (dt <= 0) return;
  const a = 2 / lag;
  const r = a * dt;
  const decay = 1 / (1 + r + 0.48 * r * r + 0.235 * r * r * r);
  const offset = spring.value - target;
  const n = (spring.velocity + a * offset) * dt;
  spring.velocity = (spring.velocity - a * n) * decay;
  spring.value = target + (offset + n) * decay;
}

/** Animates the hero while on screen. Other scenes are a single still frame, redrawn on resize. Returns a function that stops it and frees GPU resources. */
export function startFlutedGlass(canvas: HTMLCanvasElement, scene: Scene): () => void {
  const context = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!context) return () => {};
  const gl = context;

  const panel = createProgram(gl, panelFragment);
  const glass = createProgram(gl, glassFragment);
  const vao = gl.createVertexArray();
  const framebuffer = gl.createFramebuffer();
  const texture = gl.createTexture();

  const touch = isTouchDevice();
  const { renderScale, maxDpr } = touch ? TOUCH_RENDERING : SETTINGS;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0 };
  const arcLag = touch ? WANDER.lag : SETTINGS.arcLag;
  let untilWander = WANDER.firstAfter;
  const arcX: Spring = { value: 0, velocity: 0 };
  const arcY: Spring = { value: 0, velocity: 0 };
  let width = 0;
  let height = 0;
  let panelWidth = 0;
  let panelHeight = 0;
  let dpr = 1;
  let lighting = sceneUniforms(scene, 1);
  let clock = 0;
  let lastTime: number | null = null;
  let frameId = 0;
  const still = scene !== "hero";

  function onPointerMove(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = 1 - ((event.clientY - rect.top) / rect.height) * 2;
    untilWander = WANDER.every;
  }

  /** Picks a new height on the other side of the middle once the last move has had time to finish. */
  function wander(dt: number) {
    untilWander -= dt;
    if (untilWander > 0) return;
    untilWander = WANDER.every;
    const distance = WANDER.min + Math.random() * (WANDER.max - WANDER.min);
    pointer.y = pointer.y > 0 ? -distance : distance;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio, maxDpr);
    const nextWidth = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const nextHeight = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (nextWidth === width && nextHeight === height) return;
    width = canvas.width = nextWidth;
    height = canvas.height = nextHeight;
    lighting = sceneUniforms(scene, width / height);
    panelWidth = Math.max(1, Math.round(width * renderScale));
    panelHeight = Math.max(1, Math.round(height * renderScale));

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, panelWidth, panelHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  }

  function setFloats(uniforms: Program["uniforms"], values: Record<string, number>) {
    for (const [name, value] of Object.entries(values)) {
      if (uniforms[name]) gl.uniform1f(uniforms[name], value);
    }
  }

  function drawPanel() {
    const { program, uniforms } = panel;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, panelWidth, panelHeight);
    gl.useProgram(program);
    gl.uniform2f(uniforms.uR, panelWidth, panelHeight);
    gl.uniform2f(uniforms.uM, arcX.value, arcY.value);
    gl.uniform3fv(uniforms.uL, hexToRgb(SETTINGS.panelLight));
    gl.uniform3fv(uniforms.uW, hexToRgb(SETTINGS.panelWarm));
    gl.uniform3fv(uniforms.uE, hexToRgb(SETTINGS.panelEdge));
    setFloats(uniforms, { ...lighting, uT: clock });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  function drawGlass() {
    const { program, uniforms } = glass;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(program);
    gl.uniform1i(uniforms.uT, 0);
    gl.uniform2f(uniforms.uR, width, height);
    setFloats(uniforms, {
      ...GLASS_UNIFORMS,
      ...lighting,
      uScale: panelWidth / width,
      uRibs: (SETTINGS.ribsPerHeight * width) / height,
      uGS: SETTINGS.grainSize * dpr,
      uTime: clock,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(time: number) {
    // Off the page it has no size. Keep the last drawing for when it returns.
    if (!canvas.clientWidth) return;
    if (touch && lastTime !== null && time - lastTime < TOUCH_FRAME_GAP) {
      frameId = requestAnimationFrame(frame);
      return;
    }
    const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;
    resize();
    if (!reducedMotion.matches) clock += dt * SETTINGS.speed;
    if (touch && !reducedMotion.matches) wander(dt);
    stepSpring(arcX, pointer.x * SETTINGS.arcMouseX, arcLag, dt);
    stepSpring(arcY, pointer.y * SETTINGS.arcMouseY, arcLag, dt);

    gl.bindVertexArray(vao);
    drawPanel();
    drawGlass();
    canvas.dataset.drawn = "";
    if (!still) frameId = requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frameId);
    lastTime = null;
    if (entries[entries.length - 1].isIntersecting) frameId = requestAnimationFrame(frame);
  });
  observer.observe(canvas);
  const resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(frame);
  });
  if (still) resizeObserver.observe(canvas);
  else window.addEventListener("pointermove", onPointerMove);

  return () => {
    observer.disconnect();
    resizeObserver.disconnect();
    cancelAnimationFrame(frameId);
    window.removeEventListener("pointermove", onPointerMove);
    gl.deleteProgram(panel.program);
    gl.deleteProgram(glass.program);
    gl.deleteVertexArray(vao);
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
  };
}
