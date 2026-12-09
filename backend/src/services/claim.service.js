import crypto from 'node:crypto';
import { Item } from '../models/Item.js';
import { Claim } from '../models/Claim.js';
import { Notification } from '../models/Notification.js';
import { MAX_CLAIM_ATTEMPTS_PER_ITEM } from '../config/constants.js';
import { assertValidTransition } from './state.service.js';
import { appError } from '../utils/appError.js';

function generateHandoverPin() {
  return crypto.randomInt(100000, 1000000).toString();
}

function assertCanManageItem(item, user) {
  const isAdmin = user.role === 'ADMIN';
  const isReporter = item.reporterId.toString() === user._id.toString();

  if (item.handedToSecurity) {
    if (!isAdmin) {
      throw new appError(
        'This item is at the Security Desk and can only be managed by an admin',
        403
      );
    }
    return;
  }

  if (!isReporter && !isAdmin) {
    throw new appError('Only the finder can manage claims on this item', 403);
  }
}

export async function submitClaim({
  itemId,
  claimantId,
  answer,
  linkedLostItemId = null,
}) {
  const item = await Item.findById(itemId);
  if (!item) {
    throw new appError('Item not found', 404);
  }

  if (item.type !== 'FOUND') {
    throw new appError('Claims can only be submitted on FOUND items', 400);
  }

  if (item.status !== 'OPEN') {
    throw new appError('This item is no longer open for claims', 409);
  }

  if (item.reporterId.toString() === claimantId.toString()) {
    throw new appError('You cannot claim an item you reported', 400);
  }

  if (linkedLostItemId) {
    const lostItem = await Item.findOne({
      _id: linkedLostItemId,
      reporterId: claimantId,
      type: 'LOST',
    });
    if (!lostItem) {
      throw new appError('Linked lost report not found or not owned by you', 400);
    }
  }

  const existingClaims = await Claim.find({ itemId, claimantId }).lean();

  if (existingClaims.some((c) => c.status === 'PENDING')) {
    throw new appError(
      'You already have a pending claim on this item',
      409
    );
  }

  if (existingClaims.length >= MAX_CLAIM_ATTEMPTS_PER_ITEM) {
    throw new appError(
      `Maximum claim attempts (${MAX_CLAIM_ATTEMPTS_PER_ITEM}) reached for this item`,
      429
    );
  }

  const claim = await Claim.create({
    itemId,
    claimantId,
    linkedLostItemId: linkedLostItemId || null,
    answer,
    status: 'PENDING',
  });

  await Notification.create({
    userId: item.reporterId,
    type: 'CLAIM_SUBMITTED',
    itemId: item._id,
    message: `A student submitted a verification claim for your found "${item.title}".`,
  });

  return claim;
}

export async function approveClaim({ claimId, actor }) {
  const claim = await Claim.findById(claimId);
  if (!claim) {
    throw new appError('Claim not found', 404);
  }

  if (claim.status !== 'PENDING') {
    throw new appError(`Claim is already ${claim.status}`, 409);
  }

  const item = await Item.findById(claim.itemId);
  if (!item) {
    throw new appError('Associated item not found', 404);
  }

  assertCanManageItem(item, actor);
  assertValidTransition(item.status, 'HANDOVER_READY');

  const handoverPin = generateHandoverPin();

  const lockedItem = await Item.findOneAndUpdate(
    { _id: item._id, status: 'OPEN' },
    {
      $set: {
        status: 'HANDOVER_READY',
        approvedClaimId: claim._id,
        handoverPin,
      },
    },
    { new: true }
  );

  if (!lockedItem) {
    throw new appError(
      'Another claim was just approved for this item',
      409
    );
  }

  const competingClaims = await Claim.find({
    itemId: item._id,
    _id: { $ne: claim._id },
    status: 'PENDING',
  })
    .select('claimantId')
    .lean();

  await Promise.all([
    Claim.updateOne({ _id: claim._id }, { $set: { status: 'APPROVED' } }),
    Claim.updateMany(
      { itemId: item._id, _id: { $ne: claim._id }, status: 'PENDING' },
      { $set: { status: 'REJECTED' } }
    ),
  ]);

  const notifications = [
    {
      userId: claim.claimantId,
      type: 'CLAIM_APPROVED',
      itemId: item._id,
      message: `Your claim for "${item.title}" was approved! Check your dashboard for contact details and your 6-digit handover PIN.`,
    },
    ...competingClaims.map((other) => ({
      userId: other.claimantId,
      type: 'CLAIM_REJECTED',
      itemId: item._id,
      message: `Another claim was approved for "${item.title}".`,
    })),
  ];

  await Notification.insertMany(notifications);

  return {
    item: lockedItem,
    approvedClaimId: claim._id,
  };
}

