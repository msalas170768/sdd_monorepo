import type { ISessionRepository } from "../../domain/ports/session.repository";
import type { SessionInfo } from "@repo/shared";
import { prisma } from "./prisma.client";

export class PrismaSessionRepository implements ISessionRepository {
  async findByToken(token: string): Promise<SessionInfo | null> {
    const session = await prisma.session.findUnique({ where: { token } });
    if (!session) return null;
    return this.toDomain(session);
  }

  async findAllByUserId(userId: string): Promise<SessionInfo[]> {
    const sessions = await prisma.session.findMany({ where: { userId } });
    return sessions.map(this.toDomain);
  }

  async delete(token: string): Promise<void> {
    await prisma.session.delete({ where: { token } });
  }

  async deleteAllByUserId(userId: string): Promise<void> {
    await prisma.session.deleteMany({ where: { userId } });
  }

  private toDomain(raw: {
    token: string;
    expiresAt: Date;
    userId: string;
    ipAddress: string | null;
    userAgent: string | null;
  }): SessionInfo {
    return {
      token: raw.token,
      expiresAt: raw.expiresAt,
      userId: raw.userId,
      ipAddress: raw.ipAddress ?? undefined,
      userAgent: raw.userAgent ?? undefined,
    };
  }
}
