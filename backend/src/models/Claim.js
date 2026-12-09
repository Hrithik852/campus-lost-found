import mongoose from 'mongoose';
import { CLAIM_STATUSES } from '../config/constants.js';

const claimSchema = new mongoose.Schema(
  {
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    claimantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    linkedLostItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', default: null },
    answer: { type: String, required: true, trim: true, maxlength: 300 },
    status: { type: String, enum: CLAIM_STATUSES, default: 'PENDING' },
  },
  { timestamps: true }
);

claimSchema.index({ itemId: 1, claimantId: 1 });
claimSchema.index({ claimantId: 1, createdAt: -1 });

export const Claim = mongoose.model('Claim', claimSchema);