export async function rejectClaim({ claimId, actor }) {
  const claim = await Claim.findById(claimId);
  if (!claim) {
    throw new appError('Claim not found', 404);
  }

  if (claim.status !== 'PENDING') {
    throw new appError(`Claim is already ${claim.status}`, 409);
  }

  const item = await Item.findById(claim.itemId);
  if (!item) {
    throw new appError('Associated item not found', 404);
  }

  assertCanManageItem(item, actor);

  claim.status = 'REJECTED';
  await claim.save();

  await Notification.create({
    userId: claim.claimantId,
    type: 'CLAIM_REJECTED',
    itemId: item._id,
    message: `Your verification answer for "${item.title}" was not accepted.`,
  });

  return claim;
}

export async function verifyHandoverPin({ itemId, pin, actor }) {
  const item = await Item.findById(itemId).select('+handoverPin');
  if (!item) {
    throw new appError('Item not found', 404);
  }

  assertCanManageItem(item, actor);
  assertValidTransition(item.status, 'RETURNED');

  if (!item.handoverPin || item.handoverPin !== pin) {
    throw new appError('Invalid handover PIN', 400);
  }

  const returnedItem = await Item.findOneAndUpdate(
    { _id: item._id, status: 'HANDOVER_READY', handoverPin: pin },
    {
      $set: {
        status: 'RETURNED',
        handoverPin: null, 
      },
    },
    { new: true }
  );

  if (!returnedItem) {
    throw new appError('Item handover was already completed or revoked', 409);
  }

  if (item.approvedClaimId) {
    const approvedClaim = await Claim.findById(item.approvedClaimId).lean();
    if (approvedClaim) {
      if (approvedClaim.linkedLostItemId) {
        await Item.updateOne(
          { _id: approvedClaim.linkedLostItemId, status: 'OPEN' },
          { $set: { status: 'RETURNED' } }
        );
      }

      await Notification.create({
        userId: approvedClaim.claimantId,
        type: 'ITEM_RETURNED',
        itemId: item._id,
        message: `Handover confirmed! "${item.title}" is now marked as RETURNED.`,
      });
    }
  }

  return returnedItem;
}

export async function revokeApproval({ itemId, actor }) {
  const item = await Item.findById(itemId);
  if (!item) {
    throw new appError('Item not found', 404);
  }

  assertCanManageItem(item, actor);
  assertValidTransition(item.status, 'OPEN');

  const previousClaimId = item.approvedClaimId;

  const reopenedItem = await Item.findOneAndUpdate(
    { _id: item._id, status: 'HANDOVER_READY' },
    {
      $set: {
        status: 'OPEN',
        approvedClaimId: null,
        handoverPin: null,
      },
    },
    { new: true }
  );

  if (!reopenedItem) {
    throw new appError('Item is not currently in HANDOVER_READY state', 409);
  }

  if (previousClaimId) {
    const expiredClaim = await Claim.findByIdAndUpdate(
      previousClaimId,
      { $set: { status: 'EXPIRED' } },
      { new: true }
    );

    if (expiredClaim) {
      await Notification.create({
        userId: expiredClaim.claimantId,
        type: 'CLAIM_REJECTED',
        itemId: item._id,
        message: `Approval for "${item.title}" was revoked due to handover timeout. The item is open again.`,
      });
    }
  }

  return reopenedItem;
}