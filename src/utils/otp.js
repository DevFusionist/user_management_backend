import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export function generateOTP() {
  // 6-digit numeric OTP
  const otp = ('' + (Math.floor(100000 + Math.random() * 900000)));
  return otp;
}

export async function hashOTP(otp) {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(otp, salt);
}

export async function compareOTP(otp, hash) {
  return await bcrypt.compare(otp, hash || '');
}
