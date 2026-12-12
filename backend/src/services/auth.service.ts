import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { createSession, getUserByEmail } from "../queries/loginQueries.js";
import { prisma } from "../../lib/prisma.js";
import type { AuthContext } from "../types/auth.js";

type LoginInput = {
  email: string;
  password: string;
};

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

/**
 *
 * Logs in a user with the given email and password.
 * and creates a session for the user if the credentials are valid.
 *
 * @param {LoginInput} param0 - An object containing the email and password of the user.
 *
 * @returns
 */

async function login({ email, password }: LoginInput) {
  const user = await getUserByEmail(email);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return null;
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await createSession(user.id, tokenHash, expiresAt);

  return {
    token,
    expiresAt,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      companyId: user.companyId,
    },
  };
}

async function authenticateSession(token: string): Promise<AuthContext | null> {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          companyId: true,
        },
      },
    },
  });

  if (
    !session ||
    session.revokedAt !== null ||
    session.expiresAt <= new Date()
  ) {
    return null;
  }

  return {
    sessionId: session.id,
    user: session.user,
  };
}

async function revokeSession(sessionId: string): Promise<void> {
  await prisma.session.updateMany({
    where: {
      id: sessionId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export { authenticateSession, login, revokeSession };
