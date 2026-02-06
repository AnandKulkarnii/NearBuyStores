const prisma = require('../models/prismaClient');

exports.blacklistToken = async (req, res) => {
  const { token } = req.body;

  try {
    await prisma.tokenBlacklist.create({
      data: { token },
    });
    res.status(200).json({ message: 'Token blacklisted' });
  } catch (error) {
    res.status(500).json({ message: 'Error blacklisting token' });
  }
};
