import type { IUserRepository } from "../../domain/ports/user.repository";
import type { ISessionRepository } from "../../domain/ports/session.repository";
import type { User } from "../../domain/entities/user.entity";
import type { SessionInfo } from "@repo/shared";

interface LoginUserInput {
  email: string;
}

interface LoginUserResult {
  user: User;
  session: SessionInfo;
}

export class LoginUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly sessionRepository: ISessionRepository
  ) {}

  async execute(input: LoginUserInput): Promise<LoginUserResult> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new Error("INVALID_CREDENTIALS");
    }
    if (!user.emailVerified) {
      throw new Error("EMAIL_NOT_VERIFIED");
    }
    const sessions = await this.sessionRepository.findAllByUserId(user.id);
    const activeSession = sessions[0];
    if (!activeSession) {
      throw new Error("SESSION_NOT_FOUND");
    }
    return { user, session: activeSession };
  }
}
