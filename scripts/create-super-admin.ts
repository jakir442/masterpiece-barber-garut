import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { connectDB } from "../src/lib/db";
import User from "../src/models/user";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;
const BCRYPT_SALT_ROUNDS = 12;

const terminal = createInterface({
  input: stdin,
  output: stdout,
});

function ask(question: string): Promise<string> {
  return terminal.question(question);
}

async function askPassword(question: string): Promise<string> {
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new Error("Script membutuhkan terminal interaktif untuk memasukkan password.");
  }

  const wasRaw = stdin.isRaw;
  let password = "";

  stdout.write(question);

  stdin.setRawMode(true);
  stdin.resume();

  try {
    while (true) {
      const input = await new Promise<Buffer>((resolve, reject) => {
        const onData = (data: Buffer) => {
          cleanup();
          resolve(data);
        };

        const onSigint = () => {
          cleanup();
          reject(new Error("Input dibatalkan."));
        };

        const cleanup = () => {
          stdin.removeListener("data", onData);
          stdin.removeListener("SIGINT", onSigint);
        };

        stdin.once("data", onData);
        stdin.once("SIGINT", onSigint);
      });

      let submitted = false;

      for (const character of input.toString("utf8")) {
        if (character === "\u0003") {
          throw new Error("Input dibatalkan.");
        }

        if (character === "\r" || character === "\n") {
          submitted = true;
          break;
        }

        if (character === "\u007f" || character === "\b") {
          password = password.slice(0, -1);
          continue;
        }

        if (character >= " " && character !== "\u007f") {
          password += character;
        }
      }

      if (submitted) {
        stdout.write("\n");
        return password;
      }
    }
  } finally {
    stdin.setRawMode(wasRaw ?? false);
    stdin.pause();
  }
}

async function main(): Promise<void> {
  console.log("\n=== Masterpiece Barber | Create Super Admin ===\n");

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI belum diatur di file .env.local.");
  }

  const name = (await ask("Nama owner: ")).trim();
  const email = (await ask("Email owner: ")).trim().toLowerCase();

  if (name.length < 2 || name.length > 100) {
    throw new Error("Nama harus terdiri dari 2–100 karakter.");
  }

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Format email tidak valid.");
  }

  const password = await askPassword(`Password (minimal ${MIN_PASSWORD_LENGTH} karakter): `);

  const confirmation = await askPassword("Ulangi password: ");

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password harus minimal ${MIN_PASSWORD_LENGTH} karakter.`);
  }

  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    throw new Error("Password tidak boleh melebihi 72 byte.");
  }

  if (password !== confirmation) {
    throw new Error("Konfirmasi password tidak cocok.");
  }

  await connectDB();

  // Beberapa akun Super Admin diperbolehkan.
  // Email tetap harus unik untuk semua role.
  const existingUser = await User.exists({ email });

  if (existingUser) {
    throw new Error("Email tersebut sudah terdaftar. Gunakan email yang berbeda.");
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "super_admin",
    branchId: null,
    active: true,
  });

  console.log("\nSuper Admin berhasil dibuat.");
  console.log(`ID    : ${user._id.toString()}`);
  console.log(`Nama  : ${user.name}`);
  console.log(`Email : ${user.email}`);
  console.log("Role  : super_admin");
  console.log("Password tidak ditampilkan.");
}

main()
  .catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";

    console.error("\nGagal membuat Super Admin:", message);
    process.exitCode = 1;
  })
  .finally(async () => {
    terminal.close();

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
