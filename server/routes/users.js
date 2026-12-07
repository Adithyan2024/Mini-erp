import { Router } from 'express';
import User from '../models/User.js';
import EmployeeDetail from '../models/EmployeeDetail.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect, allow('superadmin'));

// Superadmin creates an employee login (email + password)
router.post('/', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email: email?.toLowerCase() }))
      return res.status(409).json({ message: 'Email already exists' });
    const user = await User.create({ name, email, password, role: 'employee' });
    res.status(201).json({ id: user._id, name: user.name, email: user.email });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.get('/', async (_req, res) => {
  const users = await User.find({ role: 'employee' }).sort('-createdAt');
  res.json(users);
});

export default router;
