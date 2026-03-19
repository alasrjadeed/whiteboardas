// @ts-ignore - jsonwebtoken is CommonJS module
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';

const JWT_SECRET = process.env.JWT_SECRET || 'asarboard-secret-key-change-in-production';

export interface RoomToken {
  roomId: string;
  teacherId: string;
  studentId?: string;
  role: 'teacher' | 'student';
  expiresAt: number;
}

export interface RoomPIN {
  pin: string;
  roomId: string;
  createdAt: number;
  expiresAt: number;
}

/**
 * Generate JWT token for room access
 */
export function generateRoomToken(data: RoomToken): string {
  return jwt.sign(data, JWT_SECRET, {
    expiresIn: '24h'
  });
}

/**
 * Verify JWT token
 */
export function verifyRoomToken(token: string): RoomToken | null {
  try {
    return jwt.verify(token, JWT_SECRET) as RoomToken;
  } catch (error) {
    return null;
  }
}

/**
 * Generate 6-digit PIN for room
 */
export function generateRoomPIN(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Create room with PIN and token
 */
export function createRoomSession(teacherId: string, roomId: string, duration: number = 7200): {
  pin: string;
  token: string;
  expiresAt: number;
} {
  const pin = generateRoomPIN();
  const expiresAt = Date.now() + (duration * 1000);
  
  const token = generateRoomToken({
    roomId,
    teacherId,
    role: 'teacher',
    expiresAt
  });
  
  return { pin, token, expiresAt };
}

/**
 * Validate room PIN
 */
export function validateRoomPIN(inputPIN: string, storedPIN: RoomPIN): boolean {
  if (Date.now() > storedPIN.expiresAt) {
    return false; // PIN expired
  }
  return inputPIN === storedPIN.pin;
}

/**
 * Generate student token
 */
export function generateStudentToken(roomId: string, studentId: string, duration: number = 7200): string {
  return generateRoomToken({
    roomId,
    teacherId: '',
    studentId,
    role: 'student',
    expiresAt: Date.now() + (duration * 1000)
  });
}
