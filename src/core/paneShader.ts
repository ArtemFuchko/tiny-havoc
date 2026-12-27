// The looks of snow, mud, oil, water and ice on the glass. `field` holds how much of each lies at a point: red snow, green mud, blue oil, alpha water.
export const PANE = {
  vertexShader: 'varying vec2 place; void main() { place = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    varying vec2 place;
    uniform sampler2D field, picture;
    uniform float aspect, ice, wash, time, see; // see 0: too slow a device to look through the glass
    uniform vec2 step_;
    const float EDGE = 0.36; // more than this at a point, and it is covered
    const vec3 SUN = vec3(-0.45, 0.62, 0.64);

    float chance(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(chance(i), chance(i + vec2(1.0, 0.0)), f.x), mix(chance(i + vec2(0.0, 1.0)), chance(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    vec2 chance2(vec2 p) { return vec2(chance(p), chance(p + 41.7)); }
    // Ice is a crust of shards. Each has a middle and grows around it until it meets its neighbours: gives the way to that middle, the distance to the border, and the number of the shard.
    vec4 shard(vec2 at, out vec2 id) {
      vec2 cell = floor(at), p = fract(at), near = vec2(0.0), toward = vec2(0.0);
      float best = 9.0, border = 9.0;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 g = vec2(float(x), float(y));
        vec2 way = g + 0.1 + 0.8 * chance2(cell + g) - p;
        float d = dot(way, way);
        if (d < best) { best = d; toward = way; near = g; }
      }
      for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
        vec2 g = near + vec2(float(x), float(y));
        vec2 way = g + 0.1 + 0.8 * chance2(cell + g) - p;
        vec2 between = way - toward;
        if (dot(between, between) > 0.0001) border = min(border, dot(0.5 * (toward + way), normalize(between)));
      }
      id = cell + near;
      return vec4(toward, border, 0.0);
    }
    // How far a point is from the edges of the screen, 0 at the edge, more than 1 where no ice comes.
    float inside(vec2 real) {
      return min(min(real.x, aspect - real.x) * 0.72, min(real.y * 2.3, (1.0 - real.y) * 1.35)) / 0.25; // least of it below, the car is there
    }
    vec4 thick(vec4 f) { return 1.0 - exp(vec4(-1.0, -1.5, -2.2, -2.2) * max(f - EDGE, 0.0)); }
    // Puts one layer over what is there already, both with their colour multiplied by how much they hide.
    vec4 over(vec4 under, vec3 color, float hides) { return vec4(color * hides, hides) + under * (1.0 - hides); }
    float shine(vec3 n, float sharp) { return pow(max(0.0, dot(n, normalize(SUN + vec3(0.0, 0.0, 1.0)))), sharp); }

    void main() {
      vec2 real = vec2(place.x * aspect, place.y);
      vec4 f = texture2D(field, place);
      vec4 low = texture2D(field, place + vec2(-0.007 / aspect, 0.016)); // what lies above throws its shadow here
      if (dot(f + low, vec4(1.0)) < 0.03 && wash <= 0.0 && (ice <= 0.0 || inside(real) > 1.7)) discard;
      float grain = noise(real * 46.0);
      vec2 rough = vec2(grain, noise(real * 46.0 + 17.0)) - 0.5;
      vec4 lumpy = texture2D(field, place + rough * vec2(0.013 / aspect, 0.013)); // snow and mud have no smooth edge
      vec4 hx = thick(texture2D(field, place + vec2(step_.x, 0.0))) - thick(texture2D(field, place - vec2(step_.x, 0.0)));
      vec4 hy = thick(texture2D(field, place + vec2(0.0, step_.y))) - thick(texture2D(field, place - vec2(0.0, step_.y)));
      vec4 out_ = vec4(0.0);

      // Water and ice bend and blur what is behind them.
      float water = smoothstep(EDGE, EDGE + 0.1, f.a);
      vec3 nw = normalize(vec3(-hx.a, -hy.a, 0.34));
      vec2 bend = nw.xy * water * -0.055;
      float streak = 0.0;
      if (wash > 0.0) { // a sheet that thins out from above
        vec2 flow = vec2(real.x * 7.0, real.y * 1.7 + time * 2.6);
        float a = noise(flow) + 0.5 * noise(flow * 2.3), b = noise(flow + vec2(0.35, 0.0)) + 0.5 * noise((flow + vec2(0.35, 0.0)) * 2.3);
        float left = smoothstep(0.0, 0.35, wash * 1.5 - place.y * 0.6 + (a - 0.7) * 0.3) * smoothstep(0.0, 0.25, wash);
        bend += vec2(b - a, (a - 0.7) * 0.3) * left * 0.075;
        streak = smoothstep(0.16, 0.5, b - a) * left;
      }
      float milk = 0.0, crust = 0.0, fresh = 0.0;
      vec3 ni = vec3(0.0, 0.0, 1.0);
      if (ice > 0.0 && inside(real) < 1.7) {
        milk = smoothstep(0.0, 0.9, ice * 1.45 - inside(real) + (noise(real * 6.0) - 0.5) * 0.5);
        const float MANY = 9.5;
        vec2 id;
        vec4 s = shard(real * MANY, id);
        float come = ice * 1.25 - inside((id + 0.1 + 0.8 * chance2(id)) / MANY) - 0.35 * chance(id + 3.0);
        float grown = smoothstep(0.0, 0.2, come);
        float rim = s.z - (1.0 - grown) * 0.5;
        crust = come > 0.0 ? smoothstep(0.0, 0.035, rim) : 0.0;
        fresh = crust * (1.0 - smoothstep(0.0, 0.3, come));
        vec2 slope = (chance2(id + 7.0) - 0.5) * 0.55 - s.xy * 0.75 - normalize(s.xy + 0.001) * smoothstep(0.16, 0.02, rim) * 0.7;
        ni = normalize(vec3(slope, 0.85));
        bend += slope * crust * 0.030;
      }
      if (see < 0.5) {
        float film = 0.2 * max(water, max(milk, crust));
        out_ = vec4(vec3(0.72, 0.86, 1.0) * film, film);
      } else if (water + wash + milk + crust > 0.0) {
        vec3 behind = texture2D(picture, place + bend).rgb;
        if (milk > 0.02) {
          for (int i = 1; i < 13; i++) behind += texture2D(picture, place + bend + vec2(cos(float(i) * 2.4), sin(float(i) * 2.4)) * vec2(1.0 / aspect, 1.0) * 0.013 * milk * (1.0 - 0.6 * crust) * sqrt(float(i) / 12.0)).rgb;
          behind /= 13.0;
        }
        out_ = vec4(behind, 1.0);
      }
      if (ice > 0.0) {
        float edge = smoothstep(0.42, 0.0, inside(real) + (grain - 0.5) * 0.22) * ice;
        out_ = over(out_, vec3(0.84, 0.92, 1.0), milk * 0.40);
        float lit = dot(ni, SUN);
        vec3 color = mix(vec3(0.30, 0.55, 0.92), vec3(0.88, 0.96, 1.0), smoothstep(0.15, 0.98, lit));
        out_ = over(out_, color, crust * (0.36 + 0.26 * smoothstep(0.55, 0.98, lit) + 0.4 * fresh));
        out_.rgb += crust * (shine(ni, 60.0) * 0.42 + smoothstep(0.16, 0.0, abs(ni.y - 0.62)) * 0.10);
        out_ = over(out_, vec3(0.96, 0.985, 1.0), edge * 0.72);
        out_.rgb += step(0.9972, chance(floor(gl_FragCoord.xy / 2.0))) * milk * (0.5 + 0.5 * sin(time * 9.0 + real.x * 60.0)) * 0.8;
      }
      out_.rgb += streak * 0.34;
      if (water > 0.0) { // dark above, light below, a small bright window: that is how a drop looks
        float rim = 1.0 - nw.z;
        out_.rgb = mix(out_.rgb, out_.rgb * vec3(0.52, 0.62, 0.78), water * smoothstep(0.08, 0.75, rim) * (0.45 + 0.55 * nw.y));
        out_.rgb += water * (shine(nw, 42.0) * 0.95 + smoothstep(0.25, 0.9, rim) * max(0.0, -nw.y) * 0.42);
      }

      // Thick stuff throws a shadow on what lies behind the glass.
      float shadow = smoothstep(EDGE * 0.45, EDGE * 2.2, low.r + low.g + low.b);
      out_ = over(out_, vec3(0.03, 0.05, 0.12), shadow * 0.34);

      float snow = smoothstep(EDGE, EDGE + 0.16, lumpy.r);
      if (snow > 0.0) {
        vec2 heaps = vec2(noise(real * 17.0) - noise(real * 17.0 + vec2(0.4, 0.0)), noise(real * 17.0) - noise(real * 17.0 + vec2(0.0, 0.4)));
        vec3 n = normalize(vec3(-hx.r * 2.0 + rough.x * 0.22 + heaps.x * 0.7, -hy.r * 2.0 + rough.y * 0.22 + heaps.y * 0.7, 0.40));
        float lit = clamp(0.40 + 0.66 * dot(n, SUN), 0.0, 1.0);
        vec3 color = mix(vec3(0.50, 0.65, 0.96), vec3(0.985, 0.995, 1.0), smoothstep(0.30, 0.84, lit));
        color = mix(vec3(0.62, 0.76, 1.0), color, smoothstep(EDGE, EDGE + 0.5, lumpy.r) * 0.6 + 0.4); // thin snow lets the blue through
        color += step(0.988, chance(floor(gl_FragCoord.xy / 2.0) + 3.0)) * 0.25 * lit;
        out_ = over(out_, color, snow * 0.97);
      }
      float mud = smoothstep(EDGE, EDGE + 0.1, lumpy.g);
      if (mud > 0.0) {
        float grit = noise(real * 150.0) * 0.6 + noise(real * 71.0 + 5.0) * 0.4;
        vec3 n = normalize(vec3(-hx.g * 1.5 + (noise(real * 150.0 + vec2(0.5, 0.0)) - noise(real * 150.0)) * 0.10, -hy.g * 1.5 + (noise(real * 150.0 + vec2(0.0, 0.5)) - noise(real * 150.0)) * 0.10, 0.34));
        float lit = clamp(0.34 + 0.62 * dot(n, SUN), 0.0, 1.0);
        vec3 color = mix(vec3(0.13, 0.07, 0.035), vec3(0.47, 0.29, 0.15), lit) * (0.72 + 0.5 * grit);
        color = mix(vec3(0.12, 0.065, 0.03), color, smoothstep(EDGE, EDGE + 0.22, lumpy.g)); // a dark line around it
        out_ = over(out_, color + (shine(n, 38.0) * 0.8 + smoothstep(0.86, 0.95, dot(n, normalize(vec3(-0.2, 0.75, 0.62)))) * 0.16) * vec3(1.0, 0.9, 0.78), mud * 0.98);
      }
      float oil = smoothstep(EDGE, EDGE + 0.07, f.b);
      if (oil > 0.0) {
        vec3 n = normalize(vec3(-hx.b, -hy.b, 0.30));
        float rim = 1.0 - n.z;
        vec3 film = 0.5 + 0.5 * cos(6.283 * (f.b * 0.55 + n.x * 0.35 + real.y * 1.4 + vec3(0.0, 0.33, 0.67)));
        vec3 color = vec3(0.045, 0.036, 0.065) + film * vec3(0.55, 0.42, 0.75) * (smoothstep(0.05, 0.62, rim) * 0.62 + 0.07);
        color += shine(n, 60.0) + smoothstep(0.80, 0.93, dot(n, normalize(vec3(-0.2, 0.75, 0.62)))) * vec3(0.24, 0.26, 0.36);
        out_ = over(out_, color, oil * 0.985);
      }
      if (out_.a < 0.004) discard;
      gl_FragColor = out_;
    }`,
};
