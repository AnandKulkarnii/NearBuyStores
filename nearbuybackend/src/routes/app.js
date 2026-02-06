const express = require('express');
const authRoutes = require('./authRoutes');
const requestRoutes = require('./requestRoutes');
const chatRoutes = require('./chatRoutes');
const adminRoutes = require('./adminRoutes');
const adRoutes = require('./adRoutes');
const postRoutes = require("./postRoutes");

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/requests', requestRoutes);
router.use('/chats', chatRoutes);
router.use('/admin', adminRoutes);
router.use('/ads', adRoutes);
router.use("/posts", postRoutes);


module.exports = router;
