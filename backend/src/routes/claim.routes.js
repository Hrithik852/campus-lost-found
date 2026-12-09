import { Router } from 'express';
import { z } from 'zod';
import {createClaimHandler,getMyClaimsHandler,getItemClaimsHandler,approveClaimHandler,rejectClaimHandler,verifyPinHandler,revokeApprovalHandler} from '../controllers/claim.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const createClaimSchema = z.object({
  answer: z.string().trim().min(2).max(300),
  linkedLostItemId: z
    .string()
    .regex(objectIdRegex, 'Invalid lost item ID')
    .optional()
    .nullable(),
});

const verifyPinSchema = z.object({
  pin: z.string().regex(/^\d{6}$/, 'PIN must be exactly 6 digits'),
});

router.use(protect);

router.get('/mine', getMyClaimsHandler);

router.post('/item/:itemId', validate(createClaimSchema), createClaimHandler);
router.get('/item/:itemId', getItemClaimsHandler);
router.post('/item/:itemId/verify-pin', validate(verifyPinSchema), verifyPinHandler);
router.patch('/item/:itemId/revoke', revokeApprovalHandler);

router.patch('/:id/approve', approveClaimHandler);
router.patch('/:id/reject', rejectClaimHandler);

export default router;