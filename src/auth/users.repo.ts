/**
 * Temporary user store. It lives in memory, so users disappear on restart.
 * A real database replaces this later; the function names can stay the same.
 */
import { randomUUID } from "node:crypto";

export interface User {
  id: string;
  email: string;
  passwordHash: string; // never the plain password
}

const usersByEmail = new Map<string, User>();

export async function findUserByEmail(email: string): Promise<User | undefined> {
  return usersByEmail.get(email.toLowerCase());
}

export async function findUserById(id: string): Promise<User | undefined> {
  return [...usersByEmail.values()].find((user) => user.id === id);
}

export async function createUser(email: string, passwordHash: string): Promise<User> {
  const user: User = { id: randomUUID(), email: email.toLowerCase(), passwordHash };
  usersByEmail.set(user.email, user);
  return user;
}
