const express = require('express');
const router = express.Router();
const AccessHistory = require('../models/AccessHistory');
const { auth } = require('../middleware/auth');

// Get user's access history
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50, action } = req.query;
    
    const query = { userId: req.user._id };
    if (action) {
      query.action = action;
    }

    const history = await AccessHistory.find(query)
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await AccessHistory.countDocuments(query);

    // Get summary statistics
    const summary = await AccessHistory.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      history,
      summary: summary.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalEntries: total
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch access history', error: error.message });
  }
});

// Get specific action details
router.get('/action/:actionType', auth, async (req, res) => {
  try {
    const { actionType } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const history = await AccessHistory.find({
      userId: req.user._id,
      action: actionType
    })
    .sort({ timestamp: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

    const total = await AccessHistory.countDocuments({
      userId: req.user._id,
      action: actionType
    });

    res.json({
      history,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalEntries: total
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch action history', error: error.message });
  }
});

module.exports = router;
