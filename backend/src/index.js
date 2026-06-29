// Pallab is importing packages
import express from 'express';
import "dotenv/config"
import cors from "cors"
import authRouter from './routes/authRoutes.js';
import { connectDB } from './lib/db.js';
import booksRouter from './routes/booksRoutes.js';
import job from './lib/cron.js'

// Pallab is initializing express app with JSON
job.start();
const app = express();
app.use(express.json());
app.use(cors({origin: "*"}));

// Pallab is creating a output port
const PORT = process.env.PORT || 3000;

// Pallab is just making page Routes
app.use("/api/auth", authRouter)
app.use("/api/books", booksRouter)

// Pallab is just listning the port
app.listen(PORT, ()=> {
    console.log(`Server is up and running on port http://localhost:${PORT}`);
    connectDB();
})