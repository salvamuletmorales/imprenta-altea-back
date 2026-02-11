import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

export async function register(req, res) {
  const { name, email, password } = req.body;

  const hashed = bcrypt.hashSync(password, 10);

  try {
    await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?,?)",
      [name, email, hashed,'user'],
    );

    res.status(201).json({ message: "Usuario registrado" });
 } catch {
    res.status(400).json({ error: "Email ya registrado" });
  } 
}

export async function login(req, res) {
  const { email, password } = req.body;

  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];

  if (!user) return res.status(401).json({ error: "Credenciales inválidas" });

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) return res.status(401).json({ error: "Credenciales inválidas" });

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role,name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  // Guardar JWT en HttpOnly cookie
  res.cookie('token', token, {
    httpOnly: true,       
    secure: process.env.NODE_ENV === 'production', // solo https en producción
    sameSite: 'strict',   // protege CSRF
    maxAge: 24 * 60 * 60 * 1000 // 1 día
  });


  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}

export async function me(req, res) {
  const token = req.cookies.token;

  if (!token) return res.status(401).json({ error: "No autorizado" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Puedes incluso volver a consultar la DB si quieres datos actualizados
    res.json({
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name,
    });
  } catch (err) {
    res.status(401).json({ error: "Token inválido o expirado" });
  }
}

export function logout(req, res) {
  res.clearCookie("token", {
    httpOnly: true,                          // la misma configuración que al crearla
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  res.json({ message: "Sesión cerrada correctamente" });
}