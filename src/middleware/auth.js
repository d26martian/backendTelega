import { validateTelegramData, checkAuthExpiry } from '../utils/telegram.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function authenticateTelegram(req, res, next) {
  try {
    const initData = req.headers['x-telegram-init-data'];
    
    if (!initData) {
      // Development bypass - remove in production
      if (process.env.NODE_ENV === 'development' && process.env.DEV_USER_ID) {
        req.user = {
          id: parseInt(process.env.DEV_USER_ID),
          telegramId: BigInt(process.env.DEV_TELEGRAM_ID || '123456789'),
          firstName: 'Dev User'
        };
        return next();
      }
      return res.status(401).json({ error: 'Missing Telegram init data' });
    }

    const userData = validateTelegramData(initData, process.env.BOT_TOKEN);
    
    if (!userData) {
      return res.status(401).json({ error: 'Invalid Telegram data' });
    }

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { telegramId: BigInt(userData.id) }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          telegramId: BigInt(userData.id),
          firstName: userData.first_name,
          username: userData.username
        }
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
}