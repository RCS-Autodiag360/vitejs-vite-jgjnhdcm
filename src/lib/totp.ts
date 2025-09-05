function base32Decode(input: string): Uint8Array {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const cleaned = input.replace(/=+$/,"").toUpperCase().replace(/[^A-Z2-7]/g,"");
  let bits = "";
  for (const c of cleaned) {
    const val = alphabet.indexOf(c);
    if (val < 0) continue;
    bits += val.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let i = 0; i+8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i+8), 2));
  }
  return new Uint8Array(bytes);
}

async function hmacSha1(key: Uint8Array, msg: Uint8Array): Promise<ArrayBuffer> {
  const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  return await crypto.subtle.sign("HMAC", cryptoKey, msg);
}

export async function totpNow(secretBase32: string, stepSeconds = 30, digits = 6): Promise<string> {
  const key = base32Decode(secretBase32);
  const epoch = Math.floor(Date.now() / 1000);
  const counter = Math.floor(epoch / stepSeconds);
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  view.setUint32(4, counter); // big-endian lower 4 bytes
  const mac = await hmacSha1(key, new Uint8Array(buffer));
  const h = new Uint8Array(mac);
  const offset = h[h.length -1] & 0xf;
  const code = ((h[offset] & 0x7f) << 24) | (h[offset+1] << 16) | (h[offset+2] << 8) | (h[offset+3]);
  const otp = (code % (10 ** digits)).toString().padStart(digits, "0");
  return otp;
}
