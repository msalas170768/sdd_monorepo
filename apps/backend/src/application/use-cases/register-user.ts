import type { IUserRepository } from "../../domain/ports/user.repository";
import type { User } from "../../domain/entities/user.entity";

interface RegisterUserInput {
  name: string;
  email: string;
}

export class RegisterUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: RegisterUserInput): Promise<User> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }
    return this.userRepository.save({
      name: input.name,
      email: input.email,
      emailVerified: false,
      role: "user",
    });
  }
}
