import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { verifyEmailTransport } from "./services/emailService.js";

const app = createApp();

app.listen(env.port, () => {
  console.log(`Portfolio API listening on http://localhost:${env.port}`);
  void verifyEmailTransport();
});
