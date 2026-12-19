import { createProgram, stepSpring, type Spring } from "../fluted-glass/renderer";
import { fullscreenVertex } from "../fluted-glass/shaders";
import { glassPanesFragment, reliefFragment } from "./shader";

/** Tiles across the shorter side of the canvas. */
const TILES = 4;
/** Seconds the lamp trails behind the cursor. */
const LAG = 0.5;
const MAX_DPR = 1.5;

/** Draws while on screen. Returns a function that stops it and frees GPU resources. */
export function startLightRelief(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!context) return () => {};
  const gl = context;

  const relief = createProgram(gl, reliefFragment);
  const glass = createProgram(gl, glassPanesFragment);
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  const vao = gl.createVertexArray();
  // Same breakpoint as the two-column layout.
  const landscape = window.matchMedia("(min-width: 48rem)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const x: Spring = { value: -0.2, velocity: 0 };
  const y: Spring = { value: 0.15, velocity: 0 };
  let cursor: { x: number; y: number } | null = null;
  let clock = 0;
  let lastTime: number | null = null;
  let frameId = 0;
  let width = 0;
  let height = 0;

  function onPointerMove(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const py = 1 - ((event.clientY - rect.top) / rect.height) * 2;
    cursor = Math.abs(px) <= 1 && Math.abs(py) <= 1 ? { x: px, y: py } : null;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio, MAX_DPR);
    const nextWidth = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const nextHeight = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (nextWidth === width && nextHeight === height) return;
    width = canvas.width = nextWidth;
    height = canvas.height = nextHeight;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  }

  function frame(time: number) {
    const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;
    if (!reducedMotion.matches) clock += dt;

    // Left alone, the lamp drifts slowly by itself.
    const target = cursor ?? {
      x: 0.45 * Math.sin(clock * 0.31 - 0.45),
      y: 0.4 * Math.sin(clock * 0.43 + 0.4),
    };
    stepSpring(x, target.x, cursor ? LAG : LAG * 3, dt);
    stepSpring(y, target.y, cursor ? LAG : LAG * 3, dt);

    resize();
    gl.bindVertexArray(vao);

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, width, height);
    gl.useProgram(relief.program);
    gl.uniform2f(relief.uniforms.uRes, width, height);
    gl.uniform2f(relief.uniforms.uLight, x.value, y.value);
    gl.uniform1f(relief.uniforms.uTiles, TILES);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(glass.program);
    gl.uniform1i(glass.uniforms.uScene, 0);
    gl.uniform2f(glass.uniforms.uRes, width, height);
    gl.uniform1i(glass.uniforms.uLandscape, landscape.matches ? 1 : 0);
    gl.uniform2f(glass.uniforms.uLight, x.value, y.value);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frameId = requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frameId);
    lastTime = null;
    if (entries[entries.length - 1].isIntersecting) frameId = requestAnimationFrame(frame);
  });
  observer.observe(canvas);
  window.addEventListener("pointermove", onPointerMove);

  return () => {
    observer.disconnect();
    cancelAnimationFrame(frameId);
    window.removeEventListener("pointermove", onPointerMove);
    gl.deleteProgram(relief.program);
    gl.deleteProgram(glass.program);
    gl.deleteTexture(texture);
    gl.deleteFramebuffer(framebuffer);
    gl.deleteVertexArray(vao);
  };
}
