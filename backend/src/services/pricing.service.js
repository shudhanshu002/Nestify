/**
 * Server-side pricing. Every amount charged to a tenant is computed here from
 * the room's stored price, never taken from the client.
 *
 * Room basePrice is a per-night price (product decision, Dec 2026); the UI
 * labels prices "/night". Set PRICE_UNIT to 'MONTH' to charge basePrice per
 * 30 nights instead.
 */
export const PRICE_UNIT = 'NIGHT'; // 'NIGHT' | 'MONTH'
export const BOOKING_SERVICE_FEE = 149;
const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (value) => {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const countNights = (checkIn, checkOut) => {
  const start = startOfDay(checkIn);
  const end = startOfDay(checkOut);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
  return Math.round((end - start) / DAY_MS);
};

export const nightlyRate = (room) => {
  const base = Number(room?.basePrice) || 0;
  return PRICE_UNIT === 'MONTH' ? base / 30 : base;
};

/** Total for a new stay: rent for every night plus the booking service fee. */
export const computeStayAmount = (room, checkIn, checkOut) => {
  const nights = countNights(checkIn, checkOut);
  if (nights <= 0) throw new Error('INVALID_DATES');
  const rate = nightlyRate(room);
  if (rate <= 0) throw new Error('INVALID_ROOM_PRICE');
  return {
    nights,
    rate,
    rent: Math.round(rate * nights),
    serviceFee: BOOKING_SERVICE_FEE,
    total: Math.round(rate * nights) + BOOKING_SERVICE_FEE
  };
};

/** Extra rent for pushing an existing booking's check-out date later. */
export const computeExtensionAmount = (room, booking, newCheckOut) => {
  const currentCheckOut = startOfDay(booking.checkOutDate);
  const target = startOfDay(newCheckOut);
  if (isNaN(target.getTime()) || target <= currentCheckOut) throw new Error('INVALID_DATES');
  const additionalDays = Math.max(1, Math.ceil((target - currentCheckOut) / DAY_MS));
  const dailyRate = nightlyRate(room) || Math.round((booking.totalAmount || 0) / 30);
  return {
    currentCheckOut,
    targetCheckOut: target,
    additionalDays,
    dailyRate,
    additionalAmount: Math.round(additionalDays * dailyRate)
  };
};

export const sameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime();
