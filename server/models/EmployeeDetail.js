import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  phone: String,
  department: String,
  designation: String,
  salary: Number,
  address: String,
}, { timestamps: true });

export default mongoose.model('EmployeeDetail', schema);
