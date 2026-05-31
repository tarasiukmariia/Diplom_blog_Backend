import { Router } from "express";
import { verifyAccessToken, requireRole } from "../middleware/authMiddleware";
import BookingController from "../controllers/bookingController";
import BookingService from "../services/bookingService";
import MailService from "../services/mailService";

const router = Router();
const bookingService = new BookingService();
const mailService = new MailService();
const bookingController = new BookingController(bookingService, mailService);

router.post("/", bookingController.createBooking.bind(bookingController));

router.get(
  "/",
  verifyAccessToken,
  requireRole(["writer"]),
  bookingController.getBookings.bind(bookingController)
);

router.patch(
  "/:id",
  verifyAccessToken,
  requireRole(["writer"]),
  bookingController.updateBookingStatus.bind(bookingController)
);

router.delete(
  "/:id",
  verifyAccessToken,
  requireRole(["writer"]),
  bookingController.deleteBooking.bind(bookingController)
);

export default router;
