import bcrypt from "bcrypt";
import { createHash } from "crypto";

export const hashString = async (str: string, saltRounds: number = 10) =>
  await bcrypt.hash(str, saltRounds);

export const compareHash = async (str1: string, str2: string) =>
  await bcrypt.compare(str1, str2);

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");