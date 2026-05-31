import { Request, Response } from "express";
import BookingService from "../services/bookingService";
import MailService from "../services/mailService";

class BookingController {
  constructor(
    private bookingService: BookingService,
    private mailService: MailService
  ) {}

  async createBooking(req: Request, res: Response) {
    try {
      const { name, email, phone, message, artistId } = req.body;
      if (!name || !email || !artistId) {
        return res.status(400).json({ message: "name, email and artistId are required" });
      }
      const booking = await this.bookingService.createBooking({ name, email, phone, message, artistId });
      const artist = await this.bookingService.findArtistById(artistId);

      if (artist?.email) {
        await this.mailService.sendBookingNotification(artist.email, {
          clientName: name,
          clientEmail: email,
          clientPhone: phone,
          message,
        });
      }

      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async getBookings(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string };
      const bookings = await this.bookingService.getBookingsForArtist(userJwt.id!);
      res.status(200).json(bookings);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async updateBookingStatus(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string; role?: string };
      const { status } = req.body;
      if (!status || !["pending", "confirmed", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status value" });
      }

      const booking = await this.bookingService.findBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      const artistId = booking.artist?.toString();
      if (artistId !== userJwt.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      const updated = await this.bookingService.updateBookingStatus(req.params.id, status);
      res.status(200).json(updated);
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }

  async deleteBooking(req: Request, res: Response) {
    try {
      const userJwt = req.user as { id?: string; role?: string };
      const booking = await this.bookingService.findBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      const artistId = booking.artist?.toString();
      if (artistId !== userJwt.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      await this.bookingService.deleteBooking(req.params.id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "An unknown error occurred" });
      }
    }
  }
}

export default BookingController;
