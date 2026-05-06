const { Task, ActivityLog } = require('../models');

exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id }).populate('projectId', 'name').sort({ dueDate: 1 });
    res.json(tasks.map(t => ({
      ...t.toObject(),
      id: t._id,
      projectName: t.projectId?.name || ''
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { projectId, title, dueDate, priority } = req.body;
    const task = new Task({ projectId, title, dueDate, priority, userId: req.user.id });
    await task.save();
    
    res.status(201).json({ ...task.toObject(), id: task._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );

    if (req.body.status === 'Completed') {
      await ActivityLog.create({
        userId: req.user.id,
        projectId: task.projectId,
        actionType: 'Task Completed',
        description: `Completed task: ${task.title}`
      });
    }

    res.json({ ...task.toObject(), id: task._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
