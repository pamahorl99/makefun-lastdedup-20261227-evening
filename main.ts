import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + name);
const len = buf.length;

// Open-addressing table, two Int32 slots per entry: [dest + 1, hash].
// dest is where the kept copy sits in the compacted tail of buf, so the
// bytes it points at never move again.
let size = 1024;
while (size < len / 6) size <<= 1;
let mask = size - 1;
let shift = 32 - Math.log2(size);
let table = new Int32Array(size * 2);
let count = 0;

let writePos = len; // kept lines occupy buf[writePos..len]
let end = len; // current line is buf[start..end], LF included at end - 1
// Base-257 polynomial over the line's bytes, last byte first. For lines of
// at most 3 bytes it never overflows and is injective, so a hash match at
// that length (with the LF check below) already proves the bytes equal.
let h = 0;

for (let i = len - 2; i >= -1; i--) {
  const c = i >= 0 ? buf[i] : 10;
  if (c !== 10) {
    h = Math.imul(h, 257) + c;
    continue;
  }
  const start = i + 1;
  const lineLen = end - 1 - start;
  const hash = Math.imul(h ^ lineLen, 0x9e3779b1);
  h = 0;

  let idx = (hash >>> shift) << 1;
  let inserted = false;
  for (;;) {
    const destPlus = table[idx];
    if (destPlus === 0) {
      // First sighting from the end: this is the last occurrence, keep it.
      const dest = writePos - lineLen - 1;
      if (dest !== start) {
        if (lineLen < 32) {
          // dest >= start, so copy backwards like memmove.
          for (let j = lineLen; j >= 0; j--) buf[dest + j] = buf[start + j];
        } else {
          buf.copyWithin(dest, start, end);
        }
      }
      writePos = dest;
      table[idx] = dest + 1;
      table[idx + 1] = hash;
      count++;
      inserted = true;
      break;
    }
    if (table[idx + 1] === hash) {
      const dest = destPlus - 1;
      // Equal iff the candidate has these exact bytes followed by LF.
      if (dest + lineLen < len && buf[dest + lineLen] === 10) {
        let equal = true;
        if (lineLen <= 3) {
          // Injective hash at this length; the LF check pinned the length.
        } else if (lineLen > 48) {
          equal = buf.compare(buf, dest, dest + lineLen, start, start + lineLen) === 0;
        } else {
          for (let j = 0; j < lineLen; j++) {
            if (buf[dest + j] !== buf[start + j]) { equal = false; break; }
          }
        }
        if (equal) break;
      }
    }
    idx = (idx + 2) & (mask * 2 + 1);
  }

  if (inserted && count * 4 > size * 3) {
    // Grow and rehash from the stored hashes; dests stay valid.
    const old = table;
    size <<= 1;
    mask = size - 1;
    shift--;
    table = new Int32Array(size * 2);
    for (let k = 0; k < old.length; k += 2) {
      const destPlus = old[k];
      if (destPlus === 0) continue;
      const oh = old[k + 1];
      let nidx = (oh >>> shift) << 1;
      while (table[nidx] !== 0) nidx = (nidx + 2) & (mask * 2 + 1);
      table[nidx] = destPlus;
      table[nidx + 1] = oh;
    }
  }
  end = i + 1;
}

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(outDir + '/' + outName, buf.subarray(writePos));
