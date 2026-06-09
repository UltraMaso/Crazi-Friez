const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET || process.env.SECRET_KEY || process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new Error(
      'Missing JWT secret. Set JWT_SECRET (or SECRET_KEY / ACCESS_TOKEN_SECRET) in environment variables.'
    );
  }

  return secret;
};

module.exports = { getJwtSecret };
