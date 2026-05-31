import BookingModel, { IBooking } from "../models/bookingModel";
import mongoose from "mongoose";
import UserModel, { IUser } from "../models/userModel";

class BookingService {
  async createBooking(data: {
    name: string;
    email: string;
    phone: string;
    message?: string;
    artistId: string;
  }): Promise<IBooking> {
    const booking = new BookingModel({
      name: data.name,
      email: data.email,
      phone: data.phone,
      message: data.message,
      artist: new mongoose.Types.ObjectId(data.artistId),
    });
    return booking.save();
  }

  async getBookingsForArtist(artistId: string): Promise<IBooking[]> {
    return BookingModel.find({ artist: artistId }).sort({ createdAt: -1 });
  }

  async getAllBookings(): Promise<IBooking[]> {
    return BookingModel.find()
      .populate("artist", "username")
      .sort({ createdAt: -1 });
  }

  async updateBookingStatus(
    id: string,
    status: "pending" | "confirmed" | "rejected"
  ): Promise<IBooking | null> {
    return BookingModel.findByIdAndUpdate(id, { status }, { new: true });
  }

  async findBookingById(id: string): Promise<IBooking | null> {
    return BookingModel.findById(id);
  }

  async deleteBooking(id: string): Promise<void> {
    await BookingModel.findByIdAndDelete(id);
  }

  async findArtistById(artistId: string): Promise<IUser | null> {
    if (!mongoose.Types.ObjectId.isValid(artistId)) return null;

    return UserModel.findOne({ _id: artistId, role: "writer" });
  }
}

export default BookingService;
