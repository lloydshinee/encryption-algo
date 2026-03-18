import CryptoJS from 'crypto-js';
import { SERPENT } from 'encryption-for-node';

const PBKDF2_ITERATIONS = 100000;
const SALT_SIZE = 16;
const IV_SIZE = 16;

class RC6 {
  private S: number[] = [];
  private static readonly R = 20;
  private static readonly W = 32;
  private static readonly BITS = 128;
  private static readonly RUNDED_KEY = 44;

  private static readonly P32 = 0xb7e15163;
  private static readonly Q32 = 0x9e3779b9;

  set_key(key: Uint8Array): void {
    const key32 = new Uint32Array(key.buffer, key.byteOffset, Math.ceil(key.length / 4));
    this.RC6KeySchedule(key32);
  }

  set_iv(): void {
  }

  private RC6KeySchedule(key32: Uint32Array): void {
    const S = new Uint32Array(RC6.RUNDED_KEY);
    S[0] = RC6.P32;
    for (let i = 1; i < RC6.RUNDED_KEY; i++) {
      S[i] = (S[i - 1] + 0x9e3779b9) >>> 0;
    }

    const L = new Uint32Array(8);
    for (let i = 0; i < key32.length; i++) {
      L[i] = key32[i];
    }

    const v = 3 * Math.max(key32.length, RC6.RUNDED_KEY);
    let A = 0, B = 0;
    for (let i = 0; i < v; i++) {
      A = (S[i % RC6.RUNDED_KEY] + A + B) >>> 0;
      B = (L[i % key32.length] + A + B) >>> 0;
      S[i % RC6.RUNDED_KEY] = A;
      L[i % key32.length] = B;
    }

    this.S = Array.from(S);
  }

  private rotl(x: number, n: number): number {
    return ((x << n) | (x >>> (32 - n))) >>> 0;
  }

  private rotr(x: number, n: number): number {
    return ((x >>> n) | (x << (32 - n))) >>> 0;
  }

  encrypt(data: Uint8Array): Uint8Array {
    const padded = pkcs7Pad(data, 16);
    const result = new Uint8Array(padded.length);

    for (let i = 0; i < padded.length; i += 16) {
      const block = new Uint32Array(4);
      block[0] = (padded[i] | (padded[i + 1] << 8) | (padded[i + 2] << 16) | (padded[i + 3] << 24)) >>> 0;
      block[1] = (padded[i + 4] | (padded[i + 5] << 8) | (padded[i + 6] << 16) | (padded[i + 7] << 24)) >>> 0;
      block[2] = (padded[i + 8] | (padded[i + 9] << 8) | (padded[i + 10] << 16) | (padded[i + 11] << 24)) >>> 0;
      block[3] = (padded[i + 12] | (padded[i + 13] << 8) | (padded[i + 14] << 16) | (padded[i + 15] << 24)) >>> 0;

      let A = block[0], B = block[1], C = block[2], D = block[3];
      B = (B + this.S[0]) >>> 0;
      D = (D + this.S[1]) >>> 0;
      for (let j = 1; j <= RC6.R; j++) {
        const t = this.rotl((B * (2 * B + 1)) >>> 0, 5);
        const u = this.rotl((D * (2 * D + 1)) >>> 0, 5);
        A = (this.rotl(A ^ t, u % 32) + this.S[2 * j]) >>> 0;
        C = (this.rotl(C ^ u, t % 32) + this.S[2 * j + 1]) >>> 0;
        const temp = A; A = B; B = C; C = D; D = temp;
      }
      A = (A + this.S[RC6.RUNDED_KEY - 2]) >>> 0;
      C = (C + this.S[RC6.RUNDED_KEY - 1]) >>> 0;

      const out = new Uint8Array(16);
      out[0] = A & 0xff; out[1] = (A >>> 8) & 0xff; out[2] = (A >>> 16) & 0xff; out[3] = (A >>> 24) & 0xff;
      out[4] = B & 0xff; out[5] = (B >>> 8) & 0xff; out[6] = (B >>> 16) & 0xff; out[7] = (B >>> 24) & 0xff;
      out[8] = C & 0xff; out[9] = (C >>> 8) & 0xff; out[10] = (C >>> 16) & 0xff; out[11] = (C >>> 24) & 0xff;
      out[12] = D & 0xff; out[13] = (D >>> 8) & 0xff; out[14] = (D >>> 16) & 0xff; out[15] = (D >>> 24) & 0xff;
      result.set(out, i);
    }

    return result;
  }

