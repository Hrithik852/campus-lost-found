import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { appError } from '../utils/appError.js';
import { blacklistToken } from '../config/redis.js';
function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, phone, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new appError('An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role: 'STUDENT',
    });

    const token = signToken(user);
    res.status(201).json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      throw new appError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new appError('Invalid email or password', 401);
    }

    const token = signToken(user);
    res.status(200).json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
}

export async function logout(req, res, next) {
  try {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const remainingTtl = (req.tokenExp || nowSeconds) - nowSeconds;

    await blacklistToken(req.token, remainingTtl);

    res.status(200).json({
      success: true,
      message: 'Logged out and token revoked',
    });
  } catch (err) {
    next(err);
  }
}