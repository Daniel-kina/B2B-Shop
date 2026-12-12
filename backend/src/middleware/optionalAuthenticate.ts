import type { Request, Response, NextFunction } from "express";
import { authenticateSession } from "../services/auth.service.js";

async function optionalAuthenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token: unknown = req.cookies?.session_token;

  if (typeof token !== "string" || token.length === 0) {
    return next(); // Gast
  }

  try {
    const auth = await authenticateSession(token);

    if (!auth) {
      return res.status(401).json({ error: "Invalid or expired session" });
    }

    req.auth = auth;
    return next();
  } catch (error) {
    console.error("Error authenticating optional session:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export { optionalAuthenticate };
