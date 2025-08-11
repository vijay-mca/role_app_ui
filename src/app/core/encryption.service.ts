import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class EncryptionService {
  // Strong 32-character ASCII key for AES-256 encryption/decryption
  private secretKey = environment.secretKey;

  /**
   * Encrypts a plaintext string using AES-256-CBC mode with PKCS7 padding.
   * @param plaintext The plain text to encrypt.
   * @param iv The initialization vector (IV) in base64 format.
   * @returns The AES encrypted ciphertext as a base64 encoded string.
   */
  encrypt(plaintext: string, iv: string): string {
    const key = CryptoJS.enc.Utf8.parse(this.secretKey);
    const ivWordArray = CryptoJS.enc.Base64.parse(iv);
    const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
      iv: ivWordArray,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return encrypted.toString();
  }

  /**
   * Decrypts an AES-256-CBC encrypted ciphertext back to plaintext.
   * @param ciphertext The encrypted text in base64 format.
   * @param iv The initialization vector (IV) used during encryption in base64 format.
   * @returns The decrypted plaintext string. Returns empty string if decryption fails.
   */
  decrypt(ciphertext: string, iv: string): string {
    try {
      const key = CryptoJS.enc.Utf8.parse(this.secretKey);
      const ivWordArray = CryptoJS.enc.Base64.parse(iv);
      const decrypted = CryptoJS.AES.decrypt(ciphertext, key, {
        iv: ivWordArray,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      const result = decrypted.toString(CryptoJS.enc.Utf8);
      return result;
    } catch {
      // Decryption failure handled silently by returning empty string
      return '';
    }
  }

  /**
   * Generates a random 16-byte initialization vector (IV) encoded in base64.
   * @returns A base64 string representing the IV.
   */
  generateIv(): string {
    return CryptoJS.enc.Base64.stringify(CryptoJS.lib.WordArray.random(16));
  }
}
