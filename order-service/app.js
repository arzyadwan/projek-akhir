// order_service/app.js
require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql2");
const axios = require("axios");

const app = express();
const port = 3004;
const USER_SERVICE_URL = "http://localhost:3001";
const PRODUCT_SERVICE_URL = "http://localhost:3003";

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: "orders_db",
});

app.use(bodyParser.json());

// Endpoint POST yang berkomunikasi dengan layanan lain
app.post("/orders", async (req, res) => {
  const { user_id, product_id, quantity } = req.body;
  if (!user_id || !product_id || !quantity) {
    return res
      .status(400)
      .json({ error: "User ID, product ID, and quantity are required" });
  }

  try {
    const userRes = await axios.get(`${USER_SERVICE_URL}/users/${user_id}`);
    if (userRes.status !== 200) {
      return res.status(404).json({ error: "User not found" });
    }
    const productRes = await axios.get(
      `${PRODUCT_SERVICE_URL}/products/${product_id}`
    );
    if (productRes.status !== 200) {
      return res.status(404).json({ error: "Product not found" });
    }

    connection.query(
      "INSERT INTO orders (user_id, product_id, quantity) VALUES (?, ?, ?)",
      [user_id, product_id, quantity],
      (err, result) => {
        if (err)
          return res.status(500).json({ error: "Failed to create order" });
        res
          .status(201)
          .json({ id: result.insertId, message: "Order created successfully" });
      }
    );
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return res
        .status(404)
        .json({ error: "One or more referenced resources not found" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/orders", (req, res) => {
  connection.query("SELECT * FROM orders", async (err, orders) => {
    if (err) return res.status(500).json({ error: "Database query failed" });

    try {
      const userIds = [...new Set(orders.map((o) => o.user_id))];
      const productIds = [...new Set(orders.map((o) => o.product_id))];

      const usersRes = await axios.post(
        `${USER_SERVICE_URL}/users/get-by-ids`,
        { ids: userIds }
      );
      const usersMap = usersRes.data.reduce((map, user) => {
        map[user.id] = user.username;
        return map;
      }, {});

      const productsRes = await axios.post(
        `${PRODUCT_SERVICE_URL}/products/get-by-ids`,
        { ids: productIds }
      );
      const productsMap = productsRes.data.reduce((map, product) => {
        map[product.id] = product.name;
        return map;
      }, {});

      const ordersWithDetails = orders.map((order) => ({
        id: order.id,
        username: usersMap[order.user_id] || "Unknown User",
        product_name: productsMap[order.product_id] || "Unknown Product",
        quantity: order.quantity,
        order_date: order.order_date,
      }));

      res.json(ordersWithDetails);
    } catch (error) {
      console.error(
        "Error fetching details from other services:",
        error.message
      );
      res.status(500).json({ error: "Failed to retrieve order details" });
    }
  });
});

app.put("/orders/:id", (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  connection.query(
    "UPDATE orders SET quantity = ? WHERE id = ?",
    [quantity, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Failed to update order" });
      if (result.affectedRows === 0)
        return res.status(404).json({ error: "Order not found" });
      res.json({ message: "Order updated successfully" });
    }
  );
});

app.delete("/orders/:id", (req, res) => {
  const { id } = req.params;
  connection.query("DELETE FROM orders WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: "Failed to delete order" });
    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Order not found" });
    res.json({ message: "Order deleted successfully" });
  });
});

app.listen(port, () => {
  console.log(`Order Service running on port ${port}`);
});
