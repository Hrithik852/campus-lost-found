import { Router } from 'express';
import { z } from 'zod';
import {ITEM_TYPES,ITEM_STATUSES,ITEM_CATEGORIES,CAMPUS_ZONES,} from '../config/constants.js';
import {previewMatches,createItem,listItems,getMyItems,getItemById,getItemMatches,} from '../controllers/item.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

const createItemSchema = z
  .object({
    type: z.enum(ITEM_TYPES),
    category: z.enum(ITEM_CATEGORIES),
    zone: z.enum(CAMPUS_ZONES),
    title: z.string().trim().min(3).max(120),
    description: z.string().trim().min(5).max(1000),
    color: z.string().trim().max(40).optional().default(''),
    brand: z.string().trim().max(60).optional().default(''),
    eventTime: z.coerce.date(),
    imageUrl: z.string().trim().url().optional().or(z.literal('')),
    handedToSecurity: z.boolean().optional().default(false),
    verificationQuestion: z.string().trim().max(200).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.type === 'FOUND' &&
      (!data.verificationQuestion || data.verificationQuestion.length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['verificationQuestion'],
        message: 'Found items require a blind verification question (min 5 chars)',
      });
    }
  });

const previewMatchesSchema = z.object({
  type: z.enum(ITEM_TYPES),
  category: z.enum(ITEM_CATEGORIES),
  zone: z.enum(CAMPUS_ZONES),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().default(''),
  color: z.string().trim().max(40).optional().default(''),
  brand: z.string().trim().max(60).optional().default(''),
  eventTime: z.coerce.date().optional().default(() => new Date()),
});

const listItemsQuerySchema = z.object({
  type: z.enum(ITEM_TYPES).optional(),
  category: z.enum(ITEM_CATEGORIES).optional(),
  zone: z.enum(CAMPUS_ZONES).optional(),
  status: z.enum(ITEM_STATUSES).optional().default('OPEN'),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(12),
});

router.get('/', validate(listItemsQuerySchema, 'query'), listItems);
router.get('/mine', protect, getMyItems);
router.post('/preview-matches', protect, validate(previewMatchesSchema), previewMatches);
router.post('/', protect, validate(createItemSchema), createItem);

router.get('/:id', getItemById);
router.get('/:id/matches', getItemMatches);

export default router;