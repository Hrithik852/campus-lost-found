import { Claim } from '../models/Claim.js';
import { Item } from '../models/Item.js';
import {
  submitClaim,
  approveClaim,
  rejectClaim,
  verifyHandoverPin,
  revokeApproval,
} from '../services/claim.service.js';
import { appError } from '../utils/appError.js';

export async function createClaimHandler(req, res, next) {
  try {
    const claim = await submitClaim({
      itemId: req.params.itemId,
      claimantId: req.user._id,
      answer: req.body.answer,
      linkedLostItemId: req.body.linkedLostItemId,
    });

    res.status(201).json({ success: true, claim });
  } catch (err) {
    next(err);
  }
}

export async function getMyClaimsHandler(req, res, next) {
  try {
    const claims = await Claim.find({ claimantId: req.user._id })
      .populate({
        path: 'itemId',
        select: '+handoverPin',
        populate: {
          path: 'reporterId',
          select: 'name email +phone',
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    const sanitized = claims.map((claim) => {
      const item = claim.itemId;
      const isHandoverActive =
        claim.status === 'APPROVED' && item?.status === 'HANDOVER_READY';

      if (!item) return claim;

      return {
        ...claim,
        handoverPin: isHandoverActive ? item.handoverPin : null,
        finderContact: isHandoverActive
          ? {
              name: item.reporterId?.name,
              email: item.reporterId?.email,
              phone: item.reporterId?.phone,
            }
          : null,
        itemId: {
          _id: item._id,
          title: item.title,
          category: item.category,
          zone: item.zone,
          status: item.status,
          handedToSecurity: item.handedToSecurity,
          verificationQuestion: item.verificationQuestion,
        },
      };
    });

    res.status(200).json({ success: true, claims: sanitized });
  } catch (err) {
    next(err);
  }
}

export async function getItemClaimsHandler(req, res, next) {
  try {
    const item = await Item.findById(req.params.itemId).lean();
    if (!item) {
      throw new appError('Item not found', 404);
    }

    const isAdmin = req.user.role === 'ADMIN';
    const isReporter = item.reporterId.toString() === req.user._id.toString();

    if (!isReporter && !isAdmin) {
      throw new appError('Not authorized to view claims for this item', 403);
    }

    const claims = await Claim.find({ itemId: item._id })
      .populate('claimantId', 'name email +phone')
      .sort({ createdAt: -1 })
      .lean();

    const sanitized = claims.map((claim) => {
      const showContact =
        claim.status === 'APPROVED' && item.status === 'HANDOVER_READY';

      return {
        ...claim,
        claimantId: {
          _id: claim.claimantId?._id,
          name: claim.claimantId?.name,
          ...(showContact && {
            email: claim.claimantId?.email,
            phone: claim.claimantId?.phone,
          }),
        },
      };
    });

    res.status(200).json({ success: true, claims: sanitized });
  } catch (err) {
    next(err);
  }
}

export async function approveClaimHandler(req, res, next) {
  try {
    const result = await approveClaim({
      claimId: req.params.id,
      actor: req.user,
    });

    res.status(200).json({
      success: true,
      message: 'Claim approved. A 6-digit handover PIN has been issued to the owner.',
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

export async function rejectClaimHandler(req, res, next) {
  try {
    const claim = await rejectClaim({
      claimId: req.params.id,
      actor: req.user,
    });

    res.status(200).json({ success: true, claim });
  } catch (err) {
    next(err);
  }
}

export async function verifyPinHandler(req, res, next) {
  try {
    const item = await verifyHandoverPin({
      itemId: req.params.itemId,
      pin: req.body.pin,
      actor: req.user,
    });

    res.status(200).json({
      success: true,
      message: 'Handover verified. Item marked as RETURNED.',
      item,
    });
  } catch (err) {
    next(err);
  }
}

export async function revokeApprovalHandler(req, res, next) {
  try {
    const item = await revokeApproval({
      itemId: req.params.itemId,
      actor: req.user,
    });

    res.status(200).json({
      success: true,
      message: 'Approval revoked. Item is open for claims again.',
      item,
    });
  } catch (err) {
    next(err);
  }
}