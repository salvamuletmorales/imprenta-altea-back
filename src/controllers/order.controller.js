import { pool } from "../config/db.js";

export async function createOrder(req, res) {
  const { serviceId, cantidad, userId } = req.body;

  if (req.user.id !== userId) {
    return res.status(403).json({ error: "No puedes crear pedidos para otro usuario" });
  }

  try {
  
    const [serviceRows] = await pool.query("SELECT * FROM services WHERE id = ?", [serviceId]);
    if (serviceRows.length === 0) {
      return res.status(404).json({ error: "Servicio no encontrado" });
    }

    const service = serviceRows[0];

    const total = service.price ? service.price * cantidad : 0;

    // Insertar pedido
    const [result] = await pool.query(
      "INSERT INTO orders (user_id, service_id, quantity, total_price, state, created_at) VALUES (?, ?, ?, ?, ?, NOW())",
      [userId, serviceId, cantidad, total, "Pendiente"]
    );

    res.status(201).json({
      message: "Pedido creado correctamente",
      orderId: result.insertId,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al crear el pedido" });
  }
}

export async function myOrders(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT o.id, o.service_id, o.quantity, o.total_price, o.state, o.created_at, s.title AS service " +
      "FROM orders o " +
      "JOIN services s ON o.service_id = s.id " +
      "WHERE o.user_id = ?",
      [req.user.id]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener los pedidos" });
  }
}

export async function cancelOrder(req, res) {
  const { id } = req.params; // id del pedido

  try {
    // Verificar que el pedido existe y pertenece al usuario autenticado
    const [rows] = await pool.query("SELECT * FROM orders WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    const pedido = rows[0];

    if (pedido.user_id !== req.user.id) {
      return res.status(403).json({ error: "No puedes cancelar un pedido que no es tuyo" });
    }

    if (pedido.state === "Cancelado") {
      return res.status(400).json({ error: "El pedido ya está cancelado" });
    }

   
    await pool.query("UPDATE orders SET state = ? WHERE id = ?", ["Cancelado", id]);

    res.json({ message: "Pedido cancelado correctamente" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al cancelar el pedido" });
  }
}
