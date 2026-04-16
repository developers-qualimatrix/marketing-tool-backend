import bcrypt from "bcryptjs";

import { appConfig } from "./config";

export const hashPassword = async (password: string) =>
  bcrypt.hash(password, appConfig.security.bcryptSaltRounds);

export const comparePassword = async (
  plainTextPassword: string,
  passwordHash: string,
) => bcrypt.compare(plainTextPassword, passwordHash);
