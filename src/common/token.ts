import crypto from "crypto";

export const generateInviteToken = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");

  return {
    rawToken,
    hashedToken: hashToken(rawToken),
  };
};

export const hashToken = (value: string) =>
  crypto.createHash("sha256").update(value).digest("hex");
