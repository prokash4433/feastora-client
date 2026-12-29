/**
 * TEMPORARY diagnostic: mint a Better Auth-compatible EdDSA JWT for a local
 * user so API/dashboard flows can be verified without knowing passwords.
 * Decrypts the stored JWKS private key exactly the way better-auth does
 * (XChaCha20-Poly1305, key = SHA-256(BETTER_AUTH_SECRET)) and signs a
 * 15-minute token with issuer/audience = NEXT_PUBLIC_APP_URL.
 *
 * Usage: node mint-jwt.tmp.mjs <userId>
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";
import { managedNonce, hexToBytes } from "@noble/ciphers/utils.js";
import { SignJWT, importJWK } from "jose";
import { MongoClient, ObjectId } from "mongodb";

function readEnvFile(path) {
  const out = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = /^([^#=]+)=(.*)$/.exec(line.trim());
    if (m) out[m[1].trim()] = m[2].trim();
  }
  return out;
}

const env = readEnvFile(fileURLToPath(new URL("./.env.local", import.meta.url)));
const userId = process.argv[2];
if (!userId) {
  console.error("usage: node mint-jwt.tmp.mjs <userId>");
  process.exit(1);
}

const client = new MongoClient(env.MONGODB_URI);
await client.connect();
const db = client.db();
const user = await db.collection("user").findOne({ _id: ObjectId.isValid(userId) ? new ObjectId(userId) : userId });
if (!user) {
  console.error("user not found:", userId);
  await client.close();
  process.exit(1);
}
const keyDoc = await db.collection("jwks").findOne({}, { sort: { createdAt: -1 } });
if (!keyDoc) {
  console.error("no jwks doc");
  await client.close();
  process.exit(1);
}
await client.close();

// Stored value is JSON.stringify(rawEncrypt(secret, JSON.stringify(jwk))) —
// a bare (non-envelope) hex payload, as better-auth's legacy path expects.
const stored = JSON.parse(keyDoc.privateKey);
const secretBytes = createHash("sha256").update(env.BETTER_AUTH_SECRET, "utf8").digest();
const plaintext = managedNonce(xchacha20poly1305)(secretBytes).decrypt(hexToBytes(stored));
const jwk = JSON.parse(new TextDecoder().decode(plaintext));

const privateKey = await importJWK(jwk, "EdDSA");

const url = env.NEXT_PUBLIC_APP_URL;
const token = await new SignJWT({
  role: user.role ?? "customer",
  email: user.email,
  name: user.name ?? "",
  image: user.image ?? null,
})
  .setProtectedHeader({ alg: "EdDSA" })
  .setSubject(String(user._id))
  .setIssuer(url)
  .setAudience(url)
  .setIssuedAt()
  .setExpirationTime("15m")
  .sign(privateKey);

console.log(token);
