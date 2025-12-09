// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from 'http'; // 1. Import the built-in http module
import { Server } from 'socket.io'; // 2. Import the Server from socket.io

import authRoutes from "./routes/authRoutes.js";
import issueRoutes from "./routes/issueRoutes.js";
import voteRoutes from "./routes/voteRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
dotenv.config();
const app = express();

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins for simplicity. In production, restrict this to your frontend's URL.
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    req.io = io;
    next();
});
// Routes
app.use("/auth", authRoutes);
app.use("/issues", issueRoutes);
app.use("/votes", voteRoutes);
app.use("/stats", statsRoutes);
// Health check
app.get("/", (req, res) => {
    res.send("✅ City Reporter API is running");
});

io.on('connection', (socket) => {
    console.log('🚀 A user connected via WebSocket:', socket.id);
    socket.on('disconnect', () => {
        console.log('🔥 A user disconnected:', socket.id);
    });
});

// Start server
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
