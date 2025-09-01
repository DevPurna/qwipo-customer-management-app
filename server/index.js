const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// Connect to SQLite database (will create if not exists)
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

// Create tables if they don't exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone_number TEXT NOT NULL UNIQUE
    )`);

  db.run(`CREATE TABLE IF NOT EXISTS addresses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER,
        address_details TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT NOT NULL,
        pin_code TEXT NOT NULL,
        FOREIGN KEY(customer_id) REFERENCES customers(id)
    )`);
});

// Test route
app.get("/", (req, res) => {
  res.send("Customer Management API is running");
});

// // GET all customers
// app.get("/api/customers", (req, res) => {
//   const sql = "SELECT * FROM customers";
//   db.all(sql, [], (err, rows) => {
//     if (err) {
//       res.status(400).json({ error: err.message });
//       return;
//     }
//     res.json({
//       message: "success",
//       data: rows,
//     });
//   });
// });

// POST /api/customers - Create a new customer
app.post("/api/customers", (req, res) => {
  const { first_name, last_name, phone_number } = req.body;

  // Basic validation
  if (!first_name || !last_name || !phone_number) {
    res.status(400).json({
      error: "Please provide first_name, last_name, and phone_number",
    });
    return;
  }

  const sql = `INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)`;
  const params = [first_name, last_name, phone_number];

  db.run(sql, params, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    // Return the newly created customer id
    res.json({
      message: "Customer created successfully",
      data: { id: this.lastID, first_name, last_name, phone_number },
    });
  });
});

// GET /api/customers/:id - Get customer details by ID
app.get("/api/customers/:id", (req, res) => {
  const customerId = req.params.id;
  const sql = "SELECT * FROM customers WHERE id = ?";
  db.get(sql, [customerId], (err, row) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: "Customer not found" });
      return;
    }
    res.json({
      message: "success",
      data: row,
    });
  });
});

// GET /api/customers?search=...&page=...&limit=...
app.get("/api/customers", (req, res) => {
  const search = req.query.search || "";
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const offset = (page - 1) * limit;
  const searchParam = `%${search}%`;

  const countSql = `SELECT COUNT(*) AS count FROM customers WHERE 
        first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ?`;

  db.get(countSql, [searchParam, searchParam, searchParam], (err, countRow) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    const total = countRow.count;

    const sql = `SELECT * FROM customers WHERE 
            first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ?
            ORDER BY id DESC
            LIMIT ? OFFSET ?`;

    db.all(
      sql,
      [searchParam, searchParam, searchParam, limit, offset],
      (err, rows) => {
        if (err) {
          res.status(400).json({ error: err.message });
          return;
        }
        res.json({
          message: "success",
          data: rows,
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
          },
        });
      }
    );
  });
});

// GET /api/customers/:id/addresses - Get all addresses for a customer
app.get("/api/customers/:id/addresses", (req, res) => {
  const customerId = req.params.id;
  const sql = "SELECT * FROM addresses WHERE customer_id = ?";
  db.all(sql, [customerId], (err, rows) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      message: "success",
      data: rows,
    });
  });
});

// POST /api/customers/:id/addresses - Add new address for customer
app.post("/api/customers/:id/addresses", (req, res) => {
  const customerId = req.params.id;
  const { address_details, city, state, pin_code } = req.body;

  if (!address_details || !city || !state || !pin_code) {
    res.status(400).json({ error: "Please provide all address fields" });
    return;
  }

  // Check if customer exists first
  db.get("SELECT * FROM customers WHERE id = ?", [customerId], (err, row) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: "Customer not found" });
      return;
    }

    const sql = `INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)`;
    const params = [customerId, address_details, city, state, pin_code];

    db.run(sql, params, function (err) {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.json({
        message: "Address added successfully",
        data: {
          id: this.lastID,
          customer_id: customerId,
          address_details,
          city,
          state,
          pin_code,
        },
      });
    });
  });
});

// PUT /api/customers/:id - Update customer info
app.put("/api/customers/:id", (req, res) => {
  const customerId = req.params.id;
  const { first_name, last_name, phone_number } = req.body;

  if (!first_name || !last_name || !phone_number) {
    res.status(400).json({
      error: "Please provide first_name, last_name, and phone_number",
    });
    return;
  }

  const sql = `UPDATE customers SET first_name = ?, last_name = ?, phone_number = ? WHERE id = ?`;
  const params = [first_name, last_name, phone_number, customerId];

  db.run(sql, params, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: "Customer not found" });
      return;
    }
    res.json({ message: "Customer updated successfully" });
  });
});

// DELETE /api/customers/:id - Delete customer and their addresses
app.delete("/api/customers/:id", (req, res) => {
  const customerId = req.params.id;

  // Delete addresses first (foreign key constraint)
  db.run(
    "DELETE FROM addresses WHERE customer_id = ?",
    [customerId],
    function (err) {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }

      // Delete customer
      db.run(
        "DELETE FROM customers WHERE id = ?",
        [customerId],
        function (err) {
          if (err) {
            res.status(400).json({ error: err.message });
            return;
          }
          if (this.changes === 0) {
            res.status(404).json({ error: "Customer not found" });
            return;
          }
          res.json({
            message: "Customer and their addresses deleted successfully",
          });
        }
      );
    }
  );
});

// PUT /api/addresses/:addressId - Update address
app.put("/api/addresses/:addressId", (req, res) => {
  const addressId = req.params.addressId;
  const { address_details, city, state, pin_code } = req.body;

  if (!address_details || !city || !state || !pin_code) {
    res.status(400).json({ error: "Please provide all address fields" });
    return;
  }

  const sql = `UPDATE addresses SET address_details = ?, city = ?, state = ?, pin_code = ? WHERE id = ?`;
  const params = [address_details, city, state, pin_code, addressId];

  db.run(sql, params, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: "Address not found" });
      return;
    }
    res.json({ message: "Address updated successfully" });
  });
});

// DELETE /api/addresses/:addressId - Delete address
app.delete("/api/addresses/:addressId", (req, res) => {
  const addressId = req.params.addressId;

  db.run("DELETE FROM addresses WHERE id = ?", [addressId], function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: "Address not found" });
      return;
    }
    res.json({ message: "Address deleted successfully" });
  });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
