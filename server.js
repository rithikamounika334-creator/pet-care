import "dotenv/config";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

const petSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    petType: { type: String, required: true, trim: true },
    owner: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    nextVisit: { type: String, required: true }
  },
  { timestamps: true, collection: "pets" }
);

const Pet = mongoose.model("Pet", petSchema);
const Pet = mongoose.model("Pet", petSchema);

app.get("/api/items", async (_req, res) => res.json(await Pet.find().sort({ createdAt: -1 })));
app.post("/api/items", async (req, res) => res.status(201).json(await Pet.create(req.body)));
app.put("/api/items/:id", async (req, res) => {
  const item = await Pet.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after", runValidators: true });
  if (!item) return res.status(404).json({ message: "Pet not found" });
  res.json(item);
});
app.delete("/api/items/:id", async (req, res) => {
  const item = await Pet.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Pet not found" });
  res.json({ message: "Pet deleted" });
});


const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));
app.use((_req, res) => res.sendFile(path.join(distPath, "index.html")));

mongoose
  .connect(process.env.MONGODB_URI, { dbName: "crud_pet_care" })
  .then(() => app.listen(PORT, () => console.log(`Pet Care running on port ${PORT}`)))
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
