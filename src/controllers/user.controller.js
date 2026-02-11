import { pool } from "../config/db.js";
import jwt from "jsonwebtoken";


export async function getProfile(req, res) {
  const [rows] = await pool.query(
    "SELECT name, email FROM users WHERE id = ?",
    [req.user.id],
  );

  res.json(rows[0]);
}
export async function getUsers(req, res) {
  const [rows] = await pool.query("SELECT * FROM users");

  res.json(rows);
}

export async function updateProfile(req, res) {
  const { name, email, password } = req.body;

  try {
    // Obtener usuario actual
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ error: "User not found" });

    const updates = [];
    const values = [];

    if (name) { updates.push("name = ?"); values.push(name); }
    if (email) { updates.push("email = ?"); values.push(email); }
    if (password) { updates.push("password = ?"); values.push(bcrypt.hashSync(password, 10)); }

    values.push(req.user.id);

    if (updates.length > 0) {
      await pool.query(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`, values);
    }

    // Generar nuevo token con datos actualizados
    const token = jwt.sign(
      { id: req.user.id, name: name || rows[0].name, email: email || rows[0].email, role: rows[0].role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Enviar cookie HttpOnly actualizada
    res
      .cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
      })
      .json({
        message: "Profile updated successfully",
        user: { id: req.user.id, name: name || rows[0].name, email: email || rows[0].email, role: rows[0].role },
      });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error updating profile" });
  }
}
