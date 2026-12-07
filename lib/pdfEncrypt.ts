import crypto from "crypto";

const PDF_PADDING = Buffer.from([
  0x28, 0xbf, 0x4e, 0x5e, 0x4e, 0x75, 0x8a, 0x41,
  0x64, 0x00, 0x4e, 0x56, 0xff, 0xfa, 0x01, 0x08,
  0x2e, 0x2e, 0x00, 0xb6, 0xd0, 0x68, 0x3e, 0x80,
  0x2f, 0x0c, 0xa9, 0xfe, 0x64, 0x53, 0x69, 0x7a,
]);

function md5(buf: Buffer): Buffer {
  return crypto.createHash("md5").update(buf).digest();
}

function rc4(key: Buffer, data: Buffer): Buffer {
  const s = new Uint8Array(256);
  for (let i = 0; i < 256; i++) s[i] = i;
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + s[i] + key[i % key.length]) & 0xff;
    const tmp = s[i];
    s[i] = s[j];
    s[j] = tmp;
  }
  const out = Buffer.allocUnsafe(data.length);
  let i = 0;
  j = 0;
  for (let k = 0; k < data.length; k++) {
    i = (i + 1) & 0xff;
    j = (j + s[i]) & 0xff;
    const tmp = s[i];
    s[i] = s[j];
    s[j] = tmp;
    out[k] = data[k] ^ s[(s[i] + s[j]) & 0xff];
  }
  return out;
}

function padPassword(pwd: string): Buffer {
  const raw = Buffer.from(pwd, "latin1");
  if (raw.length >= 32) return raw.subarray(0, 32);
  return Buffer.concat([raw, PDF_PADDING.subarray(0, 32 - raw.length)]);
}

function computeOwnerO(ownerPwd: string, userPwd: string): Buffer {
  let h = md5(padPassword(ownerPwd || userPwd));
  for (let i = 0; i < 50; i++) {
    h = md5(h);
  }
  const ownerKey = h.subarray(0, 16);
  let val = rc4(ownerKey, padPassword(userPwd));
  for (let i = 1; i <= 19; i++) {
    const k = Buffer.from(ownerKey.map((b) => b ^ i));
    val = rc4(k, val);
  }
  return val;
}

function computeEncryptionKey(
  userPwd: string,
  oEntry: Buffer,
  pInt: number,
  fileId: Buffer
): Buffer {
  const pBytes = Buffer.alloc(4);
  pBytes.writeInt32LE(pInt, 0);
  let h = md5(Buffer.concat([padPassword(userPwd), oEntry, pBytes, fileId]));
  for (let i = 0; i < 50; i++) {
    h = md5(h.subarray(0, 16));
  }
  return h.subarray(0, 16);
}

function computeUserU(fileKey: Buffer, fileId: Buffer): Buffer {
  const h = md5(Buffer.concat([PDF_PADDING, fileId]));
  let val = rc4(fileKey, h);
  for (let i = 1; i <= 19; i++) {
    const k = Buffer.from(fileKey.map((b) => b ^ i));
    val = rc4(k, val);
  }
  return Buffer.concat([val, Buffer.alloc(16, 0)]);
}

function deriveObjectKey(fileKey: Buffer, objNum: number, genNum: number): Buffer {
  const suffix = Buffer.from([
    objNum & 0xff,
    (objNum >> 8) & 0xff,
    (objNum >> 16) & 0xff,
    genNum & 0xff,
    (genNum >> 8) & 0xff,
  ]);
  return md5(Buffer.concat([fileKey, suffix])).subarray(0, 16);
}

function decodePdfLiteralString(raw: Buffer): Buffer {
  const out: number[] = [];
  for (let i = 0; i < raw.length; i++) {
    const b = raw[i];
    if (b === 0x5c && i + 1 < raw.length) {
      const next = raw[++i];
      if (next === 0x6e) out.push(0x0a);
      else if (next === 0x72) out.push(0x0d);
      else if (next === 0x74) out.push(0x09);
      else if (next === 0x62) out.push(0x08);
      else if (next === 0x66) out.push(0x0c);
      else if (next === 0x0a || next === 0x0d) {
        if (next === 0x0d && raw[i + 1] === 0x0a) i++;
      } else if (next >= 0x30 && next <= 0x37) {
        let oct = String.fromCharCode(next);
        for (let k = 0; k < 2 && i + 1 < raw.length; k++) {
          const d = raw[i + 1];
          if (d >= 0x30 && d <= 0x37) {
            oct += String.fromCharCode(d);
            i++;
          } else break;
        }
        out.push(parseInt(oct, 8) & 0xff);
      } else {
        out.push(next);
      }
    } else {
      out.push(b);
    }
  }
  return Buffer.from(out);
}

