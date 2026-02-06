const prisma = require("../models/prismaClient");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const axios = require("axios");

const validRoles = ["CUSTOMER", "RETAILER", "ADMIN"]; // Define valid roles
async function getCoordinates(address) {
  console.log(address);
  const apiKey = "AIzaSyCNzv5dm49jPvCNrgaf0G8SUbQVodDJh0w"; // Replace with your API key
  const encodedAddress = encodeURIComponent(address);
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${apiKey}`;

  try {
    const response = await axios.get(url);
    const { lat, lng } = response.data.results[0].geometry.location;
    console.log(lat, lng);
    return { lat, lng };
  } catch (error) {
    console.error("Error fetching coordinates:", error);
    throw new Error("Unable to get coordinates");
  }
}
exports.signup = async (req, res) => {
  const { email, password, role, type, address, phoneNumber } = req.body; // Added phoneNumber

  if (!validRoles.includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    // Basic validation for phone number
    if (!phoneNumber || phoneNumber.trim() === "") {
      return res.status(400).json({ message: "Phone number is required" });
    }

    // Optional: Add phone number format validation
    const phoneRegex = /^\+?[\d\s-]{10,}$/; // Basic regex for phone numbers
    if (!phoneRegex.test(phoneNumber)) {
      return res.status(400).json({ message: "Invalid phone number format" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const { lat, lng } = await getCoordinates(address);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        type,
        address,
        phoneNumber, // Add phone number to user creation
        lat: `${lat}`,
        lng: `${lng}`,
      },
    });

    res.status(201).json(user);
  } catch (error) {
    console.log(error);
    if (error.code === "P2002" && error.meta?.target?.includes("phoneNumber")) {
      return res.status(400).json({ message: "Phone number already exists" });
    }
    res.status(500).json({ message: "Error signing up" });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        type: user.type,
        address: user.address,
        lat: user.lat,
        lng: user.lng,
        email: email,
      },
      process.env.JWT_SECRET
    );
    res.json({ token });
  } catch (error) {
    res.status(500).json({ message: "Error logging in" });
  }
};