  decrypt(data: Uint8Array): Uint8Array {
    const result = new Uint8Array(data.length);

    for (let i = 0; i < data.length; i += 16) {
      const block = new Uint32Array(4);
      block[0] = (data[i] | (data[i + 1] << 8) | (data[i + 2] << 16) | (data[i + 3] << 24)) >>> 0;
      block[1] = (data[i + 4] | (data[i + 5] << 8) | (data[i + 6] << 16) | (data[i + 7] << 24)) >>> 0;
      block[2] = (data[i + 8] | (data[i + 9] << 8) | (data[i + 10] << 16) | (data[i + 11] << 24)) >>> 0;
      block[3] = (data[i + 12] | (data[i + 13] << 8) | (data[i + 14] << 16) | (data[i + 15] << 24)) >>> 0;

      let A = block[0], B = block[1], C = block[2], D = block[3];
      C = (C - this.S[RC6.RUNDED_KEY - 1]) >>> 0;
      A = (A - this.S[RC6.RUNDED_KEY - 2]) >>> 0;
      for (let j = RC6.R; j >= 1; j--) {
        const temp = D; D = C; C = B; B = A; A = temp;
        const u = this.rotl((D * (2 * D + 1)) >>> 0, 5);
        const t = this.rotl((B * (2 * B + 1)) >>> 0, 5);
        C = (this.rotr(C - this.S[2 * j + 1], t % 32) ^ u) >>> 0;
        A = (this.rotr(A - this.S[2 * j], u % 32) ^ t) >>> 0;
      }
      D = (D - this.S[1]) >>> 0;
      B = (B - this.S[0]) >>> 0;

      const out = new Uint8Array(16);
      out[0] = A & 0xff; out[1] = (A >>> 8) & 0xff; out[2] = (A >>> 16) & 0xff; out[3] = (A >>> 24) & 0xff;
      out[4] = B & 0xff; out[5] = (B >>> 8) & 0xff; out[6] = (B >>> 16) & 0xff; out[7] = (B >>> 24) & 0xff;
      out[8] = C & 0xff; out[9] = (C >>> 8) & 0xff; out[10] = (C >>> 16) & 0xff; out[11] = (C >>> 24) & 0xff;
      out[12] = D & 0xff; out[13] = (D >>> 8) & 0xff; out[14] = (D >>> 16) & 0xff; out[15] = (D >>> 24) & 0xff;
      result.set(out, i);
    }

    return pkcs7Unpad(result);
  }
}

function deriveKey(password: string, salt: Uint8Array, keyLength: number): Uint8Array {
  const saltWordArray = CryptoJS.enc.Hex.parse(Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join(''));
  const wordArray = CryptoJS.PBKDF2(password, saltWordArray, {
    keySize: keyLength / 32,
    iterations: PBKDF2_ITERATIONS,
  });
  const bytes = wordArray.toString(CryptoJS.enc.Hex);
  const result = new Uint8Array(bytes.length / 2);
  for (let i = 0; i < result.length; i++) {
    result[i] = parseInt(bytes.substr(i * 2, 2), 16);
  }
  return result;
}