function encryptPdfDictionaryStrings(dictBuf: Buffer, objKey: Buffer): Buffer {
  const chunks: Buffer[] = [];
  let i = 0;
  while (i < dictBuf.length) {
    const b = dictBuf[i];
    // Literal string (...)
    if (b === 0x28) {
      let depth = 1;
      const start = i + 1;
      i++;
      while (i < dictBuf.length && depth > 0) {
        if (dictBuf[i] === 0x5c) {
          i += 2;
          continue;
        }
        if (dictBuf[i] === 0x28) depth++;
        else if (dictBuf[i] === 0x29) depth--;
        i++;
      }
      const end = depth === 0 ? i - 1 : i;
      const decoded = decodePdfLiteralString(dictBuf.subarray(start, end));
      const enc = rc4(objKey, decoded);
      chunks.push(Buffer.from(`<${enc.toString("hex")}>`, "ascii"));
      continue;
    }

    // Hex string <...> (but NOT << or >>)
    if (
      b === 0x3c &&
      dictBuf[i + 1] !== 0x3c &&
      !(i > 0 && dictBuf[i - 1] === 0x3c)
    ) {
      const start = i + 1;
      const closeIdx = dictBuf.indexOf(0x3e, start);
      if (closeIdx !== -1) {
        const hexClean = dictBuf
          .subarray(start, closeIdx)
          .toString("ascii")
          .replace(/\s+/g, "");
        if (/^[0-9a-fA-F]*$/.test(hexClean)) {
          const paddedHex = hexClean.length % 2 === 1 ? `${hexClean}0` : hexClean;
          const rawBytes = Buffer.from(paddedHex, "hex");
          const enc = rc4(objKey, rawBytes);
          chunks.push(Buffer.from(`<${enc.toString("hex")}>`, "ascii"));
          i = closeIdx + 1;
          continue;
        }
      }
    }

    // Copy non-string byte run
    const runStart = i;
    i++;
    while (
      i < dictBuf.length &&
      dictBuf[i] !== 0x28 &&
      !(
        dictBuf[i] === 0x3c &&
        dictBuf[i + 1] !== 0x3c &&
        dictBuf[i - 1] !== 0x3c
      )
    ) {
      i++;
    }
    chunks.push(dictBuf.subarray(runStart, i));
  }
  return Buffer.concat(chunks);
}

/**
 * Encrypts a classic (non-object-stream) PDF Buffer using PDF 1.4 RC4-128 Standard Security.
 */
