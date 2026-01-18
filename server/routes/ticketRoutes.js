const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(ticketController.getAllTickets)
  .post(ticketController.createTicket);

router.get('/:id', ticketController.getTicketById);
router.post('/:id/conversation', ticketController.addConversation);

// Admin only routes
router.put('/:id/assign', restrictTo('admin', 'accountant'), ticketController.assignTicket);
router.put('/:id/resolve', restrictTo('admin', 'accountant'), ticketController.resolveTicket);
router.put('/:id/close', restrictTo('admin', 'accountant'), ticketController.closeTicket);

module.exports = router;
