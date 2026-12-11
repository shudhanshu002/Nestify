import crypto from 'crypto';
import mongoose from 'mongoose';
import Verification from '../models/verification.model.js';

// Generate a random 6-digit numeric OTP
export const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Save OTP record to database
 * @param {string|null} userId - optional user ObjectId
 * @param {string} target - email or phone number
 * @param {string} type - 'EMAIL_VERIFICATION' | 'PHONE_VERIFICATION' | 'LOGIN_OTP' | 'PASSWORD_RESET'
 */
export const sendOTP = async (userId, target, type) => {
  const otp = generateOTP();
  const cleanTarget = (target || '').toLowerCase().trim();

  // Clear any existing pending verification codes for this target and type
  const filter = { type };
  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    filter.$or = [{ userId }, { target: cleanTarget }];
  } else {
    filter.target = cleanTarget;
  }
  await Verification.deleteMany(filter);

  await Verification.create({
    userId: (userId && mongoose.Types.ObjectId.isValid(userId)) ? userId : undefined,
    target: cleanTarget,
    type,
    otp
  });

  return otp;
};

/**
 * Verify OTP against database
 * @param {string} targetOrUserId - email/phone or userId
 * @param {string} otp - 6-digit OTP
 * @param {string} type - verification type
 */
export const MAX_OTP_ATTEMPTS = 5;

export const verifyOTP = async (targetOrUserId, otp, type) => {
  if (!targetOrUserId || !otp) return false;

  const cleanTarget = targetOrUserId.toString().toLowerCase().trim();
  const cleanOtp = otp.toString().trim();

  const orConditions = [{ target: cleanTarget }];
  if (mongoose.Types.ObjectId.isValid(targetOrUserId) && targetOrUserId.toString().length === 24) {
    orConditions.push({ userId: targetOrUserId });
  }

  // Look up the active code for this target first, then compare, so wrong
  // guesses can be counted. After MAX_OTP_ATTEMPTS the code is thrown away
  // and a new one must be requested (stops brute-forcing 6-digit codes).
  const record = await Verification.findOne({ type, $or: orConditions }).sort({ createdAt: -1 });
  if (!record) return false;

  const a = Buffer.from(String(record.otp));
  const b = Buffer.from(cleanOtp);
  const matches = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!matches) {
    const attempts = (record.attempts || 0) + 1;
    if (attempts >= MAX_OTP_ATTEMPTS) {
      await Verification.deleteOne({ _id: record._id });
    } else {
      await Verification.updateOne({ _id: record._id }, { $set: { attempts } });
    }
    return false;
  }

  // Clean up after successful verification
  await Verification.deleteOne({ _id: record._id });
  return true;
};
