const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3000;

// In-memory user storage (for demo only)
const users = [];

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: false,
  })
);

// Home
app.get("/", (req, res) => {
  res.send("Home page");
});

app.post("/signup", async (req, res) => {
  const { username, password } = req.body;

  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    return res.status(400).send("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  users.push({
    username,
    password: hashedPassword,
  });

  res.send("Signup successful");
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(400).send("Invalid credentials");
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(400).send("Invalid credentials");
  }

  req.session.user = user.username;
  res.send("Login successful");
});

app.get("/dashboard", (req, res) => {
  if (!req.session.user) {
    return res.status(401).send("Not logged in");
  }

  res.send(`Welcome ${req.session.user}`);
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.send("Logged out");
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
