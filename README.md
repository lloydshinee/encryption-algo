# CryptoEncrypt - Military-Grade Encryption App

A modern web-based encryption application that provides three powerful encryption algorithms with a sleek, professional interface. Built with Next.js, React, and TypeScript.

## Overview

CryptoEncrypt is a web application that allows users to securely encrypt and decrypt sensitive data using three different encryption algorithms. The app provides a user-friendly interface for both technical and non-technical users to protect their information with industry-standard cryptographic techniques.

## Features

- **Three Encryption Algorithms**: 3DES, Serpent, and RC6
- **Secure Key Derivation**: PBKDF2 with 100,000 iterations
- **Modern UI**: Dark-themed, responsive interface with visual feedback
- **Easy Mode Switching**: Toggle between encryption and decryption
- **Copy to Clipboard**: One-click copying of encrypted results
- **Input Validation**: Real-time error checking and feedback
- **Export Options**: JSON-formatted encrypted data for storage/transfer

## Usage

### Encryption Process

1. Select "Encrypt" mode
2. Choose an algorithm (3DES, Serpent, or RC6)
3. Enter a strong password
4. Input plaintext to encrypt
5. Click "Encrypt Data"
6. Copy the JSON output containing ciphertext, IV, and salt

### Decryption Process

1. Select "Decrypt" mode
2. Choose the same algorithm used for encryption
3. Enter the exact password used during encryption
4. Paste the full JSON encrypted data
5. Click "Decrypt Data"
6. View the original plaintext

## Architecture

The application follows a clean separation of concerns:

```
algo/
├── app/                    # Next.js app router pages
│   ├── page.tsx           # Main application interface
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/ui/          # Reusable UI components
├── lib/                    # Core business logic
│   └── crypto.ts          # Encryption/decryption implementation
└── package.json           # Dependencies and scripts
```

### Key Components

- **`lib/crypto.ts`**: Core encryption/decryption logic (326 lines)
- **`app/page.tsx`**: Main React component with UI logic (270 lines)
- **UI Components**: Card, Button, Input, Textarea, Label, Separator

## Algorithms Explained

### 3DES (Triple Data Encryption Standard)

**Key Size**: 192 bits (3 × 64-bit keys)  
**Block Size**: 64 bits  
**Mode**: CBC (Cipher Block Chaining)  
**Padding**: PKCS7

3DES applies the DES algorithm three times to each data block, using either two or three different keys. It's more secure than DES but slower due to triple processing. The implementation here uses three keys for maximum security.

**Process**:

1. Derive 192-bit key using PBKDF2 from password + salt
2. Generate random 16-byte IV for CBC mode
3. Split key into three 64-bit DES keys
4. For each 64-bit block: Encrypt → Decrypt → Encrypt (EDE)
5. Chain blocks using CBC mode with IV

### Serpent

**Key Size**: 256 bits  
**Block Size**: 128 bits  
**Structure**: Substitution-permutation network  
**Rounds**: 32

Serpent was a finalist in the AES competition. It's known for its high security margin and conservative design. The algorithm uses 32 rounds with 4-bit S-boxes, providing excellent resistance to both linear and differential cryptanalysis.

**Process**:

1. Derive 256-bit key using PBKDF2
2. Perform initial permutation on plaintext
3. For 32 rounds:
   - XOR with round key
   - Apply S-box substitution
   - Linear transformation
4. Final permutation
5. Uses CBC mode with random IV

### RC6

**Key Size**: 256 bits  
**Block Size**: 128 bits  
**Rounds**: 20  
**Structure**: Feistel network with data-dependent rotations

RC6 was another AES finalist, based on the RC5 design. It's optimized for both software and hardware implementations, featuring data-dependent rotations that provide good resistance to timing attacks.

**Process**:

1. Derive 256-bit key using PBKDF2
2. Expand key into 44 32-bit words using key schedule
3. For each 128-bit block:
   - Load into four 32-bit registers (A, B, C, D)
   - Perform 20 rounds with data-dependent rotations
   - Use quadratic function: f(x) = x × (2x + 1)
4. PKCS7 padding for variable-length data

## Technical Implementation

### Key Management

```typescript
const PBKDF2_ITERATIONS = 100000; // High iteration count for security
const SALT_SIZE = 16; // 128-bit random salt
const IV_SIZE = 16; // 128-bit initialization vector
```

Key derivation uses PBKDF2 with 100,000 iterations, making brute-force attacks computationally expensive even with weak passwords.

### Data Flow

1. **Password + Random Salt** → PBKDF2 → Encryption Key
2. **Plaintext + Key + Random IV** → Algorithm → Ciphertext
3. **Output**: {ciphertext, iv, salt} as base64 strings in JSON format

### Crypto Library (`lib/crypto.ts`)

The core library provides:

- `encrypt(algorithm, plaintext, password)`: Returns EncryptResult
- `decrypt(algorithm, encrypted, password)`: Returns plaintext string
- TypeScript interfaces for type safety
- Helper functions for encoding/decoding

### Error Handling

- Invalid JSON parsing during decryption
- Missing password or input text
- Algorithm-specific errors with descriptive messages

## Algorithm Comparison

| Feature | 3DES | Serpent | RC6 |
|---------|------|---------|-----|
| **Key Size** | 192 bits | 256 bits | 256 bits |
| **Block Size** | 64 bits | 128 bits | 128 bits |
| **Rounds** | 48 (16×3) | 32 | 20 |
| **Structure** | Feistel (Triple DES) | SPN | Feistel |
| **AES Finalist** | No | Yes (1998) | Yes (1998) |
| **Security Margin** | Moderate | High | High |
| **Speed** | Slowest | Moderate | Fastest |

### When to Use Each

- **3DES**: Legacy systems, backward compatibility. Not recommended for new applications.
- **Serpent**: Maximum security. Best for long-term protection and high-security requirements.
- **RC6**: Balanced choice. Good performance with strong security, ideal for general use.
