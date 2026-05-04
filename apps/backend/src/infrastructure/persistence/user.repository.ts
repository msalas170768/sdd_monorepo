import type { IUserRepository } from "../../domain/ports/user.repository";
import type { User } from "../../domain/entities/user.entity";
import type { UserRole } from "@repo/shared";
import { prisma } from "./prisma.client";

export class PrismaUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? this.toDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    return user ? this.toDomain(user) : null;
  }

  async save(data: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User> {
    const user = await prisma.user.create({ data });
    return this.toDomain(user);
  }

  async updateRole(userId: string, role: UserRole): Promise<User> {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
    });
    return this.toDomain(user);
  }

  private toDomain(raw: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    role: string;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    return {
      id: raw.id,
      name: raw.name,
      email: raw.email,
      emailVerified: raw.emailVerified,
      image: raw.image ?? undefined,
      role: raw.role as UserRole,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  }
}
