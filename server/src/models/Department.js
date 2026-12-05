import mongoose from 'mongoose';
import { CATEGORIES } from '../utils/constants.js';

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    categories: [{ type: String, enum: CATEGORIES }],
    contactEmail: { type: String, default: '' },
    slaHours: { type: Number, default: 48 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Department = mongoose.model('Department', departmentSchema);
export default Department;
