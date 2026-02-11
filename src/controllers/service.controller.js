import { pool } from "../config/db.js";
export async function getById(req, res) {
  const { id } = req.params;

  try {
    const [rows] = await pool.query("SELECT * FROM services WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Servicio no encontrado" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener el servicio" });
  }
}

export async function createOrder(req, res) {
  const { items } = req.body;

  await pool.query("INSERT INTO orders (user_id, items) VALUES (?, ?)", [
    req.user.id,
    JSON.stringify(items),
  ]);

  res.status(201).json({ message: "Pedido creado" });
}

export async function getAll(req, res) {
  const [rows] = await pool.query("SELECT * FROM services");

  res.json(rows);
}
