const random = `
float random(ivec2 p) {
  uvec2 v = uvec2(p) * uvec2(1664525u, 1013904223u) + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16;
  v.x += v.y * 1664525u;
  return float((v.x ^ (v.x >> 16)) >> 8) / 16777215.0;
}

float noise(vec2 p) {
  vec2 f = fract(p);
  ivec2 i = ivec2(floor(p));
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(random(i), random(i + ivec2(1, 0)), f.x),
    mix(random(i + ivec2(0, 1)), random(i + ivec2(1, 1)), f.x), f.y);
}
`;

/** A wall of carved walnut fans, lit by a small lamp that is never seen itself. */
export const reliefFragment = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uRes;
uniform vec2 uLight;
uniform float uTiles;
uniform int uShadowSteps;
out vec4 color;

const float LAMP_HEIGHT = 0.75;
const float RADIUS = 0.95;
${random}
// Only used for the tile layout: this exact hash decides how each fan is turned.
float layoutHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

struct Fan {
  ivec2 id;
  vec2 fromCentre;
  float r;
  float rise;
};

// Each tile holds a quarter fan, turned to one of its four corners.
Fan fanAt(vec2 p) {
  vec2 cell = floor(p);
  float turn = layoutHash(cell);
  vec2 corner = vec2(turn > 0.5, fract(turn * 2.0) > 0.5);
  Fan s;
  s.id = ivec2(cell);
  s.fromCentre = p - cell - corner;
  s.r = length(s.fromCentre);
  s.rise = mix(0.2, 0.42, layoutHash(cell + 7.0));
  return s;
}

float relief(vec2 p) {
  Fan s = fanAt(p);
  return s.r < RADIUS ? 0.04 + s.rise * s.r : 0.0;
}

// A board sliced from a log: growth rings meet the surface as long wandering arches.
vec3 walnut(vec2 p, ivec2 id, float px) {
  float a = random(id + 11);
  float b = random(id + 23);
  // Mostly upright, each board leaning a little differently.
  float lean = (a - 0.5) * 0.5 + (b > 0.6 ? 1.5708 : 0.0);
  vec2 g = mat2(cos(lean), -sin(lean), sin(lean), cos(lean)) * p.yx + vec2(a, b) * 60.0;

  float wander = (noise(g * vec2(0.35, 0.8)) - 0.5) * 0.4 + (noise(g * vec2(0.9, 3.0)) - 0.5) * 0.05;
  float across = g.y - b * 60.0 + (a - 0.5) * 1.6 + wander;
  float depth = 0.5 + 0.22 * sin(g.x * 0.7 + a * 6.0);
  float ring = length(vec2(across, depth)) * 19.0;
  float f = fract(ring);
  // Each ring darkens slowly, then ends sharply.
  float soft = clamp(px * 38.0, 0.15, 0.5);
  float late = smoothstep(0.15, 1.0 - soft, f) * (1.0 - smoothstep(1.0 - soft, 1.0, f));
  late *= 0.25 + 0.75 * random(ivec2(floor(ring), id.x + 7));

  // Fine fibres, faded out before they get thinner than a pixel.
  vec2 w = vec2(g.x, g.y + wander * 0.5);
  float fine = 1.0 - smoothstep(0.25, 0.6, px * 48.0);
  float fibre = (noise(w * vec2(0.6, 21.0)) - 0.5) * 0.6 + (noise(w * vec2(0.9, 48.0)) - 0.5) * 0.6 * fine;
  float pores = smoothstep(0.74, 0.92, noise(w * vec2(2.2, 46.0) + 90.0)) * fine;
  float cloud = noise(g * vec2(0.5, 0.9) + 30.0);

  float tone = 0.45 + 0.3 * cloud + 0.42 * fibre - 0.2 * late + 0.2 * (b - 0.5);
  vec3 wood = mix(vec3(0.085, 0.054, 0.043), vec3(0.56, 0.335, 0.2), clamp(tone, 0.0, 1.0));
  return wood * (1.0 - 0.4 * pores);
}

