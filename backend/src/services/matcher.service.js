import { CAMPUS_ZONE_GRAPH } from '../config/constants.js';
import { tokenizeText } from '../utils/tokenizer.js';

export const MATCH_THRESHOLD = 60;

const WEIGHTS = Object.freeze({
  CATEGORY: 35,
  ZONE_SAME: 25,
  ZONE_ADJACENT: 15,
  ZONE_OTHER: 5,
  TIME_MAX: 20,
  KEYWORDS_MAX: 20,
});

const MS_PER_HOUR = 1000 * 60 * 60;
const MAX_AFTER_HOURS = 7 * 24; 

export function scoreZone(zoneA, zoneB) {
  if (!zoneA || !zoneB) return 0;
  if (zoneA === zoneB) return WEIGHTS.ZONE_SAME;

  const neighbors = CAMPUS_ZONE_GRAPH[zoneA] || [];
  if (neighbors.includes(zoneB)) return WEIGHTS.ZONE_ADJACENT;

  return WEIGHTS.ZONE_OTHER;
}

export function scoreTimeWindow(lostTime, foundTime) {
  const lostMs = new Date(lostTime).getTime();
  const foundMs = new Date(foundTime).getTime();

  if (Number.isNaN(lostMs) || Number.isNaN(foundMs)) return 0;

  const diffHours = (foundMs - lostMs) / MS_PER_HOUR;

  if (diffHours >= 0) {
    if (diffHours >= MAX_AFTER_HOURS) return 0;
    return Math.round(WEIGHTS.TIME_MAX * (1 - diffHours / MAX_AFTER_HOURS));
  }

  const hoursEarlier = Math.abs(diffHours);
  if (hoursEarlier <= 12) return 12;
  if (hoursEarlier <= 24) return 6;
  return 0;
}

function getTokens(item) {
  if (Array.isArray(item.normalizedTokens) && item.normalizedTokens.length > 0) {
    return item.normalizedTokens;
  }
  return tokenizeText(item.title, item.color, item.brand, item.description);
}

export function scoreKeywords(itemA, itemB) {
  const setA = new Set(getTokens(itemA));
  const setB = new Set(getTokens(itemB));

  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }

  const union = setA.size + setB.size - intersection;
  return Math.round((intersection / union) * WEIGHTS.KEYWORDS_MAX);
}

export function scoreMatch(sourceItem, candidateItem) {
  const zeroResult = {
    total: 0,
    breakdown: { category: 0, zone: 0, time: 0, keywords: 0 },
  };

  if (sourceItem.type === candidateItem.type) return zeroResult;
  if (sourceItem.category !== candidateItem.category) return zeroResult;

  const lostItem = sourceItem.type === 'LOST' ? sourceItem : candidateItem;
  const foundItem = sourceItem.type === 'FOUND' ? sourceItem : candidateItem;

  const category = WEIGHTS.CATEGORY;
  const zone = scoreZone(sourceItem.zone, candidateItem.zone);
  const time = scoreTimeWindow(lostItem.eventTime, foundItem.eventTime);
  const keywords = scoreKeywords(sourceItem, candidateItem);

  return {
    total: category + zone + time + keywords,
    breakdown: { category, zone, time, keywords },
  };
}

export function findMatches(
  sourceItem,
  candidates,
  { threshold = MATCH_THRESHOLD, limit = 5 } = {}
) {
  const sourceId = sourceItem._id?.toString();

  return candidates
    .filter((candidate) => {
      if (candidate.status && candidate.status !== 'OPEN') return false;
      if (sourceId && candidate._id?.toString() === sourceId) return false;
      return (
        candidate.type !== sourceItem.type &&
        candidate.category === sourceItem.category
      );
    })
    .map((candidate) => {
      const { total, breakdown } = scoreMatch(sourceItem, candidate);
      return { item: candidate, score: total, breakdown };
    })
    .filter((match) => match.score >= threshold)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.item.eventTime) - new Date(a.item.eventTime);
    })
    .slice(0, limit);
}