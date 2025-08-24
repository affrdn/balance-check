import { createServer } from "./server.js";
import { config } from "./config.js";
import { logger } from "./logger.js";

const app = createServer();

app.listen(config.PORT, () => {
  logger.info(
    `🚀 Server running on http://localhost:${config.PORT} (env: ${config.NODE_ENV})`
  );
});
