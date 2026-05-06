const { ActivityLog } = require('../models');

exports.getActivities = async (req, res) => {
  try {
    const activities = await ActivityLog.find({ userId: req.user.id })
      .populate('clientId', 'name')
      .populate('projectId', 'name')
      .sort({ createdAt: -1 })
      .limit(50);
      
    res.json(activities.map(a => ({
      ...a.toObject(),
      id: a._id,
      clientName: a.clientId?.name,
      projectName: a.projectId?.name,
      timestamp: new Date(a.createdAt).toLocaleString()
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
