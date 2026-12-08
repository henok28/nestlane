import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface DecodedToken {
  id: number;
  iat: number;
  exp: number;
}
export class AuthService {
  static verifyToken(token: string): DecodedToken {
    const secret: string = env.JWT_SECRET || "fallback";
    const decoded = jwt.verify(token, secret) as DecodedToken;
    return decoded;
  }
}
