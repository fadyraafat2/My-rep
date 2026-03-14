const express = require("express");
const logsRouter = require("./routes/logs");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Health check route
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Mount logs router
app.use("/logs", logsRouter);

// Start server
app.listen(PORT, () => {
  console.log(`Log Service running on port ${PORT}`);
});
