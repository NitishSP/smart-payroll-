const Ticket = require('../models/Ticket');
const Employee = require('../models/Employee');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendTicketNotificationEmail } = require('../utils/emailService');

// @desc    Create ticket
// @route   POST /api/tickets
// @access  Private/Employee
exports.createTicket = asyncHandler(async (req, res) => {
  const { subject, category, priority, description } = req.body;
  
  const employee = await Employee.findOne({ userId: req.user.id });
  
  const ticket = await Ticket.create({
    companyId: employee.companyId,
    raisedBy: employee._id,
    subject,
    category,
    priority: priority || 'medium',
    description
  });
  
  res.status(201).json({
    status: 'success',
    message: 'Ticket created successfully',
    data: { ticket }
  });
});

// @desc    Get all tickets
// @route   GET /api/tickets
// @access  Private
exports.getAllTickets = asyncHandler(async (req, res) => {
  const { status, category, priority, page = 1, limit = 20 } = req.query;
  
  let query = {};
  if (status) query.status = status;
  if (category) query.category = category;
  if (priority) query.priority = priority;
  
  // If employee, show only their tickets
  if (req.user.role === 'employee') {
    const employee = await Employee.findOne({ userId: req.user.id });
    query.raisedBy = employee._id;
  }
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const tickets = await Ticket.find(query)
    .populate('raisedBy', 'personalInfo employeeCode')
    .populate('assignedTo', 'email')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  
  const total = await Ticket.countDocuments(query);
  
  res.status(200).json({
    status: 'success',
    results: tickets.length,
    data: {
      tickets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// @desc    Get ticket by ID
// @route   GET /api/tickets/:id
// @access  Private
exports.getTicketById = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id)
    .populate('raisedBy', 'personalInfo employeeCode contactInfo')
    .populate('assignedTo', 'email')
    .populate('conversations.sentBy', 'email');
  
  if (!ticket) {
    return res.status(404).json({
      status: 'error',
      message: 'Ticket not found'
    });
  }
  
  res.status(200).json({
    status: 'success',
    data: { ticket }
  });
});

// @desc    Add conversation to ticket
// @route   POST /api/tickets/:id/conversation
// @access  Private
exports.addConversation = asyncHandler(async (req, res) => {
  const { message, isInternal } = req.body;
  
  const ticket = await Ticket.findById(req.params.id);
  
  if (!ticket) {
    return res.status(404).json({
      status: 'error',
      message: 'Ticket not found'
    });
  }
  
  ticket.conversations.push({
    message,
    sentBy: req.user.id,
    isInternal: isInternal || false
  });
  
  await ticket.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Message added successfully',
    data: { ticket }
  });
});

// @desc    Assign ticket
// @route   PUT /api/tickets/:id/assign
// @access  Private/Admin
exports.assignTicket = asyncHandler(async (req, res) => {
  const { assignedTo } = req.body;
  
  const ticket = await Ticket.findById(req.params.id);
  
  if (!ticket) {
    return res.status(404).json({
      status: 'error',
      message: 'Ticket not found'
    });
  }
  
  ticket.assignedTo = assignedTo;
  ticket.assignedBy = req.user.id;
  ticket.assignedDate = new Date();
  ticket.status = 'in_progress';
  
  await ticket.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Ticket assigned successfully',
    data: { ticket }
  });
});

// @desc    Resolve ticket
// @route   PUT /api/tickets/:id/resolve
// @access  Private/Admin
exports.resolveTicket = asyncHandler(async (req, res) => {
  const { resolution } = req.body;
  
  const ticket = await Ticket.findById(req.params.id);
  
  if (!ticket) {
    return res.status(404).json({
      status: 'error',
      message: 'Ticket not found'
    });
  }
  
  ticket.status = 'resolved';
  ticket.resolution = resolution;
  ticket.resolvedBy = req.user.id;
  ticket.resolvedDate = new Date();
  
  await ticket.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Ticket resolved successfully',
    data: { ticket }
  });
});

// @desc    Close ticket
// @route   PUT /api/tickets/:id/close
// @access  Private/Admin
exports.closeTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  
  if (!ticket) {
    return res.status(404).json({
      status: 'error',
      message: 'Ticket not found'
    });
  }
  
  ticket.status = 'closed';
  ticket.closedBy = req.user.id;
  ticket.closedDate = new Date();
  
  await ticket.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Ticket closed successfully',
    data: { ticket }
  });
});
