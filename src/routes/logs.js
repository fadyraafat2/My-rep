const express = require("express");
const { randomUUID } = require("crypto");
const { requireAuth } = require("../middleware/auth");
const { publishLog, consumeAllLogs } = require("../rabbitmq");

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// POST /logs — submit a new log entry
router.post("/", async (req, res) => {
  const { level, message } = req.body;

  // Validate required fields
  if (!level || !message) {
    return res.status(400).json({ error: "Both 'level' and 'message' fields are required" });
  }

  const logEntry = {
    id: randomUUID(),
    level,
    message,
    userId: req.user.sub,
    timestamp: new Date().toISOString(),
  };

  try {
    await publishLog(logEntry);
    return res.status(201).json(logEntry);
  } catch (err) {
    console.error("RabbitMQ publish error:", err);
    return res.status(500).json({ error: "Failed to publish log to RabbitMQ" });
  }
});

// GET /logs — drain and return all queued logs (destructive read)
router.get("/", async (req, res) => {
  try {
    const logs = await consumeAllLogs();
    return res.status(200).json(logs);
  } catch (err) {
    console.error("RabbitMQ consume error:", err);
    return res.status(500).json({ error: "Failed to consume logs from RabbitMQ" });
  }
});

module.exports = router;
