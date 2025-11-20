// exports.createMessage = async (req, res) => {
//   const { retailerRequestId, message } = req.body;
//   const { id: senderId } = req.user;

//   try {
//     const chatMessage = await prisma.chatMessage.create({
//       data: {
//         retailerRequestId,
//         senderId,
//         message,
//       },
//     });

//     const retailerRequest = await prisma.retailerRequest.findUnique({
//       where: { id: parseInt(retailerRequestId) },
//       include: { request: true, retailer: true },
//     });

//     io.to(`retailerRequest:${retailerRequestId}`).emit("message", chatMessage);
//     res.status(201).json(chatMessage);
//   } catch (error) {
//     res.status(500).json({ message: "Error creating message" });
//   }
// };

// // Fetch messages for a particular request (for a retailer-customer pair)
// exports.getMessagesForRequest = async (req, res) => {
//   const { retailerRequestId } = req.params;

//   try {
//     const messages = await prisma.chatMessage.findMany({
//       where: { retailerRequestId: parseInt(retailerRequestId) },
//       include: { sender: true },
//     });
//     res.json(messages);
//   } catch (error) {
//     res.status(500).json({ message: "Error fetching messages" });
//   }
// };