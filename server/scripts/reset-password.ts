import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import * as readline from 'readline';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'lau_biblio.db');

const SCRYPT_KEYLEN = 64;
const SCRYPT_COST = 16384;
const SCRYPT_BLOCK_SIZE = 8;

function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .scryptSync(password, salt, SCRYPT_KEYLEN, {
      cost: SCRYPT_COST,
      blockSize: SCRYPT_BLOCK_SIZE,
    })
    .toString('hex');
  return { hash, salt };
}

function prompt(query: string): Promise<string> {
  return new Promise((resolve) => {
    process.stdout.write(query);
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.on('line', (line: string) => {
      rl.close();
      resolve(line);
    });
  });
}

function promptPassword(query: string): Promise<string> {
  // TTY: mask input with asterisks using raw mode
  if (process.stdin.isTTY) {
    return new Promise((resolve) => {
      process.stdout.write(query);
      const chars: string[] = [];
      process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdin.setEncoding('utf8');

      process.stdin.on('data', (key: string) => {
        if (key === '\u0003') {
          process.stdout.write('\n');
          process.stdin.pause();
          process.stdin.setRawMode(false);
          process.exit(1);
        }
        if (key === '\r' || key === '\n') {
          process.stdout.write('\n');
          process.stdin.pause();
          process.stdin.setRawMode(false);
          process.stdin.removeAllListeners('data');
          resolve(chars.join(''));
          return;
        }
        if (key === '\u007f' || key === '\b') {
          if (chars.length > 0) {
            chars.pop();
            process.stdout.write('\b \b');
          }
          return;
        }
        chars.push(key);
        process.stdout.write('*');
      });
    });
  }

  // Non-TTY: plain prompt without masking
  return prompt(query);
}

async function readStdinLines(): Promise<string[]> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    process.stdin.on('data', (chunk: Buffer) => chunks.push(chunk));
    process.stdin.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      const lines = text
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      resolve(lines);
    });
    // If stdin already ended (empty pipe), resolve immediately
    if (!process.stdin.isTTY && process.stdin.readable === false) {
      resolve([]);
    }
  });
}

async function main(): Promise<void> {
  console.log('LAU Library — Admin Password Reset');
  console.log('==================================');
  console.log('');
  console.log('IMPORTANT: Stop the app server before running this script.');
  console.log('');

  const { default: initSqlJs } = await import('sql.js');
  const SQL = await initSqlJs({
    locateFile: (file: string) =>
      path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', file),
  });

  const { Database } = SQL;
  const db = new Database(fs.readFileSync(DB_PATH));

  let username: string;
  let password: string;
  let confirm: string;

  if (process.stdin.isTTY) {
    username = await prompt('Username: ');
    password = await promptPassword('New password (min 8 chars): ');
    confirm = await promptPassword('Confirm new password: ');
  } else {
    // Piped input: read all lines at once
    const lines = await readStdinLines();
    if (lines.length < 3) {
      console.error(
        'Usage: echo -e "USERNAME\\nPASSWORD\\nPASSWORD" | npx tsx scripts/reset-password.ts',
      );
      db.close();
      process.exit(1);
    }
    username = lines[0];
    password = lines[1];
    confirm = lines[2];
  }

  if (password !== confirm) {
    console.error('Passwords do not match.');
    db.close();
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('Password must be at least 8 characters.');
    db.close();
    process.exit(1);
  }

  const stmt = db.prepare('SELECT id, username, role, is_active FROM staff WHERE username = ?');
  stmt.bind([username]);
  const rows: Array<{ id: number; username: string; role: string; is_active: number }> = [];
  while (stmt.step()) {
    const row = stmt.get() as unknown[];
    rows.push({
      id: Number(row[0]),
      username: row[1] as string,
      role: row[2] as string,
      is_active: Number(row[3]),
    });
  }
  stmt.free();

  if (rows.length === 0) {
    console.error(`Staff member '${username}' not found.`);
    db.close();
    process.exit(1);
  }

  const staff = rows[0];
  if (staff.is_active !== 1) {
    console.error(`Staff member '${username}' is not active.`);
    db.close();
    process.exit(1);
  }

  const { hash, salt } = hashPassword(password);

  db.exec('BEGIN');
  try {
    const updateStmt = db.prepare('UPDATE staff SET password_hash = ?, salt = ? WHERE id = ?');
    updateStmt.bind([hash, salt, staff.id]);
    updateStmt.run();
    updateStmt.free();

    const auditStmt = db.prepare(
      'INSERT INTO audit_events (staff_id, action, target, detail) VALUES (?, ?, ?, ?)',
    );
    auditStmt.bind([
      staff.id,
      'reset_password',
      `staff:${staff.id}`,
      `Password reset for ${staff.username} (${staff.role})`,
    ]);
    auditStmt.run();
    auditStmt.free();

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Failed to reset password:', err);
    db.close();
    process.exit(1);
  }

  // Persist changes to the database file
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));

  db.close();

  console.log('');
  console.log(`Password reset for ${staff.username} (${staff.role}).`);
  console.log('You can now start the app server and sign in with the new password.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
