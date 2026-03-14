const amqp = require("amqplib");

const QUEUE_NAME = "logs";
let channel = null;

async function getChannel() {
  if (channel) return channel;
  const conn = await amqp.connect(process.env.AMQP_URL);
  channel = await conn.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  return channel;
}

/**
 * Publishes a single log object to the logs queue as a JSON-encoded message.
 */
async function publishLog(logEntry) {
  const ch = await getChannel();
  const content = Buffer.from(JSON.stringify(logEntry));
  ch.sendToQueue(QUEUE_NAME, content, { persistent: true });
}

/**
 * Reads and returns every message currently in the logs queue,
 * acknowledging (removing) each one. Returns an array of log objects.
 */
async function consumeAllLogs() {
  const ch = await getChannel();
  const { messageCount } = await ch.checkQueue(QUEUE_NAME);
  const logs = [];

  for (let i = 0; i < messageCount; i++) {
    const msg = await ch.get(QUEUE_NAME, { noAck: false });
    if (!msg) break;
    try {
      logs.push(JSON.parse(msg.content.toString()));
    } catch {
      logs.push({ raw: msg.content.toString() });
    }
    ch.ack(msg);
  }

  return logs;
}

module.exports = { publishLog, consumeAllLogs };
