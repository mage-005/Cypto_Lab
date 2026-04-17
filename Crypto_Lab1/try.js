document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

function res(id, text, type) {
  const el = document.getElementById('r-' + id);
  el.textContent = text;
  el.className = 'result' + (type ? ' ' + type : '');
}

function doShift(enc) {
  const txt = document.getElementById('s-txt').value.toUpperCase();
  const k = ((parseInt(document.getElementById('s-key').value) || 0) % 26 + 26) % 26;
  const shift = enc ? k : (26 - k) % 26;
  const out = txt.replace(/[A-Z]/g, c =>
    String.fromCharCode((c.charCodeAt(0) - 65 + shift) % 26 + 65)
  );
  res('shift', (enc ? 'Encrypted: ' : 'Decrypted: ') + out, 'success');
}

document.getElementById('shift-enc').addEventListener('click', () => doShift(true));
document.getElementById('shift-dec').addEventListener('click', () => doShift(false));


function doVigenere(enc) {
  const txt = document.getElementById('v-txt').value.toUpperCase().replace(/[^A-Z]/g, '');
  const key = document.getElementById('v-key').value.toUpperCase().replace(/[^A-Z]/g, '');
  if (!key) { res('vigenere', 'Please enter a keyword.', 'error'); return; }
  let out = '', j = 0;
  for (const c of txt) {
    const k = key[j % key.length].charCodeAt(0) - 65;
    const shift = enc ? k : (26 - k) % 26;
    out += String.fromCharCode((c.charCodeAt(0) - 65 + shift) % 26 + 65);
    j++;
  }
  res('vigenere', (enc ? 'Encrypted: ' : 'Decrypted: ') + out, 'success');
}

document.getElementById('vig-enc').addEventListener('click', () => doVigenere(true));
document.getElementById('vig-dec').addEventListener('click', () => doVigenere(false));


function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

document.getElementById('hill-enc').addEventListener('click', () => {
  const txt = document.getElementById('h-txt').value.toUpperCase().replace(/[^A-Z]/g, '');
  const keyStr = document.getElementById('h-key').value || '3,3,2,5';
  const k = keyStr.split(',').map(Number);
  if (k.length !== 4 || k.some(isNaN)) {
    res('hill', 'Enter exactly 4 numbers separated by commas.', 'error'); return;
  }
  const [a, b, c, d] = k;
  const det = ((a * d - b * c) % 26 + 26) % 26;
  if (gcd(det, 26) !== 1) {
    res('hill', `Key matrix det=${a*d - b*c} is not invertible mod 26 (gcd(${det},26)=${gcd(det,26)}). Try 3,3,2,5.`, 'error');
    return;
  }
  const padded = txt.length % 2 === 0 ? txt : txt + 'X';
  let out = '';
  for (let i = 0; i < padded.length; i += 2) {
    const p = padded.charCodeAt(i) - 65;
    const q = padded.charCodeAt(i + 1) - 65;
    out += String.fromCharCode(((a * p + b * q) % 26 + 26) % 26 + 65);
    out += String.fromCharCode(((c * p + d * q) % 26 + 26) % 26 + 65);
  }
  res('hill', `Encrypted: ${out}\n\nKey matrix: [[${a},${b}],[${c},${d}]]\nDet mod 26 = ${det}`, 'success');
});


document.getElementById('play-enc').addEventListener('click', () => {
  const raw = document.getElementById('p-txt').value.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
  const keyRaw = document.getElementById('p-key').value.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
  if (!raw || !keyRaw) { res('playfair', 'Enter both plaintext and keyword.', 'error'); return; }

  const seen = new Set();
  const grid = [];
  for (const c of keyRaw + 'ABCDEFGHIKLMNOPQRSTUVWXYZ') {
    if (!seen.has(c)) { seen.add(c); grid.push(c); }
  }
  const pos = {};
  grid.forEach((c, i) => pos[c] = [Math.floor(i / 5), i % 5]);

  let txt = '';
  for (let i = 0; i < raw.length; i++) {
    txt += raw[i];
    if (i + 1 < raw.length && raw[i] === raw[i + 1]) txt += 'X';
  }
  if (txt.length % 2 !== 0) txt += 'X';

  let out = '';
  for (let i = 0; i < txt.length; i += 2) {
    const [r1, c1] = pos[txt[i]], [r2, c2] = pos[txt[i + 1]];
    if (r1 === r2) {
      out += grid[r1 * 5 + (c1 + 1) % 5] + grid[r2 * 5 + (c2 + 1) % 5];
    } else if (c1 === c2) {
      out += grid[((r1 + 1) % 5) * 5 + c1] + grid[((r2 + 1) % 5) * 5 + c2];
    } else {
      out += grid[r1 * 5 + c2] + grid[r2 * 5 + c1];
    }
  }
  const gridDisp = Array.from({ length: 5 }, (_, r) => grid.slice(r * 5, (r + 1) * 5).join('  ')).join('\n');
  res('playfair', `Encrypted: ${out}\n\nPlayfair grid:\n${gridDisp}`, 'success');
});


