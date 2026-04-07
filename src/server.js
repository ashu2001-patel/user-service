require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const animalRoutes = require("./routes/animal.routes");

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/animal", animalRoutes);

app.get("/", (req, res) => res.send("Animal service is running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Animal service listening on port ${PORT}`));