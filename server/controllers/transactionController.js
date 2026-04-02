const { validationResult } = require("express-validator");
const Transaction = require("../models/Transaction");
const User = require("../models/User");

const resolveTransactionOwner = async (createdBy, fallbackUserId) => {
  const ownerId = createdBy || fallbackUserId;
  const owner = await User.findById(ownerId);

  if (!owner) {
    return { error: "Assigned user not found." };
  }

  if (!owner.isActive) {
    return { error: "Assigned user is inactive." };
  }

  return { ownerId: owner._id };
};

// GET /api/transactions
// Viewers, analysts, and admins can view. Admins see all; others see own only.
const getAllTransactions = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10, search } = req.query;

    const filter = {};

    // Admins and analysts can see all transactions; viewers see only their own
    if (req.user.role === "viewer") {
      filter.createdBy = req.user._id;
    }

    if (type) filter.type = type;
    if (category) filter.category = category;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    if (search) {
      filter.description = { $regex: search, $options: "i" };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate("createdBy", "name email role")
        .sort({ date: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Transaction.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        transactions,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/transactions/:id
const getTransactionById = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const transaction = await Transaction.findById(req.params.id).populate(
      "createdBy",
      "name email role"
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }

    // Viewers can only see their own transactions
    if (
      req.user.role === "viewer" &&
      transaction.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this transaction.",
      });
    }

    res.status(200).json({ success: true, data: { transaction } });
  } catch (error) {
    next(error);
  }
};

// POST /api/transactions  (admin only)
const createTransaction = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { amount, type, category, date, description, createdBy } = req.body;
    const { ownerId, error } = await resolveTransactionOwner(createdBy, req.user._id);

    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const transaction = await Transaction.create({
      amount,
      type,
      category,
      date: date || Date.now(),
      description,
      createdBy: ownerId,
    });

    await transaction.populate("createdBy", "name email role");

    res.status(201).json({
      success: true,
      message: "Transaction created successfully.",
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/transactions/:id  (admin only)
const updateTransaction = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { amount, type, category, date, description, createdBy } = req.body;
    const { ownerId, error } = await resolveTransactionOwner(createdBy, req.user._id);

    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { amount, type, category, date, description, createdBy: ownerId },
      { new: true, runValidators: true }
    ).populate("createdBy", "name email role");

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }

    res.status(200).json({
      success: true,
      message: "Transaction updated successfully.",
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/transactions/:id  (admin only) — soft delete
const deleteTransaction = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }

    transaction.isDeleted = true;
    await transaction.save();

    res.status(200).json({
      success: true,
      message: "Transaction deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
