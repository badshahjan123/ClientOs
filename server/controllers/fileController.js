const { File, ActivityLog } = require('../models');

exports.getFiles = async (req, res) => {
  try {
    const files = await File.find({ userId: req.user.id }).populate('projectId', 'name').sort({ createdAt: -1 });
    res.json(files.map(f => ({ ...f.toObject(), id: f._id, projectName: f.projectId?.name || '' })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.uploadFile = async (req, res) => {
  try {
    const { projectId, name, url, type, uploadedBy } = req.body;
    const file = new File({ projectId, name, url, type, uploadedBy, userId: req.user.id });
    await file.save();

    await ActivityLog.create({
      userId: req.user.id,
      projectId: projectId,
      actionType: 'File Uploaded',
      description: `Uploaded file: ${name}`
    });

    res.status(201).json({ ...file.toObject(), id: file._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    await File.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
