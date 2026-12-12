import type { Request, Response } from "express";
import { loginSchema } from "../validators/auth.schemas.js";
import {
  login as loginService,
  revokeSession,
} from "../services/auth.service.js";

async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid email or password format" });
  }

  try {
    const result = await loginService({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (!result) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    res.cookie("session_token", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: result.expiresAt,
    });
    res.json({
      message: "Login successful",
      user: result.user,
    });
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

function me(req: Request, res: Response) {
  if (!req.auth) {
    return res.status(401).json({ error: "Authentication required" });
  }

  return res.json({ user: req.auth.user });
}

async function logout(req: Request, res: Response) {
  if (!req.auth) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    await revokeSession(req.auth.sessionId);
    res.clearCookie("session_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    return res.status(204).end();
  } catch (error) {
    console.error("Error during logout:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export { login, logout, me };
