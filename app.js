import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import waterRoute from './routes/waterRoute.js';

dotenv.config();

const app = express();

app.use(cors()); 
app.use(express.json()); 
app.use(express.urlencoded({ extended: false }));

// --- Routes ---
app.get('/', (req, res) => {
    res.send('🌊 Water Level IoT Server is Online!');
});


app.use('/api', waterRoute);

// --- Error Handling (404) ---


app.use(function (err, req, res, next) {
  console.error("🔥 ERROR TERDETEKSI BUND:", err.message);
  console.error(err.stack);

  res.status(err.status || 500).json({
    status: "error",
    message: err.message,
    stack: req.app.get("env") === "development" ? err.stack : undefined,
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});

export default app;