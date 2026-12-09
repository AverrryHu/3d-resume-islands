// Restored from the pre-flight-board revision of the star atlas.
// Seeded terrain, island paths, shore contacts, vegetation and cliff strata share a single height function.
  function random(r) {
    return () => {
      r = r + 1831565813 | 0;
      let t = Math.imul(r ^ r >>> 15, 1 | r);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function linear(r, t) {
    if (!colorCache.has(t)) {
      let e = new r.Color(t);
      colorCache.set(t, [e.r, e.g, e.b]);
    }
    return colorCache.get(t);
  }
  function palette(r, t) {
    return r[Math.floor(t() * r.length)];
  }
  function stem(r, t, e, n, i, s = 0.08) {
    let a = null;
    for (let o = 0; o < t.length; o++) {
      let l = norm(sub(t[Math.min(t.length - 1, o + 1)], t[Math.max(0, o - 1)])), c = Math.abs(l[1]) < 0.82 ? [0, 1, 0] : [1, 0, 0], h = norm(cross(l, c)), d = cross(l, h), u = [];
      for (let p = 0; p < n; p++) {
        let f = p / n * TAU;
        u.push(add(t[o], add(mul(h, cos(f) * e[o]), mul(d, sin(f) * e[o]))));
      }
      if (a) for (let p = 0; p < n; p++) {
        let f = (p + 1) % n;
        r.quad(a[p], a[f], u[f], u[p], i, 1 + s * sin(p * 11.2));
      }
      a = u;
    }
  }
  function leaf(r, t, e, n, i, s, a, o) {
    let l = [t[0] + cos(e) * n, t[1] + i, t[2] + sin(e) * n], c = lerp(t, l, 0.46), h = [[-sin(e) * s, 0, cos(e) * s], [sin(e) * s, 0, -cos(e) * s]], d = add(c, [0, s * 0.23, 0]), u = add(c, h[0]), p = add(c, h[1]);
    r.triangle(t, d, u, a, o), r.triangle(d, l, u, a, o * 0.96), r.triangle(t, p, d, a, o * 0.9), r.triangle(d, p, l, a, o * 0.87);
  }
  export function buildTree(r, t, e, n, i, s, a = "broad") {
    let o = new r.THREE.Group();
    o.position.set(e, n, i), t.add(o);
    let l = random(Math.round(e * 967 + i * 349 + s * 597 + n * 141) + 40761 | 0), c = s, h = new Patch(r, "wood"), d = new Patch(r, "leaf"), u = palette(["#6a6250", "#74694f", "#615a49", "#726855"], l), p = leafPalettes[a] ?? leafPalettes.broad, f = [0, 0, 0], g = [(l() - 0.5) * c * 0.12, c * 0.87, (l() - 0.5) * c * 0.12], m = [(l() - 0.5) * c * 0.07, c * 0.34, (l() - 0.5) * c * 0.07], v = lerp(m, g, 0.57);
    stem(h, [f, m, v, g], [c * 0.063, c * 0.041, c * 0.026, c * 6e-3], 8, u, 0.12);
    for (let x = 0; x < 7; x++) {
      let y = x * TAU / 7 + 0.2 * l(), _ = c * (0.09 + l() * 0.1);
      stem(h, [[cos(y) * c * 0.02, c * 0.139, sin(y) * c * 0.02], [cos(y) * _ * 0.56, c * 0.026, sin(y) * _ * 0.54], [cos(y + 0.15) * _, 0, sin(y + 0.15) * _]], [c * 0.035, c * 0.023, c * 3e-3], 5, u);
    }
    if (a === "pine") for (let x = 0; x < 21; x++) {
      let y = x / 21, _ = lerp(m, g, y), M = x * 2.399 + l() * 0.3, b = c * (0.31 * (1 - y) + 0.044) * (0.85 + l() * 0.2), P = add(_, [cos(M) * b, c * (0.036 + y * 0.023), sin(M) * b]);
      stem(h, [_, P], [c * 0.012, c * 25e-4], 4, u);
      for (let k = 0; k < 16; k++) {
        let O = k / 16, V = lerp(_, P, O);
        for (let Q of [-1, 1]) {
          let B = M + Q * (0.31 + 0.93 * (1 - O)), Z = b * (0.34 * (1 - O) + 0.1);
          leaf(d, V, B, Z, -Z * (0.35 + 0.19 * l()), Z * (0.22 + 0.09 * l()), palette(p, l), 0.88 + 0.25 * l());
        }
      }
    }
    else {
      let x = l() * TAU;
      for (let y = 0; y < 9; y++) {
        let _ = y / 9, M = x + y * 2.399 + (l() - 0.5) * 0.34, b = _ < 0.38 ? lerp(m, v, _ * 1.8) : lerp(m, g, _ * 0.87), P = c * (0.24 + 0.13 * l()) * (1 - 0.43 * _), k = c * (0.18 + 0.09 * l()) * (1 - 0.18 * _), O = add(b, [cos(M + 0.14) * P * 0.6, k * 0.36, sin(M + 0.14) * P * 0.6]), V = add(b, [cos(M) * P, k, sin(M) * P]);
        stem(h, [b, O, V], [c * 0.028 * (1 - 0.48 * _), c * 0.015, c * 4e-3], 5, u);
        for (let Q = 0; Q < 4; Q++) {
          let B = lerp(O, V, 0.04 + Q * 0.24), Z = Q % 2 ? 1 : -1, K = M + Z * (0.4 + l() * 0.79), tt = c * (0.1 + l() * 0.07), ft = add(B, [cos(K) * tt, tt * (0.49 + l() * 0.8), sin(K) * tt]);
          stem(h, [B, ft], [c * 9e-3, c * 2e-3], 4, u);
          let At = palette(p, l);
          if (Q === 0 || Q === 3) {
            let rt = add(lerp(B, ft, 0.89), [cos(K) * tt * 0.34, tt * 0.44, sin(K) * tt * 0.34]);
            thicket(d, rt, c * (0.084 + 0.033 * l()), c * (0.11 + 0.052 * l()), c * (0.097 + 0.036 * l()), At, l, 8);
          }
          for (let rt = 0; rt < 3; rt++) {
            let kt = K + (rt - 1) * (0.83 + l() * 0.5), Nt = lerp(B, ft, 0.5 + rt * 0.2), It = c * (0.079 + 0.083 * l()), xt = add(Nt, [cos(kt) * It, It * (0.3 + l() * 0.8), sin(kt) * It]);
            stem(h, [Nt, xt], [c * 3e-3, c * 12e-4], 3, u);
            for (let yt = 0; yt < 6; yt++) {
              let Rt = yt % 2 ? 1 : -1, Ct = (yt + 0.3) / 7, Wt = lerp(Nt, xt, Ct), bt = kt + Rt * (0.32 + 1.3 * (1 - Ct) + l() * 0.3), E = c * (0.038 + 0.056 * l()), C = E * (0.2 + 0.12 * l());
              leaf(d, Wt, bt, E, E * (0.15 + l() * 0.66) - c * 0.017, C, yt % 4 ? At : palette(p, l), 0.84 + 0.26 * l());
            }
          }
        }
      }
    }
    return h.emit(o), d.emit(o), o;
  }
  function trimTram(r, t) {
    return Math.max(-6.98 - r, r - 6.35, 3.8 - t, t - 5.75);
  }
  function trimRiver(r, t) {
    return Math.max(-6.65 - r, r - 6.65, 3.56 - t, t - 5.36);
  }
  function harbourSite(r, t) {
    let e = t < 0 ? 0 : 1, n = r * 2 + e;
    if (harbourSites[n]) return harbourSites[n];
    let i = harbourAngles[e], [s, a] = rim(i, r), o = t < 0 ? -0.78 : 0.94, l = t < 0 ? 0.626 : 0.341;
    return harbourSites[n] = [s, a, o, l];
  }
  function clearMargin(r, t, e) {
    let n = r === 0 ? trimTram(t, e) : r === 2 ? trimRiver(t, e) : 1 / 0;
    for (let i of [-1, 1]) {
      if (r === 0 && i === 1 || r === 3 && i === -1) continue;
      let [s, a, o, l] = harbourSite(r, i), c = (t - s) * o + (e - a) * l, h = (e - a) * o - (t - s) * l;
      n = Math.min(n, Math.max(-1.77 - c, c - 1.06, Math.abs(h) - 0.83));
    }
    return n;
  }
  export function groundHeight(r, t, e) {
    let n = Math.max(Math.abs(r) - 7.1, Math.abs(t) - 4.2);
    if (n < 0) return -0.013;
    let i = clamp(n / 0.78), s = i * i * (3 - 2 * i), a = 0.12 * cos(r * 0.84 - t * 1.16 + e) + 0.08 * cos(t * 1.93 + r * 0.81) + 0.07 * sin(r * 1.23 + t * 2.02);
    for (let [h, d, u, p, f] of hills[e]) a += u * Math.exp(-(((r - h) / p) ** 2) - ((t - d) / f) ** 2);
    let o = clamp((n - 1.16) / 1.35);
    a -= 0.3 * o + 0.34 * o * Math.max(0, sin(r * 0.61 + t * 1.41 + e));
    let l = e === 0 ? trimTram(r, t) : e === 2 ? trimRiver(r, t) : 1 / 0, c = clamp((l - 0.57) / 0.66);
    return -0.014 + s * a * c * c * (3 - 2 * c);
  }
  export function rim(r, t, e = 1) {
    let n = cos(r), i = sin(r), s = 1;
    for (let [h, d, u] of shelves[t]) {
      let p = Math.atan2(sin(r - h), cos(r - h));
      s += u * Math.exp(-((p / d) ** 2));
    }
    let a = 1 + 0.024 * sin(r * 11 + t * 1.21) + 0.018 * cos(r * 16 + t) + 0.011 * cos(r * 29 - t), o = 9.34 * Math.sign(n) * Math.abs(n) ** 0.7 * s * a, l = 6.96 * Math.sign(i) * Math.abs(i) ** 0.72 * s * a, c = Math.min(7.5 / (Math.abs(o) + 1e-5), 4.5 / (Math.abs(l) + 1e-5));
    return c > 1 && (o *= c, l *= c), [o * e, l * e];
  }
  export function harbourPoint(r, t) {
    let [e, n, i, s] = harbourSite(r, t), a = Math.max(0.23, groundHeight(e, n, r) + 0.22, groundHeight(e - i * 1.7, n - s * 1.7, r) + 0.16);
    return [e + i * 0.78, a, n + s * 0.78];
  }
  export function harbourBearing(r, t) {
    let e = harbourSite(r, t);
    return [e[2], e[3]];
  }
  function groundPoint(r, t, e) {
    let [n, i] = rim(r, e, t);
    return [n, groundHeight(n, i, e), i];
  }
  function cliffPoint(r, t, e) {
    let [n, i] = rim(r, e), s = (1 + 0.15 * cos(r * 4 + e * 0.8) + 0.11 * cos(r * 7 - e) + 0.05 * sin(r * 14 + e)) * sin(t * Math.PI), a = Math.max(0.028, (1 - Math.pow(t, 1.48)) * (0.98 + 0.32 * (s - sin(t * Math.PI)))), o = 0.042 * sin(t * Math.PI * 3.5 + 0.05) * Math.min(1, t * 7), l = offsets[e][0] * Math.pow(t, 1.45) + 0.68 * sin(r * 3 + e) * t * (1 - t), c = offsets[e][1] * Math.pow(t, 1.35) - 0.78 * cos(r * 5 + e) * t * (1 - t), h = groundHeight(n, i, e) * (1 - t) - t * (4.83 + 0.2 * e) - (0.38 * cos(r * 4 + e * 0.8) + 0.31 * sin(r * 7 + e) + 0.2 * cos(r * 11 + 1) + 0.27 * sin(r * 2 + e)) * sin(t * Math.PI);
    return [n * (a + o) + l, h, i * (a + o) + c];
  }
  function boulder(r, t, e, n, i, s, a) {
    let o = 7 + (s() * 3 | 0), l = s() * TAU, c = [], h = [], d = [(s() - 0.5) * 0.33, (s() - 0.5) * 0.23], u = linear(r.k.THREE, palette(a, s));
    for (let p = 0; p < o; p++) h.push([0.8 + s() * 0.23, (s() - 0.5) * 0.1]);
    for (let [p, f] of [[-0.52, 0.49], [-0.39, 0.83], [-0.15, 1], [0.16, 0.98], [0.39, 0.83], [0.49, 0.58]]) {
      let g = [];
      for (let m = 0; m < o; m++) {
        let v = m / o * TAU + l, [x, y] = h[m], _ = cos(v) * f * x, M = sin(v) * f * x;
        g.push(add(t, [e * (_ + p * d[0]), n * (p + _ * d[0] + M * d[1] + y), i * (M + p * d[1])]));
      }
      c.push(g);
    }
    for (let p = 0; p < o; p++) {
      let f = (p + 1) % o, g = lerp(u, linear(r.k.THREE, palette(a, s)), 0.17);
      for (let m = 0; m < c.length - 1; m++) {
        let v = 0.84 + m * 0.043 + 0.042 * sin(p * 7.5);
        r.quad(c[m][p], c[m + 1][p], c[m + 1][f], c[m][f], g, v);
      }
      r.triangle(c[5][p], add(t, [0, n * 0.514, 0]), c[5][f], g, 1.03), r.triangle(c[0][p], c[0][f], add(t, [0, -n * 0.54, 0]), g, 0.81);
    }
  }
  function thicket(r, t, e, n, i, s, a, o = 11) {
    let l = a() * 4294967296 >>> 0;
    for (let v = 0; v < 2 * o; v++) a();
    let c = random(l), h = linear(r.k.THREE, s), d = c() * TAU, u = o <= 6 ? 8 : o === 8 ? 10 : 12, p = 7, f = Math.min(e, i), g = (c() - 0.5) * 0.48, m = (c() - 0.5) * 0.24;
    for (let v = 0; v < u; v++) {
      let x = mix(-0.78, 0.93, (v + 0.3 + c() * 0.39) / u), y = d + v * 2.399963 + (c() - 0.5) * 0.56, _ = Math.sqrt(1 - x * x) * (0.84 + 0.18 * c()), M = [cos(y) * e * _, n * x * 0.48, sin(y) * i * _], b = y + (c() > 0.5 ? 0.62 : -0.62), P = n * (0.055 + 0.09 * c()), k = [M[0] * 0.19 + e * 0.12 * cos(b), -0.075 * n + M[1] * 0.24, M[2] * 0.21 + i * 0.14 * sin(b)];
      for (let O = 0; O < p; O++) {
        let V = (O + 0.42 + c() * 0.47) / p, Q = Math.sqrt(V), B = add(t, lerp(k, M, Q));
        B[0] += e * (c() - 0.5) * 0.11, B[1] += sin(V * Math.PI) * P + g * (B[0] - t[0]) * 0.23, B[2] += i * (c() - 0.5) * 0.13;
        let Z = y + (O % 2 ? 1 : -1) * (0.45 + (1 - Q) * 0.61 + c() * 0.53), K = f * (0.245 + 0.22 * c()) * (1.12 - 0.22 * V), tt = K * (0.19 + 0.13 * c()), ft = K * (m + 0.27 + 0.37 * c() - 0.57 * Q), At = add(B, [cos(Z) * K, ft, sin(Z) * K]), rt = lerp(B, At, 0.46 + c() * 0.12), kt = (c() - 0.5) * 1.3, Nt = [-sin(Z) * tt * cos(kt), tt * sin(kt), cos(Z) * tt * cos(kt)], It = add(rt, Nt), xt = sub(rt, Nt);
        It[1] -= tt * 0.09, xt[1] -= tt * 0.19;
        let yt = 0.56 + 0.2 * Q + 0.17 * (x + 0.8) / 1.73 + 0.18 * c(), Rt = 0.92 + c() * 0.15, Ct = [h[0] * Rt, h[1] * (0.97 + 0.07 * c()), h[2] * (1.02 - 0.11 * c())];
        r.triangle(B, It, At, Ct, yt), r.triangle(B, At, xt, Ct, yt * (0.85 + c() * 0.1));
      }
    }
  }
  function landmass(r, t, e, n, i) {
    let s = new Patch(r, "stone"), a = new Patch(r, "earth"), o = new Patch(r, "leaf"), l = 111, c = [];
    for (let m = 0; m <= 16; m++) {
      let v = mix(0.1, 1, m / 16);
      c.push(Array.from({ length: l }, (x, y) => groundPoint(y * TAU / l, v, e)));
    }
    let h = (m) => {
      let [v, , x] = m, y = clamp(0.53 + 0.23 * sin(v * 0.73 + x * 0.35 + e) + 0.17 * cos(x * 0.89 - v * 0.38) + 0.07 * sin(v * 2.4 + x * 2.64)), _ = clamp((Math.max(Math.abs(v) - 6, Math.abs(x) - 3.7) + 0.15) * 0.9), M = lerp(linear(r.THREE, n.loam[0]), linear(r.THREE, n.loam[2]), y), b = lerp(linear(r.THREE, n.turf[0]), linear(r.THREE, n.turf[2]), y);
      return lerp(M, b, clamp(0.37 + _ * 0.48 + 0.08 * sin(x * 0.7 + v * 0.45)));
    }, d = c.map((m) => m.map(h)), u = [0, -0.012, 0], p = h(u);
    for (let m = 0; m < c.length; m++) for (let v = 0; v < l; v++) {
      let x = (v + 1) % l;
      if (m === 0) a.shadedTriangle(u, c[m][x], c[m][v], p, d[m][x], d[m][v]);
      else {
        let y = c[m][v], _ = c[m - 1][v], M = c[m - 1][x], b = c[m][x], P = d[m][v], k = d[m - 1][v], O = d[m - 1][x], V = d[m][x];
        a.shadedTriangle(y, _, b, P, k, V), a.shadedTriangle(_, M, b, k, O, V);
      }
    }
    let f = Array.from({ length: l }, (m, v) => groundPoint(v * TAU / l, 1, e)), g = [0.035, 0.074, 0.124, 0.196, 0.294, 0.43, 0.54, 0.665, 0.78, 0.89, 0.965];
    for (let m = 0; m < g.length; m++) {
      let v = g[m], x = Array.from({ length: l }, (y, _) => {
        let M = TAU * _ / l, b = cliffPoint(M + 0.012 * sin(_ * 3.14 + m * 0.63) * sin(v * Math.PI), v, e), P = sin(_ * 27.7 + m * 42.2 + e) * Math.min(0.14, v * 0.65) * (1 - v);
        return b[0] += P, b[1] += 0.11 * sin(M * 13 + e + 0.61 * m) * sin(v * Math.PI), b[2] -= P * 0.67, b;
      });
      for (let y = 0; y < l; y++) {
        let _ = (y + 1) % l, M = TAU * y / l, b = 0.78 + 0.17 * (0.5 + 0.5 * sin(M * 6 + m * 0.49)) + 0.055 * i(), P = m === 0 ? o : m === 1 ? a : s, k = m === 0 ? palette(n.turf, i) : m === 1 ? palette(n.loam, i) : n.rock[Math.abs(Math.floor(1.6 + sin(M * 5.3 + e) * 1.1 + cos(m * 0.94 + M * 1.9))) % 4];
        P.quad(f[y], f[_], x[_], x[y], k, b);
      }
      f = x;
    }
    for (let m = 0; m < l; m++) s.triangle(f[m], f[(m + 1) % l], [offsets[e][0], -5.02 - e * 0.2, offsets[e][1]], n.rock[2], 0.82);
    for (let m = 0; m < 36; m++) {
      let v = TAU * i(), x = 0.14 + 0.78 * i(), y = 0.13 + 0.49 * i(), _ = (i() - 0.5) * 0.14, M;
      for (let b = 0; b <= 15; b++) {
        let P = b / 15, k = v + P * x, O = y + _ * P + 0.012 * sin(k * 8 + e) + 0.014 * cos(P * 6.1 + m), V = cliffPoint(k, O, e), Q = 0.01 + 0.032 * sin(Math.PI * P), B = [[V[0] + 0.1 * cos(k), V[1], V[2] + 0.1 * sin(k)], [V[0] + 0.095 * cos(k), V[1] - Q, V[2] + 0.095 * sin(k)]];
        M && s.quad(M[0], B[0], B[1], M[1], m % 3 ? "#aaa799" : "#555c52", 0.91), M = B;
      }
    }
    for (let m = 0; m < 105; m++) {
      let v = i() * TAU, x = 0.055 + i() * 0.79, y = cliffPoint(v, x, e), _ = 0.18 + i() ** 2 * 0.83;
      if (sin(v * 8 + e) < -0.28 && i() > 0.35) continue;
      let b = x > 0.56 ? 0.86 : 1;
      boulder(s, y, _ * (1.25 + i() * 0.69), _ * (0.6 + i() * 0.71) * b, _ * (1 + i() * 0.65), i, n.rock);
    }
    for (let m = 0; m < 16; m++) {
      let v = i() * TAU, x = 0.44 + i() * 0.47, y = cliffPoint(v, x, e);
      y[0] += cos(v) * (0.24 + 1.13 * i()), y[1] -= 0.4 + 0.63 * i(), y[2] += sin(v) * (0.24 + 0.92 * i());
      let _ = 0.095 + 0.27 * i() ** 2;
      boulder(s, y, _ * 1.29, _ * (0.86 + 0.56 * i()), _ * 0.95, i, n.rock);
    }
    a.emit(t), s.emit(t), o.emit(t);
  }
  function trailAndRuins(r, t, e, n, i) {
    let s = new Patch(r, "stone"), a = new Patch(r, "earth"), o = 1.02 + e * 0.15;
    for (let c = 0; c < 68; c++) {
      let h = o - 0.75 + 1.86 * c / 68, d = 0.88 + 0.028 * sin(h * 7 + e), u = groundPoint(h, d, e), p = groundPoint(h + 8e-3, d, e), f = norm(sub(p, u)), g = [-f[2], 0, f[0]], m = Math.hypot(p[0] - u[0], p[2] - u[2]);
      if (c % 17 === 10 || c % 17 === 11 || clearMargin(e, u[0], u[2]) < 0.35) continue;
      let v = Math.max(0.067, m * 1.62), x = u, y = [];
      for (let _ = 0; _ < 2; _++) {
        let M = (_ - 0.5) * 0.23, b = add(x, mul(g, M)), P = 0.108 + 0.025 * i();
        for (let [O, V] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          let Q = add(b, add(mul(f, O * v), mul(g, V * P)));
          Q[1] = groundHeight(Q[0], Q[2], e) + 0.024 + 0.011 * i(), y.push(Q);
        }
        let k = y.splice(0);
        s.quad(k[3], k[2], k[1], k[0], palette(["#b2a992", "#aba58d", "#c0b79e", "#989a82"], i), 0.95 + 0.05 * i());
      }
    }
    let l = 2.31 + e * 0.14;
    for (let c = 0; c < 3; c++) for (let h = 0; h < 10 - c * 2; h++) {
      let d = l + 0.033 * (h + c * 0.73), u = 0.978 - c * 2e-3, p = groundPoint(d, u, e);
      if (c > 0 && h === 5 || clearMargin(e, p[0], p[2]) < 0.42) continue;
      let f = add(p, [0, c * 0.142 + 0.032, 0]);
      boulder(s, f, 0.22 + 0.048 * i(), 0.17, 0.15 + 0.035 * i(), i, [n.rock[2], n.rock[0], "#9b9a87"]);
    }
    for (let c = 0; c < 8; c++) {
      let h = o + 0.14 * c, [d, u] = rim(h, e, 0.982);
      if (clearMargin(e, d, u) < 0.44) continue;
      let p = [d, groundHeight(d, u, e) - 0.014, u];
      boulder(a, p, 0.18 + i() * 0.3, 0.12 + i() * 0.2, 0.15 + i() * 0.22, i, n.loam);
    }
    s.emit(t), a.emit(t);
  }
  function groundCover(r, t, e, n, i) {
    let s = new Patch(r, "leaf"), a = new Patch(r, "stone"), o = new Patch(r, "wood"), l = new Patch(r, "leaf");
    for (let d = 0; d < 1040; d++) {
      let u = TAU * i(), p = 0.77 + 0.238 * i(), [f, g] = rim(u, e, p);
      if (Math.abs(f) < 7.07 && Math.abs(g) < 4.21 || clearMargin(e, f, g) < 0.58) continue;
      let m = sin(u * 9 + e) + 0.6 * cos(u * 13 - e);
      if (m < -0.65 && i() > 0.23 || u > 0.13 + e * 0.15 && u < 2.18 + e * 0.15 && Math.abs(p - (0.88 + 0.028 * sin(u * 7 + e))) < 0.039) continue;
      let v = 0.17 + 0.31 * i(), x = i() * TAU, y = 4 + (i() * 7 | 0), _ = palette(n.turf, i);
      for (let M = 0; M < y; M++) {
        let b = x + M * 2.38 + 0.22 * i(), P = f + 0.19 * (i() - 0.5), k = g + 0.19 * (i() - 0.5), O = [P, groundHeight(P, k, e), k], V = v * (0.45 + 0.97 * i()), Q = V * (0.2 + 0.66 * i()), B = V * (0.066 + 0.11 * i()), Z = add(O, [cos(b) * Q * 0.28, V * 0.6, sin(b) * Q * 0.28]), K = add(O, [-sin(b) * B, 0, cos(b) * B]), tt = add(O, [cos(b) * Q, V, sin(b) * Q]), ft = add(Z, [-sin(b) * B * 0.47, 0, cos(b) * B * 0.47]);
        s.quad(O, Z, ft, K, _, 0.91 + 0.16 * i()), s.triangle(ft, Z, tt, _, 1.07);
      }
      if (m > 0.95 && i() < 0.23) for (let M = 0; M < 4; M++) {
        let b = i() * TAU, P = f + (i() - 0.5) * 0.23, k = g + (i() - 0.5) * 0.2, O = 0.17 + i() * 0.13, V = [P, groundHeight(P, k, e), k], Q = add(V, [0.05 * cos(b), O, 0.05 * sin(b)]);
        stem(o, [V, Q], [8e-3, 6e-3], 3, "#687750");
        for (let B = 0; B < 5; B++) leaf(l, Q, b + B * TAU / 5, 0.027 + i() * 0.018, 0.013, 0.015, n.blossom, 1.04);
      }
    }
    for (let d = 0; d < 54; d++) {
      let u = TAU * i(), p = 0.94 + 0.052 * i(), f = groundPoint(u, p, e);
      if (!(clearMargin(e, f[0], f[2]) < 0.69)) if (d % 3 === 0) {
        let g = 0.17 + i() ** 2 * 0.63;
        boulder(a, f, g * 1.28, g * 0.73, g, i, n.rock);
      } else {
        let g = 0.27 + i() * 0.34;
        for (let m = 0; m < 5; m++) {
          let v = TAU * m / 5 + i() * 0.5, x = add(f, [cos(v) * g, g * (0.63 + 0.48 * i()), sin(v) * g]);
          for (let y = 0; y < 6; y++) {
            let _ = (y + 0.5) / 6, M = lerp(f, x, _), b = g * 0.22 * (1 - _ * 0.7);
            M[1] += sin(_ * Math.PI) * g * 0.11;
            for (let P of [-1, 1]) leaf(s, M, v + P * (0.72 + 0.43 * (1 - _)), b, b * 0.16, b * 0.23, n.turf[(m + y) % 4], 1);
          }
        }
      }
    }
    let c = [[[-0.08, 0.91, 14], [1.2, 0.93, 6], [1.97, 0.91, 15], [2.82, 0.9, 18], [4.02, 0.93, 13], [5.38, 0.94, 8]], [[0.31, 0.91, 15], [1.79, 0.94, 9], [2.43, 0.91, 15], [3.12, 0.94, 13], [4, 0.94, 16], [5.32, 0.93, 7]], [[0.13, 0.92, 12], [0.71, 0.93, 9], [1.66, 0.93, 8], [2.59, 0.93, 17], [3.48, 0.94, 8], [4.85, 0.91, 12]], [[-0.18, 0.94, 13], [0.8, 0.93, 12], [1.88, 0.95, 8], [2.8, 0.94, 18], [3.86, 0.94, 14], [4.87, 0.92, 11]]][e], h = ["#385e42", "#496947", "#668151", "#70884e", "#718358", "#597749", "#789255", "#84955f"];
    for (let [d, u, p] of c) for (let f = 0; f < p; f++) {
      let g = d + (i() - 0.5) * 0.65, m = u + (i() - 0.5) * 0.132, [v, x] = rim(g, e, m);
      if (Math.abs(v) < 7.15 && Math.abs(x) < 4.24 || clearMargin(e, v, x) < 0.94) continue;
      let y = 0.24 + i() ** 0.85 * 0.58, _ = y * (0.7 + 0.35 * i()), M = [v, groundHeight(v, x, e), x], b = h[(Math.abs(Math.floor(g * 1.7)) + Math.floor(i() * 4)) % h.length];
      thicket(s, add(M, [0, y * 0.43, 0]), _, y, _ * (0.7 + i() * 0.34), b, i, 9);
      let P = i() * TAU;
      for (let k = 0; k < 3; k++) {
        let O = P + TAU * k / 3, V = add(M, [cos(O) * _ * 0.5, y * (0.3 + 0.18 * i()), sin(O) * _ * 0.49]), Q = 0.29 + 0.23 * i();
        thicket(s, V, _ * Q, y * (0.49 + 0.16 * i()), _ * Q, b, i, 6);
        let B = 0.097 + i() * 0.14, Z = add(V, [cos(O) * _ * Q * 0.86, y * 0.25, sin(O) * _ * Q * 0.82]);
        leaf(s, Z, O + 0.4, B, 0.07 + i() * 0.08, B * 0.33, n.turf[k % 4], 1.03), leaf(s, Z, O - 0.9, B, 0.02 - i() * 0.03, B * 0.28, n.turf[(k + 1) % 4], 1.1);
      }
    }
    for (let d = 0; d < 19; d++) {
      let u = [0.16, 1.8, 2.5, 4.41][d % 4] + (i() - 0.5) * 0.68 + e * 0.1, p = 0.12 + i() * 0.34, f = (i() - 0.5) * 0.18, g = [], m = [], v = 0.022 + i() * 0.057;
      for (let x = 0; x <= 9; x++) {
        let y = x / 9, _ = u + f * y + 0.032 * sin(y * 7 + d) * sin(Math.PI * y), M = 8e-3 + p * y, b = cliffPoint(_, M, e);
        if (b[0] += cos(_) * 0.1, b[2] += sin(_) * 0.1, g.push(b), m.push(v * (1 - y) ** 0.61 + 4e-3), x > 0 && x < 8) {
          let P = (i() - 0.5) * 0.092, k = [];
          for (let O = 0; O < 3; O++) {
            let V = cliffPoint(_ + O * P * 0.5, M + 0.024 * O, e);
            V[0] += cos(_) * 0.125, V[2] += sin(_) * 0.125, k.push(V), d % 3 !== 1 && leaf(s, V, _ + P + (O % 2 ? 1 : -1) * 0.6, 0.075 + 0.1 * i(), -0.045 - i() * 0.085, 0.043, n.turf[(d + O) % 4], 0.96);
          }
          stem(o, k, [v * 0.29, v * 0.13, 2e-3], 4, n.bark[d % 3]);
        }
      }
      stem(o, g, m, 6, n.bark[d % 3], 0.12);
    }
    a.emit(t), o.emit(t), s.emit(t), l.emit(t);
  }
  export function buildTerrain(r, t) {
    let e = new r.THREE.Group();
    r.group.add(e);
    let n = palettes[t], i = random(61943 + t * 796891);
    landmass(r, e, t, n, i), trailAndRuins(r, e, t, n, i), groundCover(r, e, t, n, i);
    for (let [s, a, o, l] of edgeTrees[t]) buildTree(r, e, s, groundHeight(s, a, t), a, o, l);
    return e;
  }
  var TAU, sin, cos, clamp, mix, add, sub, mul, cross, norm, lerp, palettes, colorCache, Patch, leafPalettes, hills, shelves, offsets, harbourAngles, harbourSites, edgeTrees;

    TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (r, t = 0, e = 1) => Math.max(t, Math.min(r, e)), mix = (r, t, e) => r + (t - r) * e, add = (r, t) => [r[0] + t[0], r[1] + t[1], r[2] + t[2]], sub = (r, t) => [r[0] - t[0], r[1] - t[1], r[2] - t[2]], mul = (r, t) => [r[0] * t, r[1] * t, r[2] * t], cross = (r, t) => [r[1] * t[2] - r[2] * t[1], r[2] * t[0] - r[0] * t[2], r[0] * t[1] - r[1] * t[0]], norm = (r) => mul(r, 1 / (Math.hypot(...r) || 1)), lerp = (r, t, e) => r.map((n, i) => mix(n, t[i], e));
    palettes = [{ rock: ["#7f8177", "#727c73", "#95988b", "#666f69"], loam: ["#89856a", "#a29c77", "#777a59"], turf: ["#69774c", "#7c895b", "#536b47", "#90965d"], bark: ["#73684e", "#665940", "#918269"], blossom: "#d3c288" }, { rock: ["#8b8375", "#88887d", "#9b9788", "#6c726a"], loam: ["#ac9a74", "#96865f", "#a79871"], turf: ["#8d9361", "#7e8956", "#8b9365", "#a1a16c"], bark: ["#7e7054", "#6a5b43", "#98856b"], blossom: "#bf8d57" }, { rock: ["#737c7d", "#808b88", "#617373", "#90938a"], loam: ["#909079", "#8b8e73", "#79846a"], turf: ["#73846b", "#7a8f72", "#61775b", "#8d9a77"], bark: ["#736e5a", "#686552", "#948b75"], blossom: "#a4b3a0" }, { rock: ["#8e897b", "#858478", "#a09987", "#77766e"], loam: ["#998b67", "#a89874", "#a39a7b"], turf: ["#879362", "#7c8058", "#6d7953", "#9b9c70"], bark: ["#786c50", "#706249", "#968568"], blossom: "#caa492" }], colorCache = new Map();
    Patch = class {
      constructor(t, e) {
        this.k = t, this.surface = e, this.positions = [], this.colors = [];
      }
      triangle(t, e, n, i, s = 1) {
        this.positions.push(...t, ...e, ...n);
        let a = typeof i == "string" ? linear(this.k.THREE, i) : i;
        for (let o = 0; o < 3; o++) this.colors.push(a[0] * s, a[1] * s, a[2] * s);
      }
      shadedTriangle(t, e, n, i, s, a) {
        this.positions.push(...t, ...e, ...n), this.colors.push(...i, ...s, ...a);
      }
      quad(t, e, n, i, s, a = 1) {
        this.triangle(t, e, i, s, a), this.triangle(e, n, i, s, a);
      }
      emit(t) {
        if (!this.positions.length) return;
        let e = this.k.THREE, n = new e.BufferGeometry();
        if (n.setAttribute("position", new e.Float32BufferAttribute(this.positions, 3)), n.setAttribute("color", new e.Float32BufferAttribute(this.colors, 3)), n.computeVertexNormals(), this.surface === "stone" || this.surface === "earth" || this.surface === "leaf") {
          let a = n.attributes.normal.array, o = new Map(), l = new Array(a.length / 3);
          for (let c = 0; c < a.length; c += 3) {
            let h = Math.round(this.positions[c] * 6900) + "," + Math.round(this.positions[c + 1] * 6900) + "," + Math.round(this.positions[c + 2] * 6900);
            l[c / 3] = h;
            let d = o.get(h) || [0, 0, 0];
            for (let u = 0; u < 3; u++) d[u] += a[c + u];
            o.set(h, d);
          }
          for (let [c, h] of o) o.set(c, norm(h));
          for (let c = 0; c < a.length; c += 3) {
            let h = [a[c], a[c + 1], a[c + 2]], d = o.get(l[c / 3]);
            h[0] * d[0] + h[1] * d[1] + h[2] * d[2] < 0.37 || a.set(norm(lerp(h, d, this.surface === "leaf" ? 0.49 : 0.71)), c);
          }
        }
        n.userData.surface = this.surface;
        let i = new e.MeshStandardMaterial({ vertexColors: true, roughness: this.surface === "leaf" ? 0.87 : 0.95, side: e.DoubleSide });
        i.userData.surface = this.surface;
        let s = this.k.mesh(t, n, i);
        return s.castShadow = s.receiveShadow = true, s;
      }
    };
    leafPalettes = { broad: ["#587147", "#69814f", "#83935a", "#92a466", "#789251", "#5c7950", "#a0aa6a"], olive: ["#56694d", "#7f906b", "#819078", "#90a17b", "#9ba785", "#647959"], pine: ["#496853", "#54755c", "#6f8769", "#617f61", "#7a8d6e"], autumn: ["#8b784b", "#9c8752", "#b19b5c", "#a29154", "#7e7b47"] };
    hills = [[[-7.7, 2.2, 1.17, 2, 1.75], [4.1, -5.45, 1.48, 3.1, 1.8], [-5.1, 5.42, 0.74, 2, 1], [6.93, 4.67, 0.61, 1.6, 1.3]], [[-5.8, -5.15, 1.23, 2.9, 1.7], [8.24, 1.2, 0.89, 1.5, 2.5], [3.3, 5.03, 0.7, 2, 1.6], [-7.7, 4.7, 0.85, 1.7, 1.3]], [[-7.8, 2.69, 1.18, 1.9, 2.9], [3.72, -5.22, 1.41, 2.5, 1.9], [6.45, 4.92, 0.79, 1.6, 1.8], [-2.1, 5.59, 0.46, 1.8, 1.5]], [[-6, -5.6, 1.56, 2.9, 1.6], [7.42, -3.5, 1.01, 1.75, 2.6], [-6.72, 4.39, 0.81, 1.9, 1.72], [3.39, 5.19, 0.52, 2.42, 0.99]]], shelves = [[[0.31, 0.3, -0.12], [1.89, 0.27, 0.23], [3.49, 0.47, -0.16], [4.72, 0.37, 0.13], [0.92, 0.21, -0.12]], [[0.25, 0.42, 0.18], [1.38, 0.38, -0.22], [2.57, 0.42, 0.17], [4.8, 0.33, -0.11]], [[0.46, 0.36, -0.17], [2.16, 0.56, 0.2], [3.6, 0.35, -0.19], [5.39, 0.44, 0.13]], [[0.83, 0.35, 0.21], [1.72, 0.28, -0.18], [3.4, 0.46, 0.16], [4.52, 0.29, -0.12]]], offsets = [[-2.9, 0.7], [2.4, -1.6], [-2.75, -1.25], [2.48, 1.42]];
    harbourAngles = [1.78, 0.52], harbourSites = [];
    edgeTrees = [[[-7.9, 1.7, 2.15, "broad"], [-6.7, -4.95, 3.12, "broad"], [6.78, -4.92, 2.57, "olive"], [-5.25, -5.4, 2.59, "pine"]], [[-7.98, -2.69, 2.39, "olive"], [6.92, -4.52, 2.63, "broad"], [-5.62, -4.96, 2.97, "pine"]], [[-7.68, -2.78, 2.55, "pine"], [7.62, -2.52, 2.08, "broad"], [-5.4, -4.9, 1.94, "pine"], [-4.18, -5.46, 2.54, "pine"]], [[-8, -2.65, 2.68, "broad"], [-7.37, -3.82, 2.08, "olive"], [7.35, -3.48, 2.65, "broad"], [-5.46, -5.2, 2.68, "pine"]]];