float shadow(vec3 from, vec3 lamp, float jitter) {
  float lit = 1.0;
  for (int i = 0; i < uShadowSteps; i++) {
    float t = (float(i) + jitter) / float(uShadowSteps);
    vec3 p = mix(from, lamp, t);
    // Blockers far from the surface cast softer edges.
    lit = min(lit, 1.0 + (p.z - relief(p.xy)) / (0.02 + 0.22 * t));
  }
  return clamp(lit, 0.0, 1.0);
}

void main() {
  float px = uTiles / min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) * px;
  vec3 lamp = vec3(uLight * 0.5 * uRes * px, LAMP_HEIGHT);

  Fan s = fanAt(p);
  bool raised = s.r < RADIUS;
  vec2 outward = s.fromCentre / max(s.r, 1e-3);
  vec3 normal = raised ? normalize(vec3(-outward * s.rise * smoothstep(0.0, 0.2, s.r), 1.0)) : vec3(0.0, 0.0, 1.0);

  vec3 surface = vec3(p, relief(p));
  vec3 toLamp = lamp - surface;
  float d2 = dot(toLamp, toLamp);
  vec3 l = toLamp / sqrt(d2);
  vec3 halfway = normalize(l + vec3(0.0, 0.0, 1.0));
  float falloff = 1.0 / (0.45 + 0.5 * d2);
  float lit = shadow(surface + vec3(0.0, 0.0, 0.004), lamp, random(ivec2(gl_FragCoord.xy))) * falloff;

  const vec3 LAMP = vec3(1.0, 0.76, 0.52);
  const vec3 ROOM = vec3(0.71, 0.45, 0.24);
  // Corners under a raised edge get less of the dim, reddish room light.
  float open = raised ? 1.0 : mix(0.35, 1.0, smoothstep(RADIUS, RADIUS + 0.3, s.r));

  vec3 wood = walnut(p, raised ? s.id : ivec2(300, 5), px);
  vec3 c = wood * LAMP * 3.0 * lit * max(dot(normal, l), 0.0);
  c += wood * ROOM * 0.17 * open;
  c += LAMP * 0.09 * lit * pow(max(dot(normal, halfway), 0.0), 28.0);

  // The eased edge of each fan only shows where it turns towards the lamp.
  if (raised) {
    float ease = smoothstep(RADIUS - max(0.02, 2.0 * px), RADIUS, s.r);
    vec3 edge = normalize(vec3(outward, 0.8));
    c += (wood + 0.08) * LAMP * ease * lit * 2.2 * pow(max(dot(edge, l), 0.0), 3.0);
  }

  color = vec4(pow(1.0 - exp(-1.5 * c), vec3(0.88)), 1.0);
}
`;

/** Two overlapping panes of frosted glass. They act as lenses: around them the relief is only a dark blur. */
export const glassPanesFragment = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uScene;
uniform vec2 uRes;
uniform vec2 uLight;
uniform bool uLandscape;
uniform int uBlurSamples;
out vec4 color;

// Front to back: centre and half size, in 6:5 proportions, and how far each floats from the wall.
// One unit is the shorter side of the canvas.
const int COUNT = 2;
const vec4 LANDSCAPE[COUNT] = vec4[COUNT](
  vec4( 0.15, -0.14, 0.30, 0.25),
  vec4(-0.21,  0.17, 0.25, 0.208)
);
const vec4 PORTRAIT[COUNT] = vec4[COUNT](
  vec4( 0.15, -0.12, 0.26, 0.312),
  vec4(-0.19,  0.17, 0.21, 0.252)
);
const float FLOAT[COUNT] = float[COUNT](1.0, 0.5);
const float BEVEL = 0.016;
/** How far each pane scatters the light passing through it. */
const float FROST = 0.085;
/** Outside the panes: how blurred the relief is, and how much of its light is left. */
const float HAZE = 0.08;
const float DIM = 0.4;
${random}
float pane(vec2 p, vec2 size) {
  vec2 q = abs(p) - size + 0.005;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.005;
}

vec3 scene(vec2 p, float lod) {
  return textureLod(uScene, p * min(uRes.x, uRes.y) / uRes + 0.5, lod).rgb;
}

void main() {
  float unit = min(uRes.x, uRes.y);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 start = (gl_FragCoord.xy - 0.5 * uRes) / unit;
  vec2 lamp = uLight * 0.5 * uRes / unit;
  ivec2 pixel = ivec2(gl_FragCoord.xy);

  // Follow the view ray back through each pane it meets.
  vec2 p = start;
  vec2 split = vec2(0.0);
  vec3 tint = vec3(1.0);
  float frost = 0.0;
  float glow = 0.0;
  float shine = 0.0;
  for (int i = 0; i < COUNT; i++) {
    vec4 s = uLandscape ? LANDSCAPE[i] : PORTRAIT[i];
    vec2 q = start - s.xy + lamp * 0.01 * FLOAT[i];
    float d = pane(q, s.zw);
    if (d > 0.0) {
      // Just outside: its soft shadow on the pane behind.
      tint *= 1.0 - 0.28 * exp(-d * 40.0);
      continue;
    }
    vec2 e = vec2(0.001, 0.0);
    vec2 n = normalize(vec2(
      pane(q + e.xy, s.zw) - pane(q - e.xy, s.zw),
      pane(q + e.yx, s.zw) - pane(q - e.yx, s.zw)) + 1e-6);
    float bevel = smoothstep(-BEVEL, 0.0, d);

    // A flat slab shifts the view without enlarging it; only the bevel bends it.
    vec2 bend = -n * bevel * bevel * 0.022;
    p += bend + vec2(0.026, -0.018) * FLOAT[i];
    split += bend * 0.15;
    tint *= vec3(0.95, 0.94, 0.92);
    // The polished bevel stays clearer than the frosted face.
    frost += FROST * (1.0 - 0.6 * bevel);

    // Edges light up where they face the lamp and fade away from it.
    vec2 away = start - lamp;
    float reach = exp(-2.6 * length(away));
    float facing = pow(abs(dot(n, normalize(away + 1e-4))), 2.0);
    float line = smoothstep(-2.2 / unit, -0.8 / unit, d);
    shine += (line * 0.9 + bevel * 0.12) * facing * reach;
    shine += line * 0.07 * max(dot(n, vec2(-0.6, 0.8)), 0.0);

    // The frosted face catches the lamp itself and glows like a shade.
    glow += exp(-3.2 * length(away)) * (0.75 + 0.25 * smoothstep(-0.12, 0.0, d));
  }

  bool inside = frost > 0.0;
  if (!inside) frost = HAZE;
  // Many soft samples over a disc melt the scene without showing blocks or dots.
  float turn = random(pixel) * 6.2832;
  // Fewer samples read a softer copy of the scene, to cover the wider gaps between them.
  float count = float(uBlurSamples);
  float lod = log2(max(frost * float(textureSize(uScene, 0).y) * 0.9 / sqrt(count), 1.0));
  // Colors only part at the bevels. Elsewhere one read serves all three channels.
  bool parted = split != vec2(0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < uBlurSamples; i++) {
    float k = sqrt((float(i) + 0.5) / count);
    float angle = float(i) * 2.39996 + turn;
    vec2 at = p + vec2(cos(angle), sin(angle)) * k * frost;
    float w = exp(-2.0 * k * k);
    vec3 light = scene(at, lod);
    if (parted) {
      light.r = scene(at - split, lod).r;
      light.b = scene(at + split, lod).b;
    }
    sum += light * w;
    total += w;
  }
  vec3 c = sum / total;
  // Milky light held in the etched surface, with its fine tooth.
  float tooth = 0.6 * random(pixel + 173) + 0.4 * noise(gl_FragCoord.xy * 0.45);
  if (inside) {
    c += vec3(1.0, 0.74, 0.48) * (0.2 * glow + 0.01);
    c *= 1.0 + (tooth - 0.5) * 0.04;
  }
  c = c * tint + vec3(1.0, 0.88, 0.71) * shine;
  if (!inside) {
    // Sinks into the black page before the canvas ends.
    vec2 edge = smoothstep(vec2(0.0), vec2(0.22), uv) * smoothstep(vec2(0.0), vec2(0.22), 1.0 - uv);
    c *= DIM * edge.x * edge.y;
  }
  // Dither, so the dark gradients do not band.
  c += (random(pixel + 311) - 0.5) / 255.0;
  color = vec4(c, 1.0);
}
`;
