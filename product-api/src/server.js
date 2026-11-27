require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

async function start() {
  for (const key of ["MONGO_URI", "JWT_SECRET"]) {
    if (!process.env[key]) {
      console.error(`Missing ${key} in .env`);
      process.exit(1);
    }
  }

  await connectDB();

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error("Could not start the server:", err.message);
  process.exit(1);
});