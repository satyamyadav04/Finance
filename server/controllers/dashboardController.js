const Transaction = require("../models/Transaction");

// GET /api/dashboard/summary
// Returns total income, expenses, net balance, category breakdown, recent activity, monthly trends
const getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const baseMatch = {
      ...(Object.keys(dateFilter).length && { date: dateFilter }),
    };

    // --- Total income & expense ---
    const totals = await Transaction.aggregate([
      { $match: baseMatch },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const income = totals.find((t) => t._id === "income") || { total: 0, count: 0 };
    const expense = totals.find((t) => t._id === "expense") || { total: 0, count: 0 };
    const netBalance = income.total - expense.total;

    // --- Category wise breakdown ---
    const categoryBreakdown = await Transaction.aggregate([
      { $match: baseMatch },
      {
        $group: {
          _id: { type: "$type", category: "$category" },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // --- Monthly trends (last 6 months) ---
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrends = await Transaction.aggregate([
      { $match: { date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // --- Recent activity (last 5 transactions) ---
    const recentActivity = await Transaction.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalIncome: income.total,
          incomeCount: income.count,
          totalExpenses: expense.total,
          expenseCount: expense.count,
          netBalance,
        },
        categoryBreakdown,
        monthlyTrends,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/trends  — weekly breakdown for current month
const getWeeklyTrends = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const weeklyData = await Transaction.aggregate([
      { $match: { date: { $gte: startOfMonth } } },
      {
        $group: {
          _id: {
            week: { $week: "$date" },
            type: "$type",
          },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.week": 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: { weeklyTrends: weeklyData },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary, getWeeklyTrends };