function arrayToUint8Array(arr: number[]): Uint8Array {
  return new Uint8Array(arr);
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function pkcs7Pad(data: Uint8Array, blockSize: number): Uint8Array {
  const padLength = blockSize - (data.length % blockSize);
  const padded = new Uint8Array(data.length + padLength);
  padded.set(data);
  for (let i = data.length; i < padded.length; i++) {
    padded[i] = padLength;
  }
  return padded;
}

function pkcs7Unpad(data: Uint8Array): Uint8Array {
  const padLength = data[data.length - 1];
  return data.slice(0, data.length - padLength);
}

export type Algorithm = '3DES' | 'Serpent' | 'RC6';

export interface EncryptResult {
  ciphertext: string;
  iv: string;
  salt: string;
}

export function encrypt(algorithm: Algorithm, plaintext: string, password: string): EncryptResult {
  const saltWordArray = CryptoJS.lib.WordArray.random(SALT_SIZE);
  const saltHex = saltWordArray.toString(CryptoJS.enc.Hex);
  const saltBytes = arrayToUint8Array(Array.from(saltHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))));

  let keyLength: number;
  switch (algorithm) {
    case '3DES':
      keyLength = 192;
      break;
    case 'Serpent':
      keyLength = 256;
      break;
    case 'RC6':
      keyLength = 256;
      break;
  }

  const key = deriveKey(password, saltBytes, keyLength);
  const ivWordArray = CryptoJS.lib.WordArray.random(IV_SIZE);
  const ivHex = ivWordArray.toString(CryptoJS.enc.Hex);
  const ivBytes = arrayToUint8Array(Array.from(ivHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))));

  let ciphertext: Uint8Array;

  switch (algorithm) {
    case '3DES': {
      const keyHex = Array.from(key).map(b => b.toString(16).padStart(2, '0')).join('');
      const ivHex2 = Array.from(ivBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      const encrypted = CryptoJS.TripleDES.encrypt(plaintext, CryptoJS.enc.Hex.parse(keyHex), {
        iv: CryptoJS.enc.Hex.parse(ivHex2),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });
      const ctWordArray = encrypted.ciphertext;
      const ctBytes = new Uint8Array(ctWordArray.sigBytes);
      for (let i = 0; i < ctWordArray.sigBytes; i++) {
        const byte = (ctWordArray.words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
        ctBytes[i] = byte;
      }
      ciphertext = ctBytes;
      break;
    }
    case 'Serpent': {
      const cipher = new SERPENT();
      cipher.set_key(key);
      cipher.set_iv(ivBytes);
      const plaintextBytes = new TextEncoder().encode(plaintext);
      ciphertext = cipher.encrypt(plaintextBytes);
      break;
    }
    case 'RC6': {
      const rc6 = new RC6();
      rc6.set_key(key);
      rc6.set_iv();
      const plaintextBytes = pkcs7Pad(new TextEncoder().encode(plaintext), 16);
      ciphertext = rc6.encrypt(plaintextBytes);
      break;
    }
  }

  return {
    ciphertext: uint8ArrayToBase64(ciphertext),
    iv: uint8ArrayToBase64(ivBytes),
    salt: uint8ArrayToBase64(saltBytes),
  };
}

export function decrypt(algorithm: Algorithm, encrypted: EncryptResult, password: string): string {
  const saltBytes = base64ToUint8Array(encrypted.salt);
  const ivBytes = base64ToUint8Array(encrypted.iv);
  const ciphertextBytes = base64ToUint8Array(encrypted.ciphertext);

  let keyLength: number;
  switch (algorithm) {
    case '3DES':
      keyLength = 192;
      break;
    case 'Serpent':
      keyLength = 256;
      break;
    case 'RC6':
      keyLength = 256;
      break;
  }

  const key = deriveKey(password, saltBytes, keyLength);
  let plaintext: Uint8Array;

  switch (algorithm) {
    case '3DES': {
      const keyHex = Array.from(key).map(b => b.toString(16).padStart(2, '0')).join('');
      const ivHex = Array.from(ivBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      const ctHex = Array.from(ciphertextBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      const cipherParams = CryptoJS.lib.CipherParams.create({
        ciphertext: CryptoJS.enc.Hex.parse(ctHex),
      });
      const decrypted = CryptoJS.TripleDES.decrypt(cipherParams, CryptoJS.enc.Hex.parse(keyHex), {
        iv: CryptoJS.enc.Hex.parse(ivHex),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });
      return decrypted.toString(CryptoJS.enc.Utf8);
    }
    case 'Serpent': {
      const cipher = new SERPENT();
      cipher.set_key(key);
      cipher.set_iv(ivBytes);
      plaintext = cipher.decrypt(ciphertextBytes);
      return new TextDecoder().decode(plaintext);
    }
    case 'RC6': {
      const rc6 = new RC6();
      rc6.set_key(key);
      rc6.set_iv();
      plaintext = rc6.decrypt(ciphertextBytes);
      return new TextDecoder().decode(plaintext);
    }
  }
}

export function formatOutput(result: EncryptResult): string {
  return JSON.stringify(result);
}

export function parseEncryptedInput(input: string): EncryptResult {
  try {
    return JSON.parse(input);
  } catch {
    throw new Error('Invalid encrypted data format');
  }
}
