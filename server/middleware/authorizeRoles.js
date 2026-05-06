const { User } = require('../models');

module.exports = (...roles) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      if (!roles.includes(user.role)) {
        return res.status(403).json({ message: `Access Denied: Role '${user.role}' is not authorized to perform this action.` });
      }
      
      req.user.role = user.role;
      next();
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };
};
