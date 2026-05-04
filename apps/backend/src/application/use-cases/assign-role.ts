import type { IUserRepository } from "../../domain/ports/user.repository";
import type { User } from "../../domain/entities/user.entity";
import type { UserRole } from "@repo/shared";

const VALID_ROLES: UserRole[] = ["user", "admin"];

interface AssignRoleInput {
  userId: string;
  role: UserRole;
}

export class AssignRoleUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: AssignRoleInput): Promise<User> {
    if (!VALID_ROLES.includes(input.role)) {
      throw new Error("INVALID_ROLE");
    }
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }
    return this.userRepository.updateRole(input.userId, input.role);
  }
}