document.getElementById('gcd-run').addEventListener('click', () => {
  let a = Math.abs(parseInt(document.getElementById('g-a').value));
  let b = Math.abs(parseInt(document.getElementById('g-b').value));
  if (isNaN(a) || isNaN(b)) { res('gcd', 'Enter valid integers.', 'error'); return; }
  const steps = [`GCD(${a}, ${b})`];
  let x = a, y = b;
  while (y !== 0) {
    const r = x % y;
    steps.push(`${x} = ${y} × ${Math.floor(x / y)} + ${r}`);
    x = y; y = r;
  }
  steps.push(`\nGCD = ${x}`);
  res('gcd', steps.join('\n'), 'success');
});


function modpow(base, exp, mod) {
  let result = 1n;
  let b = BigInt(base) % BigInt(mod);
  let e = BigInt(exp), m = BigInt(mod);
  while (e > 0n) {
    if (e % 2n === 1n) result = result * b % m;
    e >>= 1n;
    b = b * b % m;
  }
  return Number(result);
}

document.getElementById('rabin-run').addEventListener('click', () => {
  const n = parseInt(document.getElementById('mr-num').value);
  const rounds = parseInt(document.getElementById('mr-rounds').value) || 10;
  if (isNaN(n) || n < 2) { res('rabin', 'Enter an integer ≥ 2.', 'error'); return; }
  if (n === 2 || n === 3) { res('rabin', `${n} is prime.`, 'success'); return; }
  if (n % 2 === 0) { res('rabin', `${n} is composite (even).`); return; }

  let d = n - 1, r = 0;
  while (d % 2 === 0) { d >>= 1; r++; }

  function isWitness(a) {
    let x = modpow(a, d, n);
    if (x === 1 || x === n - 1) return false;
    for (let i = 0; i < r - 1; i++) {
      x = modpow(x, 2, n);
      if (x === n - 1) return false;
    }
    return true;
  }

  const bases = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37].slice(0, rounds).filter(b => b < n);
  const isComposite = bases.some(isWitness);
  res(
    'rabin',
    isComposite
      ? `${n} is composite.`
      : `${n} is probably prime.\n(Passed ${bases.length} rounds with bases: ${bases.join(', ')})`,
    isComposite ? '' : 'success'
  );
});

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function modInverse(a, m) {
  let [old_r, r, old_s, s] = [BigInt(a), BigInt(m), 1n, 0n];
  while (r > 0n) {
    const q = old_r / r;
    [old_r, r] = [r, old_r - q * r];
    [old_s, s] = [s, old_s - q * s];
  }
  return Number(((old_s % BigInt(m)) + BigInt(m)) % BigInt(m));
}

document.getElementById('rsa-run').addEventListener('click', () => {
  const p = parseInt(document.getElementById('rsa-p').value);
  const q = parseInt(document.getElementById('rsa-q').value);
  const m = parseInt(document.getElementById('rsa-m').value);
  if (!isPrime(p) || !isPrime(q)) { res('rsa', 'p and q must both be prime numbers.', 'error'); return; }
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  if (m >= n) { res('rsa', `Message must be less than n = ${n}.`, 'error'); return; }

  let e = 2;
  while (e < phi && gcd(e, phi) !== 1) e++;

  const d = modInverse(e, phi);
  const c = modpow(m, e, n);
  const dec = modpow(c, d, n);

  res('rsa',
    `Key generation:\n  p = ${p},  q = ${q}\n  n = p × q = ${n}\n  φ(n) = (p-1)(q-1) = ${phi}\n  Public key:  e = ${e}\n  Private key: d = ${d}\n\nEncrypt:  m = ${m}  →  c = m^e mod n = ${c}\nDecrypt:  c = ${c}  →  m = c^d mod n = ${dec}`,
    'success'
  );
});

