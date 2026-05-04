import type { ISessionRepository } from "../../domain/ports/session.repository";

interface LogoutUserInput {
  token: string;
  allSessions?: boolean;
  userId?: string;
}

export class LogoutUserUseCase {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute(input: LogoutUserInput): Promise<void> {
    if (input.allSessions && input.userId) {
      await this.sessionRepository.deleteAllByUserId(input.userId);
    } else {
      await this.sessionRepository.delete(input.token);
    }
  }
}