export function encryptPdfBufferRc4128(
  pdfBuffer: Buffer,
  userPassword: string,
  ownerPassword?: string
): Buffer {
  const fileId = crypto.randomBytes(16);
  // -3904 = allow printing & accessibility, require user password on open
  const pInt = -3904;
  const oEntry = computeOwnerO(ownerPassword || `${userPassword}_owner`, userPassword);
  const fileKey = computeEncryptionKey(userPassword, oEntry, pInt, fileId);
  const uEntry = computeUserU(fileKey, fileId);

  const rawStr = pdfBuffer.toString("latin1");
  const trailerMatch = rawStr.match(/trailer\s*<<([\s\S]*?)>>/m);
  if (!trailerMatch) {
    throw new Error("PDF trailer পাওয়া যায়নি");
  }
  const trailerBody = trailerMatch[1];
  const rootMatch = trailerBody.match(/\/Root\s+(\d+\s+\d+\s+R)/);
  const infoMatch = trailerBody.match(/\/Info\s+(\d+\s+\d+\s+R)/);
  if (!rootMatch) {
    throw new Error("PDF Root পাওয়া যায়নি");
  }

  // Parse all indirect objects: `<num> <gen> obj ... endobj`
  const objRegex = /(\d+)\s+(\d+)\s+obj\b/g;
  const objects: { num: number; gen: number; body: Buffer }[] = [];
  const matches: { num: number; gen: number; bodyStart: number; objStart: number }[] = [];

  let m: RegExpExecArray | null;
  while ((m = objRegex.exec(rawStr)) !== null) {
    matches.push({
      num: parseInt(m[1], 10),
      gen: parseInt(m[2], 10),
      objStart: m.index,
      bodyStart: m.index + m[0].length,
    });
  }

  let maxObjNum = 0;
  for (let idx = 0; idx < matches.length; idx++) {
    const cur = matches[idx];
    if (cur.num > maxObjNum) maxObjNum = cur.num;
    const endObjIdx = pdfBuffer.indexOf(
      Buffer.from("endobj", "ascii"),
      cur.bodyStart
    );
    if (endObjIdx === -1) continue;

    const bodyBuf = pdfBuffer.subarray(cur.bodyStart, endObjIdx);
    const objKey = deriveObjectKey(fileKey, cur.num, cur.gen);

    // Check if object contains a stream
    const streamKwIdx = bodyBuf.indexOf(Buffer.from("stream", "ascii"));
    if (streamKwIdx !== -1) {
      let streamDataStart = streamKwIdx + 6;
      if (bodyBuf[streamDataStart] === 0x0d && bodyBuf[streamDataStart + 1] === 0x0a) {
        streamDataStart += 2;
      } else if (bodyBuf[streamDataStart] === 0x0a) {
        streamDataStart += 1;
      }
      const endStreamIdx = bodyBuf.lastIndexOf(Buffer.from("endstream", "ascii"));
      if (endStreamIdx > streamDataStart) {
        // Trim single trailing CRLF/LF before endstream if needed?
        // Actually in PDF, /Length dictates exact stream length, and encrypting [streamDataStart..endStreamIdx] works;
        // trimming trailing \r\n or \n right before endstream matches pdf-lib's exact /Length!
        let streamDataEnd = endStreamIdx;
        if (
          streamDataEnd >= streamDataStart + 2 &&
          bodyBuf[streamDataEnd - 2] === 0x0d &&
          bodyBuf[streamDataEnd - 1] === 0x0a
        ) {
          streamDataEnd -= 2;
        } else if (
          streamDataEnd >= streamDataStart + 1 &&
          (bodyBuf[streamDataEnd - 1] === 0x0a || bodyBuf[streamDataEnd - 1] === 0x0d)
        ) {
          streamDataEnd -= 1;
        }

        const headerPart = encryptPdfDictionaryStrings(
          bodyBuf.subarray(0, streamKwIdx),
          objKey
        );
        const encStream = rc4(
          objKey,
          bodyBuf.subarray(streamDataStart, streamDataEnd)
        );
        const newBody = Buffer.concat([
          headerPart,
          Buffer.from("stream\n", "ascii"),
          encStream,
          Buffer.from("\nendstream\n", "ascii"),
        ]);
        objects.push({ num: cur.num, gen: cur.gen, body: newBody });
        continue;
      }
    }

    const encryptedBody = encryptPdfDictionaryStrings(bodyBuf, objKey);
    objects.push({ num: cur.num, gen: cur.gen, body: encryptedBody });
  }

  const encryptObjNum = maxObjNum + 1;
  const encryptDictBody = Buffer.from(
    `\n<<\n/Filter /Standard\n/V 2\n/R 3\n/Length 128\n/P ${pInt}\n/O <${oEntry.toString(
      "hex"
    )}>\n/U <${uEntry.toString("hex")}>\n>>\n`,
    "ascii"
  );
  objects.push({ num: encryptObjNum, gen: 0, body: encryptDictBody });

  // Sort objects by object number
  objects.sort((a, b) => a.num - b.num);

  // Build final PDF with fresh xref table
  const parts: Buffer[] = [Buffer.from("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", "latin1")];
  let cursor = parts[0].length;
  const offsets = new Map<number, { offset: number; gen: number }>();

  for (const obj of objects) {
    offsets.set(obj.num, { offset: cursor, gen: obj.gen });
    const prefix = Buffer.from(`${obj.num} ${obj.gen} obj`, "ascii");
    const suffix = Buffer.from("endobj\n", "ascii");
    parts.push(prefix, obj.body, suffix);
    cursor += prefix.length + obj.body.length + suffix.length;
  }

  const xrefOffset = cursor;
  const size = encryptObjNum + 1;
  const xrefLines: string[] = [`xref\n0 ${size}\n0000000000 65535 f \n`];
  for (let n = 1; n < size; n++) {
    const entry = offsets.get(n);
    if (entry) {
      xrefLines.push(
        `${String(entry.offset).padStart(10, "0")} ${String(entry.gen).padStart(
          5,
          "0"
        )} n \n`
      );
    } else {
      xrefLines.push("0000000000 65535 f \n");
    }
  }

  const idHex = fileId.toString("hex");
  const infoLine = infoMatch ? `/Info ${infoMatch[1]}\n` : "";
  const trailerStr = `trailer\n<<\n/Size ${size}\n/Root ${rootMatch[1]}\n${infoLine}/Encrypt ${encryptObjNum} 0 R\n/ID [<${idHex}> <${idHex}>]\n>>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  parts.push(Buffer.from(xrefLines.join("") + trailerStr, "ascii"));
  return Buffer.concat(parts);
}