document.getElementById('dh-run').addEventListener('click', () => {
  const p = parseInt(document.getElementById('dh-p').value);
  const g = parseInt(document.getElementById('dh-g').value);
  const a = parseInt(document.getElementById('dh-a').value);
  const b = parseInt(document.getElementById('dh-b').value);

  const A = modpow(g, a, p);
  const B = modpow(g, b, p);
  const sA = modpow(B, a, p);
  const sB = modpow(A, b, p);

  res('dh',
    `Shared parameters:  p = ${p},  g = ${g}\n\nAlice's secret: a = ${a}\nBob's secret:   b = ${b}\n\nAlice sends:  A = g^a mod p = ${g}^${a} mod ${p} = ${A}\nBob sends:    B = g^b mod p = ${g}^${b} mod ${p} = ${B}\n\nAlice computes: B^a mod p = ${B}^${a} mod ${p} = ${sA}\nBob computes:   A^b mod p = ${A}^${b} mod ${p} = ${sB}\n\nShared secret: ${sA === sB ? sA + '  ✓ Both sides match!' : 'Mismatch — check your inputs'}`,
    'success'
  );
});

document.getElementById('aes-run').addEventListener('click', async () => {
  const fmt = document.getElementById('aes-fmt').value;
  const key = await window.crypto.subtle.generateKey(
    { name: 'AES-CBC', length: 256 }, true, ['encrypt', 'decrypt']
  );
  const raw = new Uint8Array(await window.crypto.subtle.exportKey('raw', key));
  let out;
  if (fmt === 'hex') {
    out = Array.from(raw).map(b => b.toString(16).padStart(2, '0')).join('');
  } else {
    out = btoa(String.fromCharCode(...raw));
  }
  res('aes', `AES-256 key (${fmt === 'hex' ? 'Hexadecimal' : 'Base64'}):\n${out}\n\nKey length: 256 bits`, 'success');
});


function doDES(enc) {
  const txt = document.getElementById('des-txt').value.padEnd(8).slice(0, 8);
  const key = document.getElementById('des-key').value.padEnd(8).slice(0, 8);
  const textBytes = Array.from(txt).map(c => c.charCodeAt(0));
  const keyBytes = Array.from(key).map(c => c.charCodeAt(0));
  const rounds = 16;
  let state = [...textBytes];

  for (let r = 0; r < rounds; r++) {
    const rk = keyBytes.map(b => (b + r * 7) & 0xFF);
    state = state.map((b, i) =>
      enc
        ? ((b ^ rk[i % 8]) + r * 3) & 0xFF
        : ((b - r * 3 + 256) ^ rk[i % 8]) & 0xFF
    );
  }

  const hexOut = state.map(b => b.toString(16).padStart(2, '0')).join(' ');
  res('des',
    `Input block: "${txt}"\nKey:         "${key}"\n\n${enc ? 'Encrypted' : 'Decrypted'} (hex): ${hexOut}\n\n⚠ Educational simulation only — not real DES.`,
    'success'
  );
}

document.getElementById('des-enc').addEventListener('click', () => doDES(true));
document.getElementById('des-dec').addEventListener('click', () => doDES(false));


document.getElementById('hash-run').addEventListener('click', async () => {
  const txt = document.getElementById('hash-txt').value;
  if (!txt) { res('hash', 'Enter some text to hash.', 'error'); return; }
  const encoded = new TextEncoder().encode(txt);
  const hashBuf = await crypto.subtle.digest('SHA-256', encoded);
  const hex = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
  res('hash', `Input length: ${txt.length} characters\n\nSHA-256:\n${hex}`, 'success');
});

document.getElementById('cmac-run').addEventListener('click', async () => {
  const msg = document.getElementById('cmac-msg').value;
  const keyHex = document.getElementById('cmac-key').value.replace(/\s/g, '');
  if (keyHex.length !== 32 || !/^[0-9a-fA-F]+$/.test(keyHex)) {
    res('cmac', 'Key must be exactly 32 hex characters (128 bits).\nExample: 00112233445566778899aabbccddeeff', 'error');
    return;
  }
  const keyBytes = new Uint8Array(keyHex.match(/.{2}/g).map(h => parseInt(h, 16)));
  const msgBytes = new TextEncoder().encode(msg);
  const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['encrypt']);
  const iv = new Uint8Array(16);
  const blockCount = Math.ceil((msgBytes.length || 1) / 16);
  const padded = new Uint8Array(blockCount * 16);
  padded.set(msgBytes);
  padded[msgBytes.length] = 0x80;
  const enc = await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, cryptoKey, padded);
  const mac = Array.from(new Uint8Array(enc).slice(-16)).map(b => b.toString(16).padStart(2, '0')).join('');
  res('cmac', `Message: "${msg}"\nKey (hex): ${keyHex}\n\nCMAC-AES-128 tag:\n${mac}`, 'success');
});
