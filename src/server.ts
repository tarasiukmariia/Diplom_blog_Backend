import "./utils/loadEnv";
import express from "express";
import bodyParser from "body-parser";
import connectDB from "./config/db";
import userRoutes from "./routes/userRoutes";
import authRoutes from "./routes/authRoutes";
import postRoutes from "./routes/postRoutes";
import galleryRoutes from "./routes/galleryRoutes";
import commentRoutes from "./routes/commentRoutes";
import imageRoutes from "./routes/imageRoutes";
import complaintRoutes from "./routes/complaintRoutes";
import artistRoutes from "./routes/artistRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import subscriptionRoutes from "./routes/subscriptionRoutes";
import chatRoutes from "./routes/chatRoutes";
import { setupSwagger } from "./swagger";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

app.use(cookieParser());
app.use(express.json());

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

connectDB();

setupSwagger(app);

app.use("/api/user", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/artists", artistRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/chat", chatRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
