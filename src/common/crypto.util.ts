import crypto from "crypto";

import { appConfig } from "./config";

const algorithm = "aes-256-cbc";
const key = Buffer.from(appConfig.crypto.secretKeyHex, "hex");
const iv = Buffer.from(appConfig.crypto.ivHex, "hex");

export const encrypt = (text: string) => {
  const cipher = crypto.createCipheriv(algorithm, key, iv);

  return Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final(),
  ]).toString("hex");
};

export const decrypt = (encryptedText: string) => {
  const decipher = crypto.createDecipheriv(algorithm, key, iv);

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedText, "hex")),
    decipher.final(),
  ]).toString("utf8");
};
