import { Router } from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../auth/better-auth.config";

export const authRouter = Router();

authRouter.all("/api/auth/*", toNodeHandler(auth));
