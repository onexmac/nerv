// Who signed it: device keys and the door's key.
//
// Every key moment is signed by the key of the person's device. The browser makes that key with WebCrypto and can't
// export it (`extractable: false`), so nobody, not even whoever runs the servers, can lift it and sign as that
// person; with a passkey it lives in the phone's secure chip. A web app can't hold a key of its own (anything in
// its code is public), so "which door it came through" is the Babychain service's key, which seals every block;
// in production that key lives in a hardware module (Azure Key Vault Managed HSM) and the service only asks it to
// sign. ECDSA on P-256 with SHA-256: the curve every browser, iOS's Secure Enclave and every HSM speak.
//
// A P-256 signature (r, s) has a twin, (r, n − s), that verifies as well, and anyone can make it from the first.
// Only the form with s at most n/2 is accepted, so a signed event has one spelling: whatever a signer returns is
// brought to that form (`lowS`), and the other form is refused.

import { deriver } from "./blake3";
import { hex } from "./bytes";

const keyId = deriver("babychain 2026-12-18 key id");

export interface Signer {
  /** 16 hex characters: the fingerprint of the public key. Events name their actor by it. */
  readonly id: string;
  /** The public key, uncompressed (65 bytes): what the chain records when a key is enrolled. */
  readonly publicKey: Uint8Array;
  sign(message: Uint8Array): Promise<Uint8Array>;
}

const ALG = { name: "ECDSA", namedCurve: "P-256" } as const;
const SIG = { name: "ECDSA", hash: "SHA-256" } as const;

function subtle(): SubtleCrypto {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (!c?.subtle) throw new Error("babychain: WebCrypto is not available here (it needs a secure context)");
  return c.subtle;
}

export const idOf = (publicKey: Uint8Array) => hex(keyId(publicKey, 8));

// P-256's group order, and half of it. BigInt(…), not literals: the portal compiles to ES2017.
const ZERO = BigInt(0);
const EIGHT = BigInt(8);
const BYTE = BigInt(0xff);
const N = BigInt("0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551");
const HALF = N >> BigInt(1);

const toBig = (b: Uint8Array) => b.reduce((n, x) => (n << EIGHT) | BigInt(x), ZERO);
function toBytes(n: bigint, len: number): Uint8Array {
  const out = new Uint8Array(len);
  for (let i = len - 1; i >= 0; i--, n >>= EIGHT) out[i] = Number(n & BYTE);
  return out;
}

/** The one accepted form of a signature: (r, s) with s at most n/2. */
export function lowS(signature: Uint8Array): Uint8Array {
  if (signature.length !== 64) return signature;
  const s = toBig(signature.subarray(32));
  if (s <= HALF) return signature;
  const out = signature.slice();
  out.set(toBytes(N - s, 32), 32);
  return out;
}

const isLowS = (signature: Uint8Array) => signature.length === 64 && toBig(signature.subarray(32)) <= HALF;

/** A new key pair whose private half can never leave this runtime. */
export async function createSigner(): Promise<Signer> {
  const pair = await subtle().generateKey(ALG, false, ["sign", "verify"]);
  const publicKey = new Uint8Array(await subtle().exportKey("raw", pair.publicKey));
  return {
    id: idOf(publicKey),
    publicKey,
    sign: async (message) => lowS(new Uint8Array(await subtle().sign(SIG, pair.privateKey, message as BufferSource))),
  };
}

const imported = new Map<string, Promise<CryptoKey>>();

/** Checks a signature against a raw public key; the high form is refused (`lowS`). Imported keys are cached by the whole key, never by its short id: two keys can share an id. */
export async function verifySignature(publicKey: Uint8Array, message: Uint8Array, signature: Uint8Array): Promise<boolean> {
  if (!isLowS(signature)) return false;
  const id = hex(publicKey);
  let key = imported.get(id);
  if (!key) {
    key = subtle().importKey("raw", publicKey as BufferSource, ALG, false, ["verify"]);
    imported.set(id, key);
  }
  try {
    return await subtle().verify(SIG, await key, signature as BufferSource, message as BufferSource);
  } catch {
    return false;
  }
}
