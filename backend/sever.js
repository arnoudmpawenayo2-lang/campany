const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = "secret123";

// 🔹 DB connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "campany"
});

db.connect(err => {
  if (err) {
    console.log("DB Error:", err);
  } else {
    console.log("MySQL Connected");
  }
});

// 🔐 AUTH MIDDLEWARE (MUST BE FIRST)
const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) return res.status(403).json("No token");

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(401).json("Invalid token");
    req.userId = decoded.id;
    next();
  });
};



// 🔐 LOGIN (NO TOKEN HERE)
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    (err, result) => {
      if (err) return res.json(err);

      if (result.length === 0) {
        return res.status(401).json({ message: "User not found" });
      }

      const user = result[0];

      if (password !== user.password) {
        return res.status(401).json({ message: "Wrong password" });
      }

      const token = jwt.sign({ id: user.id }, SECRET_KEY, {
        expiresIn: "1h"
      });

      res.json({ token });
    }
  );
});



// 🔹 GET students (protected)
app.get("/students", verifyToken, (req, res) => {
  db.query("SELECT * FROM student", (err, result) => {
    if (err) return res.json(err);
    res.json(result);
  });
});

// 🔹 ADD student
app.post("/students", verifyToken, (req, res) => {
  const { name, address, location } = req.body;

  db.query(
    "INSERT INTO student (name, address, location) VALUES (?, ?, ?)",
    [name, address, location],
    (err, result) => {
      if (err) return res.json(err);
      res.json({ message: "Student added" });
    }
  );
});

// 🔹 UPDATE student
app.put("/students/:id", verifyToken, (req, res) => {
  const id = req.params.id;
  const { name, address, location } = req.body;

  db.query(
    "UPDATE student SET name=?, address=?, location=? WHERE id=?",
    [name, address, location, id],
    (err, result) => {
      if (err) return res.json(err);
      res.json({ message: "Student updated" });
    }
  );
});

// 🔹 DELETE student
app.delete("/students/:id", verifyToken, (req, res) => {
  const id = req.params.id;

  db.query(
    "DELETE FROM student WHERE id=?",
    [id],
    (err, result) => {
      if (err) return res.json(err);
      res.json({ message: "Student deleted" });
    }
  );
});

// 🔹 START SERVER
app.listen(5000, () => {
  console.log("Server running on port 5000");
});