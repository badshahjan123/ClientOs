const { Project, ActivityLog } = require('../models');

exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.user.id }).populate('clientId', 'name company').sort({ createdAt: -1 });
    res.json(projects.map(p => ({
      ...p.toObject(),
      id: p._id,
      clientName: p.clientId?.name || 'Unknown',
      company: p.clientId?.company || ''
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const { clientId, name, deadline, status } = req.body;
    const project = new Project({ clientId, name, deadline, status, userId: req.user.id });
    await project.save();

    await ActivityLog.create({
      userId: req.user.id,
      projectId: project._id,
      clientId: clientId,
      actionType: 'Project Created',
      description: `Started project: ${name}`
    });

    res.status(201).json({ ...project.toObject(), id: project._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );
    
    if (req.body.status) {
      await ActivityLog.create({
        userId: req.user.id,
        projectId: project._id,
        clientId: project.clientId,
        actionType: 'Status Updated',
        description: `Project status changed to ${req.body.status}`
      });
    }

    res.json({ ...project.toObject(), id: project._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    await Project.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
