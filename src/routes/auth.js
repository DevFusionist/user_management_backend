import express from 'express';
import { User } from '../models/User.js';
import { generateOTP, hashOTP, compareOTP } from '../utils/otp.js';

const router = express.Router();

// Request OTP (email or phone)
router.post('/request-otp', async (req, res, next) => {
  try {
    const { emailOrPhone } = req.body;
    if (!emailOrPhone) return res.status(400).json({ error: 'emailOrPhone is required' });

    const query = /@/.test(emailOrPhone) ? { email: emailOrPhone.toLowerCase().trim() } : { phone: String(emailOrPhone).trim() };
    const user = await User.findOne(query);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if(user?.verified) return res.status(400).json({ error: 'User already verified' });

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    const ttl = parseInt(process.env.OTP_TTL_MINUTES || '5', 10);
    user.otpHash = otpHash;
    user.otpExpiresAt = new Date(Date.now() + ttl * 60 * 1000);
    await user.save();

    // For demo: return OTP in response
    res.json({ message: 'OTP generated', otp, expiresInMinutes: ttl });
  } catch (err) { next(err); }
});

// Verify OTP
router.post('/verify-otp', async (req, res, next) => {
  try {
    const { emailOrPhone, otp } = req.body;
    if (!emailOrPhone || !otp) return res.status(400).json({ error: 'emailOrPhone and otp are required' });

    const query = /@/.test(emailOrPhone) ? { email: emailOrPhone.toLowerCase().trim() } : { phone: String(emailOrPhone).trim() };
    const user = await User.findOne(query);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if(user?.verified) return res.status(400).json({ error: 'User already verified' });

    if (!user.otpHash || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ error: 'OTP expired or not set' });
    }

    const ok = await compareOTP(otp, user.otpHash);
    if (!ok) return res.status(400).json({ error: 'Invalid OTP' });

    user.verified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    res.json({ message: 'OTP verified', user: { id: user.id, name: user.name, email: user.email, phone: user.phone, verified: user.verified }});
  } catch (err) { next(err); }
});

export default router;
