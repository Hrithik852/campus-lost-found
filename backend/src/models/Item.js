import mongoose from 'mongoose';
import { ITEM_TYPES, ITEM_STATUSES, ITEM_CATEGORIES, CAMPUS_ZONES, ITEM_EXPIRY_DAYS,} from '../config/constants.js';
import { tokenizeText } from '../utils/tokenizer.js';

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ITEM_TYPES, required: true },
    status: { type: String, enum: ITEM_STATUSES, default: 'OPEN' },
    category: { type: String, enum: ITEM_CATEGORIES, required: true },
    zone: { type: String, enum: CAMPUS_ZONES, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    color: { type: String, trim: true, default: '' },
    brand: { type: String, trim: true, default: '' },
    normalizedTokens: { type: [String], default: [] },
    eventTime: { type: Date, required: true },
    imageUrl: { type: String, default: '' },
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    handedToSecurity: { type: Boolean, default: false },
    verificationQuestion: {
      type: String,
      trim: true,
      maxlength: 200,
      required() {
        return this.type === 'FOUND';
      },
    },
    handoverPin: { type: String, select: false, default: null },
    approvedClaimId: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', default: null },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + ITEM_EXPIRY_DAYS * 24 * 60 * 60 * 1000),
    },
  },
  { timestamps: true }
);

itemSchema.index({ type: 1, status: 1, category: 1 });
itemSchema.index({ reporterId: 1, createdAt: -1 });
itemSchema.index({ expiresAt: 1 });

itemSchema.pre('save', async function () {
  if (
    this.isNew ||
    this.isModified('title') ||
    this.isModified('description') ||
    this.isModified('color') ||
    this.isModified('brand')
  ) {
    this.normalizedTokens = tokenizeText(
      this.title,
      this.color,
      this.brand,
      this.description
    );
  }
});

export const Item = mongoose.model('Item', itemSchema);
