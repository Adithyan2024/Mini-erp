import { Router } from 'express';
import EmployeeDetail from '../models/EmployeeDetail.js';
import User from '../models/User.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const ownerFilter = (req) =>
  req.user.role === 'superadmin' ? {} : { user: req.user._id };

// EDIT (superadmin + employee)
router.put('/:id', async (req, res) => {
  const detail = await EmployeeDetail.findOneAndUpdate(
    { _id: req.params.id, ...ownerFilter(req) },
    pick(req.body),
    { new: true, runValidators: true }
  );
  if (!detail) return res.status(404).json({ message: 'Not found' });
  res.json(detail);
});

// DELETE (superadmin + employee)
router.delete('/:id', async (req, res) => {
  const detail = await EmployeeDetail.findOneAndDelete({
    _id: req.params.id,
    ...ownerFilter(req),
  });
  if (!detail) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

const pick = ({ phone, department, designation, salary, address }) =>
  ({ phone, department, designation, salary, address });

// Superadmin: view all. Employee: view only own.
router.get('/', async (req, res) => {
  const filter = req.user.role === 'superadmin' ? {} : { user: req.user._id };
  const details = await EmployeeDetail.find(filter).populate('user', 'name email').sort('-createdAt');
  res.json(details);
});

// Superadmin only: ADD details for an employee
router.post('/', allow('superadmin'), async (req, res) => {
  try {
    const employee = await User.findOne({ _id: req.body.userId, role: 'employee' });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    if (await EmployeeDetail.findOne({ user: employee._id }))
      return res.status(409).json({ message: 'Details already exist for this employee' });
    const detail = await EmployeeDetail.create({ user: employee._id, ...pick(req.body) });
    res.status(201).json(detail);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Employee only: EDIT own details
router.put('/:id', allow('employee'), async (req, res) => {
  const detail = await EmployeeDetail.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    pick(req.body),
    { new: true, runValidators: true }
  );
  if (!detail) return res.status(404).json({ message: 'Not found' });
  res.json(detail);
});

// Employee only: DELETE own details
router.delete('/:id', allow('employee'), async (req, res) => {
  const detail = await EmployeeDetail.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!detail) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

export default router;
