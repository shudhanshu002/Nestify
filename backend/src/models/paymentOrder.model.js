import mongoose from 'mongoose';

/**
 * A payment order created by the server (POST /payments/create-order).
 * It records what the order pays for and the server-computed amount, so a
 * booking or extension can only be confirmed with an order that was priced by
 * the server for that exact room/dates and that has not been used before.
 */
const paymentOrderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  purpose: { type: String, enum: ['BOOKING', 'EXTENSION'], required: true },
  amount: { type: Number, required: true }, // INR
  currency: { type: String, default: 'INR' },
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  checkInDate: { type: Date },
  checkOutDate: { type: Date },
  isSimulated: { type: Boolean, default: false },
  status: { type: String, enum: ['CREATED', 'CONSUMED'], default: 'CREATED' },
  consumedAt: { type: Date },
  paymentId: { type: String }
}, { timestamps: true });

const PaymentOrder = mongoose.model('PaymentOrder', paymentOrderSchema);
export default PaymentOrder;
