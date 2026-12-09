import { Item } from '../models/Item.js';
import { Notification } from '../models/Notification.js';
import { findMatches } from '../services/matcher.service.js';
import { appError } from '../utils/appError.js';

async function findOppositeCandidates(type, category) {
  const oppositeType = type === 'LOST' ? 'FOUND' : 'LOST';

  return Item.find({
    type: oppositeType,
    status: 'OPEN',
    category,
    expiresAt: { $gt: new Date() },
  })
    .populate('reporterId', 'name') 
    .lean();
}

export async function previewMatches(req, res, next) {
  try {
    const draft = req.body;
    const candidates = await findOppositeCandidates(draft.type, draft.category);
    const matches = findMatches(draft, candidates, { limit: 3 });

    res.status(200).json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (err) {
    next(err);
  }
}

export async function createItem(req, res, next) {
  try {
    const item = await Item.create({
      ...req.body,
      reporterId: req.user._id,
    });

    const candidates = await findOppositeCandidates(item.type, item.category);
    const potentialMatches = findMatches(item.toObject(), candidates, { limit: 5 });

    const notifications = potentialMatches
      .filter((match) => {
        const ownerId =
          match.item.reporterId?._id?.toString() ||
          match.item.reporterId?.toString();
        return ownerId && ownerId !== req.user._id.toString();
      })
      .map((match) => ({
        userId: match.item.reporterId._id || match.item.reporterId,
        type: 'MATCH_FOUND',
        itemId: match.item._id,
        matchedItemId: item._id,
        score: match.score,
        message: `${match.score}% match for your ${match.item.type.toLowerCase()} "${match.item.title}": "${item.title}" near ${item.zone}.`,
      }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      success: true,
      item,
      potentialMatches,
    });
  } catch (err) {
    next(err);
  }
}

export async function listItems(req, res, next) {
  try {
    const { type, category, zone, status, search, page, limit } =
      req.validatedQuery;

    const filter = { expiresAt: { $gt: new Date() } };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (zone) filter.zone = zone;
    if (status) filter.status = status;

    if (search) {
      const safeRegex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );
      filter.$or = [
        { title: safeRegex },
        { description: safeRegex },
        { brand: safeRegex },
        { color: safeRegex },
      ];
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Item.find(filter)
        .populate('reporterId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Item.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
      items,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyItems(req, res, next) {
  try {
    const items = await Item.find({ reporterId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      items,
    });
  } catch (err) {
    next(err);
  }
}

export async function getItemById(req, res, next) {
  try {
    const item = await Item.findById(req.params.id)
      .populate('reporterId', 'name')
      .lean();

    if (!item) {
      throw new appError('Item not found', 404);
    }

    res.status(200).json({
      success: true,
      item,
    });
  } catch (err) {
    next(err);
  }
}

export async function getItemMatches(req, res, next) {
  try {
    const item = await Item.findById(req.params.id).lean();
    if (!item) {
      throw new appError('Item not found', 404);
    }

    const candidates = await findOppositeCandidates(item.type, item.category);
    const matches = findMatches(item, candidates, { limit: 5 });

    res.status(200).json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (err) {
    next(err);
  }
}