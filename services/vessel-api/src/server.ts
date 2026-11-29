
import "dotenv/config";

import { app } from "./app.js";
import { connectAIS } from "./ais/aisClient.js";
import { testDatabaseConnection } from "./config/db.js";
import { initializeOperations } from "./operations/scenarioRepository.js";
import { checkProductionDatabase } from "./config/productionDatabase.js";

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    await testDatabaseConnection();
    if (process.env.NODE_ENV === "production") {
      // Never migrate, backfill or seed the existing production database at boot.
      await checkProductionDatabase();
    } else {
      await initializeOperations();
    }

    app.listen(PORT, () => {
      console.log(
        `PortPower API running at http://localhost:${PORT}`
      );

      connectAIS();
    });
  } catch (error) {
    console.error("Failed to start PortPower API:",
      error instanceof Error && error.name === "ProductionDatabaseError"
        ? error.message : "Database connection or initialization failed");
    process.exit(1);
  }
}

startServer();
