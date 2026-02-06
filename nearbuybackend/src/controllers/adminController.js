const prisma = require('../models/prismaClient');
const bcrypt = require('bcrypt');
const axios = require('axios');

// exports.createRetailer = async (req, res) => {
//   const { email, password, type, address } = req.body;
//   async function getCoordinates(address) {
//     console.log(address);
//     const apiKey = 'AIzaSyA_T_O6SMgN-eWCeAspf6psJoYtl5M8t_w'; // Replace with your API key
//     const encodedAddress = encodeURIComponent(address);
//     const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${apiKey}`;
  
//     try {
//       const response = await axios.get(url);
//       const { lat, lng } = response.data.results[0].geometry.location;
//       console.log(lat, lng);
//       return { lat, lng };
//     } catch (error) {
//       console.error("Error fetching coordinates:", error);
//       throw new Error("Unable to get coordinates");
//     }
//   }
//   try {
//     const hashedPassword = await bcrypt.hash(password, 10);
//     const { lat, lng } = await getCoordinates(address);
    
//     const retailer = await prisma.user.create({
//       data: {
//         email,
//         password: hashedPassword,
//         role: 'RETAILER',
//         type,
//         address,
//         lat: `${lat}`,
//         lng: `${lng}`,
//         isVerified: true, // Retailers created by admin are automatically verified
//       },
//     });
    
//     res.status(201).json(retailer);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Error creating retailer account' });
//   }
// };


exports.createRetailer = async (req, res) => {
  const { email, password, type, address } = req.body;

  async function getCoordinates(address) {
    const apiKey = 'AIzaSyCNzv5dm49jPvCNrgaf0G8SUbQVodDJh0w'; // Replace with your API key
    const encodedAddress = encodeURIComponent(address);
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${apiKey}`;
    
    try {
      const response = await axios.get(url);
      const { lat, lng } = response.data.results[0].geometry.location;
      return { lat, lng };
    } catch (error) {
      console.error("Error fetching coordinates:", error);
      throw new Error("Unable to get coordinates");
    }
  }

  try {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Hash password and get coordinates
    const hashedPassword = await bcrypt.hash(password, 10);
    const { lat, lng } = await getCoordinates(address);

    // Create new user
    const retailer = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: 'RETAILER',
        type,
        address,
        lat: `${lat}`,
        lng: `${lng}`,
        isVerified: true,
      },
    });

    res.status(201).json(retailer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating retailer account' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const stats = await prisma.$transaction([
      // Total number of requests
      prisma.request.count(),
      // Requests by status
      prisma.request.groupBy({
        by: ['status'],
        _count: true,
      }),
      // Requests by type
      prisma.request.groupBy({
        by: ['type'],
        _count: true,
      }),
      // Total number of retailers
      prisma.user.count({
        where: { role: 'RETAILER' },
      }),
      // Active retailers (those who have accepted at least one request)
      prisma.retailerRequest.groupBy({
        by: ['retailerId'],
        where: { status: 'accepted' },
        _count: true,
      }),
    ]);

    res.json({
      totalRequests: stats[0],
      requestsByStatus: stats[1],
      requestsByType: stats[2],
      totalRetailers: stats[3],
      activeRetailers: stats[4].length,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching stats' });
  }
};