import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../db.js";

export async function registerUser(name, email, password) {
  // Validate email
  const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  if (!emailRegex.test(email)) throw new Error("Invalid email format");

  // Check duplicate email
  const checkEmail = await pool.query("SELECT email FROM users WHERE email = $1", [email]);
  if (checkEmail.rows.length > 0) throw new Error("Email is already taken");

  // Check password length
  if (password.length < 8) throw new Error("Password must be at least 8 characters long");

  // Hash password
  const hashed = await bcrypt.hash(password, 10);

  // Insert user
  const result = await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role",
    [name, email, hashed]
  );

  return result.rows[0];
}

export async function loginUser(email, password) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (!result.rows.length) throw new Error("Invalid email or password");

  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new Error("Invalid email or password");

  if (!process.env.JWT_SECRET) throw new Error("JWT secret not configured");

  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}
