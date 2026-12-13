import mongoose from "mongoose";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import app from "./app.js";

async function startServer() {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    console.log(`AgencyFlow server running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Closing server gracefully...`);
    server.close(async () => {
      await mongoose.connection.close();
      console.log("Database connection closed. Exiting.");
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer();
