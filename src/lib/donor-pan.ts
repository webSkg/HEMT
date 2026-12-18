import { createCipheriv, randomBytes } from "node:crypto";

export class PanEncryptionConfigError extends Error {
  constructor() {
    super("PAN encryption is not configured. Please try without PAN or contact HEMT.");
    this.name = "PanEncryptionConfigError";
  }
}

function getEncryptionKey() {
  const configuredKey = process.env.DONOR_PAN_ENCRYPTION_KEY?.trim();
  if (!configuredKey) throw new PanEncryptionConfigError();

  let key: Buffer;
  if (/^[a-f0-9]{64}$/i.test(configuredKey)) {
    key = Buffer.from(configuredKey, "hex");
  } else {
    key = Buffer.from(configuredKey, "base64");
  }

  if (key.length !== 32) throw new PanEncryptionConfigError();
  return key;
}

export function encryptDonorPan(pan: string | undefined) {
  if (!pan) return null;

  const normalizedPan = pan.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(normalizedPan)) {
    throw new Error("Enter a valid 10-character PAN, or leave the PAN field blank.");
  }

  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(normalizedPan, "utf8"), cipher.final()]);

  return {
    donorPanEncrypted: encrypted.toString("base64"),
    donorPanIv: iv.toString("base64"),
    donorPanTag: cipher.getAuthTag().toString("base64"),
    donorPanLast4: normalizedPan.slice(-4),
  };
}
