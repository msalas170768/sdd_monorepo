import type { SessionInfo } from "@repo/shared";

export interface ISessionRepository {
  findByToken(token: string): Promise<SessionInfo | null>;
  findAllByUserId(userId: string): Promise<SessionInfo[]>;
  delete(token: string): Promise<void>;
  deleteAllByUserId(userId: string): Promise<void>;
}
