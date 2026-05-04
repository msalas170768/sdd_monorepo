import type { User } from "../entities/user.entity";
import type { UserRole } from "@repo/shared";

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User>;
  updateRole(userId: string, role: UserRole): Promise<User>;
}
