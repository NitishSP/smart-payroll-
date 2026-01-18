const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

router.use(protect);

// Get my notifications
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, isRead } = req.query;
  
  let query = { recipientId: req.user.id };
  if (isRead !== undefined) {
    query.isRead = isRead === 'true';
  }
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const notifications = await Notification.find(query)
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  
  const total = await Notification.countDocuments(query);
  const unreadCount = await Notification.countDocuments({ recipientId: req.user.id, isRead: false });
  
  res.json({
    status: 'success',
    data: {
      notifications,
      unreadCount,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
}));

// Mark as read
router.put('/:id/read', asyncHandler(async (req, res) => {
  const notification = await Notification.findByIdAndUpdate(
    req.params.id,
    { isRead: true, readAt: new Date() },
    { new: true }
  );
  
  res.json({
    status: 'success',
    data: { notification }
  });
}));

// Mark all as read
router.put('/mark-all-read', asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipientId: req.user.id, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  
  res.json({
    status: 'success',
    message: 'All notifications marked as read'
  });
}));

module.exports = router;
