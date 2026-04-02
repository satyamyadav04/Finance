const express = require("express");
const { body, param } = require("express-validator");
const {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require("../controllers/transactionController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// All transaction routes require authentication
router.use(protect);

const transactionValidation = [
  body("amount")
    .isFloat({ gt: 0 })
    .withMessage("Amount must be a positive number"),
  body("type")
    .isIn(["income", "expense"])
    .withMessage("Type must be 'income' or 'expense'"),
  body("category")
    .isIn([
      "salary", "freelance", "investment", "rent", "utilities",
      "groceries", "transport", "healthcare", "entertainment", "education", "other",
    ])
    .withMessage("Invalid category"),
  body("date").optional().isISO8601().withMessage("Invalid date format"),
  body("createdBy")
    .optional()
    .isMongoId()
    .withMessage("Assigned user must be a valid user ID"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Description cannot exceed 300 characters"),
];

const transactionIdValidation = [
  param("id").isMongoId().withMessage("Invalid transaction ID"),
];

// Viewer, analyst, and admin can read
router.get("/", authorize("viewer", "analyst", "admin"), getAllTransactions);
router.get("/:id", authorize("viewer", "analyst", "admin"), transactionIdValidation, getTransactionById);

// Only admin can create, update, delete
router.post("/", authorize("admin"), transactionValidation, createTransaction);
router.put("/:id", authorize("admin"), transactionIdValidation, transactionValidation, updateTransaction);
router.delete("/:id", authorize("admin"), transactionIdValidation, deleteTransaction);

module.exports = router;
