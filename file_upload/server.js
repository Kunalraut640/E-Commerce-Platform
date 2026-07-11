import express from "express";
import connectDB from "./config/db.js";
import studentRoutes from "./routes/studentRoutes.js";
import fileUpload from "express-fileupload";
import { v2 as cloudinary } from "cloudinary";

const app = express();

// 🔹 cloudinary config
cloudinary.config({
  cloud_name: "dpzwqckz9",
  api_key: "991784471728642",
  api_secret: "GUKmc6Eh_KvxTmqWYiuk7mUKtws",
});

// 🔹 middleware (VERY IMPORTANT ORDER)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "./tmp",   // ✅ WINDOWS SAFE
  })
);

// 🔹 view engine
app.set("view engine", "ejs");

// 🔹 DB
connectDB();

// 🔹 routes
app.use("/api/students", studentRoutes);

// 🔹 home
app.get("/", (req, res) => {
  res.render("index");
});

// 🔹 upload route
app.post("/upload", async (req, res) => {
  try {
    // ✅ DEBUG LINE
    console.log("FILES:", req.files);

    if (!req.files || !req.files.image) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const image = req.files.image;

    const result = await cloudinary.uploader.upload(
      image.tempFilePath,
      { folder: "students" }
    );

    res.json({
      success: true,
      public_id: result.public_id,
      url: result.secure_url,
    });

  } catch (error) {
    console.error("Cloudinary error:", error);
    res.status(500).json({ error: "Upload failed" });
  }
});

app.listen(1000, () => {
  console.log("Server working on http://localhost:10000");
});
