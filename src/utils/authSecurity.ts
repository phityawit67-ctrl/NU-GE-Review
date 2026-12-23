import { StoredAccount } from '../types';

const PBKDF2_ITERATIONS = 100000;

export interface PasswordStrength {
  score: number; // 0-4
  label: string;
  barColor: string;
  textColor: string;
  checks: {
    length: boolean;
    hasLetter: boolean;
    hasNumber: boolean;
    hasSpecialOrUpper: boolean;
  };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function generateSalt(): string {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return bytesToHex(salt);
}

export async function hashPassword(password: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const saltBytes = hexToBytes(saltHex);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

export async function verifyPassword(
  password: string,
  saltHex: string,
  expectedHashHex: string
): Promise<boolean> {
  const candidate = await hashPassword(password, saltHex);
  if (candidate.length !== expectedHashHex.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) {
    diff |= candidate.charCodeAt(i) ^ expectedHashHex.charCodeAt(i);
  }
  return diff === 0;
}

export function isValidUniversityEmail(value: string): { valid: boolean; message?: string } {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, message: 'กรุณากรอกอีเมลมหาวิทยาลัยที่ลงท้ายด้วย .ac.th' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.ac\.th$/i;
  if (!emailRegex.test(trimmed)) {
    return {
      valid: false,
      message: 'อนุญาตเฉพาะอีเมลมหาวิทยาลัยที่ลงท้ายด้วย .ac.th เท่านั้น (เช่น name@nu.ac.th)',
    };
  }
  return { valid: true };
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialOrUpper: /[A-Z!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };

  let score = 0;
  if (checks.length) score += 1;
  if (checks.hasLetter) score += 1;
  if (checks.hasNumber) score += 1;
  if (checks.hasSpecialOrUpper) score += 1;

  if (password.length === 0) {
    return {
      score: 0,
      label: '',
      barColor: 'bg-gray-200',
      textColor: 'text-gray-500',
      checks,
    };
  }
  if (score <= 1 || password.length < 6) {
    return {
      score: 1,
      label: 'อ่อน',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-600',
      checks,
    };
  }
  if (score === 2) {
    return {
      score: 2,
      label: 'พอใช้',
      barColor: 'bg-amber-400',
      textColor: 'text-amber-700',
      checks,
    };
  }
  if (score === 3) {
    return {
      score: 3,
      label: 'ดี',
      barColor: 'bg-[#F97316]',
      textColor: 'text-[#C2410C]',
      checks,
    };
  }
  return {
    score: 4,
    label: 'แข็งแรงมาก',
    barColor: 'bg-emerald-500',
    textColor: 'text-emerald-700',
    checks,
  };
}

export function isLegacyPlaintextAccount(account: StoredAccount): boolean {
  return !account.passwordSalt || !account.passwordHash;
}
