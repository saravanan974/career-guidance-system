import fs from 'fs';
import path from 'path';
import type { CareerCatalogItem, PublicUser, UserRecord } from '../src/types';
import { INITIAL_CAREERS, createSeedUsers } from './seed';

interface DatabaseSchema {
  users: UserRecord[];
  careers: CareerCatalogItem[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readDb(): DatabaseSchema {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      users: createSeedUsers(),
      careers: INITIAL_CAREERS,
    };
    writeDb(initial);
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as DatabaseSchema;
}

function writeDb(data: DatabaseSchema): void {
  ensureDataDir();
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_PATH);
}

export function sanitizeUser(user: UserRecord): PublicUser {
  const { passwordHash: _ignored, ...rest } = user;
  return rest;
}

export function getAllUsers(): UserRecord[] {
  return readDb().users;
}

export function getUserByEmail(email: string): UserRecord | undefined {
  const normalized = email.trim().toLowerCase();
  return readDb().users.find((u) => u.email.toLowerCase() === normalized);
}

export function getUserById(id: string): UserRecord | undefined {
  return readDb().users.find((u) => u.id === id);
}

export function createUser(user: UserRecord): UserRecord {
  const db = readDb();
  db.users.push(user);
  writeDb(db);
  return user;
}

export function updateUser(id: string, updater: (user: UserRecord) => UserRecord): UserRecord | null {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  db.users[idx] = updater(db.users[idx]);
  writeDb(db);
  return db.users[idx];
}

export function getAllCareers(): CareerCatalogItem[] {
  return readDb().careers;
}

export function getCareerById(id: string): CareerCatalogItem | undefined {
  return readDb().careers.find((c) => c.id === id);
}

export function createCareer(career: CareerCatalogItem): CareerCatalogItem {
  const db = readDb();
  db.careers.unshift(career);
  writeDb(db);
  return career;
}

export function updateCareer(id: string, patch: Partial<CareerCatalogItem>): CareerCatalogItem | null {
  const db = readDb();
  const idx = db.careers.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.careers[idx] = { ...db.careers[idx], ...patch, id };
  writeDb(db);
  return db.careers[idx];
}

export function deleteCareer(id: string): boolean {
  const db = readDb();
  const prevLen = db.careers.length;
  db.careers = db.careers.filter((c) => c.id !== id);
  if (db.careers.length === prevLen) return false;
  writeDb(db);
  return true;
}
