import crypto from 'crypto';

export function validateTelegramData(initData, botToken) {
  const urlParams = new URLSearchParams(initData);
  const hash = urlParams.get('hash');
  urlParams.delete('hash');

  // Sort params alphabetically
  const params = Array.from(urlParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();

  const calculatedHash = crypto
    .createHmac('sha256', secretKey)
    .update(params)
    .digest('hex');

  if (calculatedHash !== hash) {
    return null;
  }

  // Parse user data
  const userJson = urlParams.get('user');
  if (!userJson) return null;

  try {
    return JSON.parse(userJson);
  } catch {
    return null;
  }
}

export function checkAuthExpiry(authDate, maxAgeMinutes = 60) {
  const now = Math.floor(Date.now() / 1000);
  const age = now - parseInt(authDate);
  return age < maxAgeMinutes * 60;
}