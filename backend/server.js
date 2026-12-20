import http from "http";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { connectDB } from "./config/db.js";
import { initializeSocket } from "./sockets/socketIO.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import managementRoutes from "./routes/managementRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config({
    path: "./.env",
});

const app = express();
const server = http.createServer(app);
initializeSocket(server);

app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
    })
);
app.use(morgan("dev"));
app.use(express.json());
app.use(
    express.urlencoded({
        extended: true,
    })
);

app.get("/api/health", (_req, res) => {
    return res.status(200).json({
        success: true,
        service: "TicketRush API",
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/management", managementRoutes);
app.use("/api/v1/management", managementRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/v1/public", publicRoutes);
app.use("/api/user", userRoutes);
app.use("/api/v1/user", userRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    server.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
});
