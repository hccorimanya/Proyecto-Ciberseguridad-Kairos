// SHA-256 en JavaScript puro (sin librerías ni conexión). Se usa en el Caso 2 para
// demostrar el almacenamiento de contraseñas con hash y sal, y la verificación de
// integridad. Funciona igual abriendo el archivo local o desde GitHub Pages.
const SHA256_K = (function () {
  const k = [];
  let n = 2;
  while (k.length < 64) {
    let primo = true;
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) {
        primo = false;
        break;
      }
    }
    if (primo) k.push(Math.floor((Math.cbrt(n) % 1) * 4294967296) >>> 0);
    n++;
  }
  return k;
})();

function sha256Hex(texto) {
  const bytes = new TextEncoder().encode(String(texto));
  const largoBits = bytes.length * 8;
  const total = (((bytes.length + 9 + 63) >> 6) << 6);
  const m = new Uint8Array(total);
  m.set(bytes);
  m[bytes.length] = 0x80;
  const vista = new DataView(m.buffer);
  vista.setUint32(total - 8, Math.floor(largoBits / 4294967296));
  vista.setUint32(total - 4, largoBits >>> 0);

  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
  ];
  const w = new Uint32Array(64);
  const rotd = (x, n) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < total; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = vista.getUint32(i + t * 4);
    for (let t = 16; t < 64; t++) {
      const s0 = rotd(w[t - 15], 7) ^ rotd(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = rotd(w[t - 2], 17) ^ rotd(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let t = 0; t < 64; t++) {
      const S1 = rotd(e, 6) ^ rotd(e, 11) ^ rotd(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + SHA256_K[t] + w[t]) >>> 0;
      const S0 = rotd(a, 2) ^ rotd(a, 13) ^ rotd(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }
  return h.map((x) => x.toString(16).padStart(8, "0")).join("");
}

function generarSal() {
  const a = new Uint8Array(8);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(a);
  } else {
    for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(a, (x) => x.toString(16).padStart(2, "0")).join("");
}
