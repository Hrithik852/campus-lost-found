import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { isTokenBlacklisted } from '../config/redis.js';
import { appError } from '../utils/appError.js';

export async function protect(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new appError('Authentication required', 401);
    }

    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (await isTokenBlacklisted(token)) {
      throw new appError('Token has been revoked. Please log in again.', 401);
    }

    const user = await User.findById(decoded.sub).select('name email role');
    if (!user) {
      throw new appError('User account no longer exists', 401);
    }

    req.user = user;
    req.token = token;
    req.tokenExp = decoded.exp;
    next();
  } catch (err) {
    next(err);
  }
}
