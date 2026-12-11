import mongoose from 'mongoose';

const verificationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: false 
  },
  type: { 
    type: String, 
    enum: [
      'PHONE_VERIFICATION', 
      'EMAIL_VERIFICATION', 
      'PASSWORD_RESET', 
      'LOGIN_OTP',
      'EMERGENCY_CONTACT_OTP',
      'WORK_EMAIL_OTP'
    ], 
    required: true 
  },
  otp: { 
    type: String, 
    required: true 
  },
  // Wrong guesses against this code; it is discarded after MAX_OTP_ATTEMPTS.
  attempts: {
    type: Number,
    default: 0
  },
  target: { 
    type: String, 
    required: true,
    lowercase: true,
    trim: true,
    index: true
  },
  createdAt: { 
    type: Date, 
    default: Date.now, 
    expires: 600 // Automatically delete after 10 minutes (600 seconds)
  }
});

const Verification = mongoose.model('Verification', verificationSchema);
export default Verification;
