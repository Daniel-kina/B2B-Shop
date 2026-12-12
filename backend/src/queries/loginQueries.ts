import { prisma } from "../../lib/prisma.js";

async function getUserByEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  return user;
}

async function createSession(
  userId: string,
  tokenHash: string,
  expiresAt: Date
) {
  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });
}

export { getUserByEmail, createSession };
