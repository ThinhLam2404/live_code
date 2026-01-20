import app from "./app.js";
import { ensureDatabaseExists } from "./config/init-db.js";
import { migrate } from "./config/migrate.js";

const PORT = process.env.PORT || 3000;
await ensureDatabaseExists();
await migrate();
app.listen(PORT, () => {
  console.log(`🚀 API running on port ${PORT}`);
});
