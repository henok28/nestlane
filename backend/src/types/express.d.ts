import { Request } from "express";
import { express } from "express";
export interface AuthentictedUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthentictedUser;
    }
  }
}
