import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Fix __dirname in ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Step 2: Serve videos as static files
app.use("/videos", express.static(path.join(__dirname, "Video")));

// ✅ Load videos from backend/videos folder automatically
function loadVideosFromFolder() {
  const videosDir = path.join(__dirname, "Video");

  if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir);
  }

  const files = fs
    .readdirSync(videosDir)
    .filter((f) => f.toLowerCase().endsWith(".mp4"));

  return files.map((filename, index) => ({
    id: String(index + 1),
    title: filename,
    videoUrl: `http://localhost:5000/videos/${filename}`,
    posterUrl: `https://dummyimage.com/400x700/e5e7eb/111827.png&text=Video+${index + 1}`,
    likes: 0,
    shares: 0
  }));
}

let videos = loadVideosFromFolder();

// ✅ GET /videos (API)
app.get("/api/videos", (req, res) => {
  res.json({ success: true, data: videos });
});

// ✅ POST /like
app.post("/api/like", (req, res) => {
  const { videoId } = req.body;

  videos = videos.map((v) =>
    v.id === videoId ? { ...v, likes: v.likes + 1 } : v
  );

  res.json({ success: true, message: "Liked", videoId });
});

// ✅ POST /share
app.post("/api/share", (req, res) => {
  const { videoId } = req.body;

  videos = videos.map((v) =>
    v.id === videoId ? { ...v, shares: v.shares + 1 } : v
  );

  res.json({ success: true, message: "Shared", videoId });
});

// ✅ Refresh videos list (optional)
app.get("/api/refresh", (req, res) => {
  videos = loadVideosFromFolder();
  res.json({ success: true, message: "Videos refreshed", count: videos.length });
});

app.listen(5000, () => {
  console.log("✅ Backend running on http://localhost:5000");
 });
