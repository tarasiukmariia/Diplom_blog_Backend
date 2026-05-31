import mongoose, { Schema, Document } from "mongoose";
import { applyBaseSchemaConfig } from "../utils/baseSchemaConfig";

export interface IBooking extends Document {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  artist: mongoose.Types.ObjectId;
  status: 'pending' | 'confirmed' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    message: { type: String },
    artist: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'rejected'],
      default: 'pending',
      required: true,
    },
  },
  { timestamps: true }
);

applyBaseSchemaConfig(bookingSchema);

export default mongoose.model<IBooking>("Booking", bookingSchema);
