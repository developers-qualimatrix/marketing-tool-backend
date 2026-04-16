import jwt, { type SignOptions } from "jsonwebtoken";

import { appConfig } from "./config";
import type { AccessTokenPayload } from "../types/auth";

export const signAccessToken = (payload: AccessTokenPayload) =>
  jwt.sign(payload, appConfig.jwt.secret, {
    expiresIn: appConfig.jwt.expiresIn as SignOptions["expiresIn"],
  });

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, appConfig.jwt.secret) as AccessTokenPayload;
