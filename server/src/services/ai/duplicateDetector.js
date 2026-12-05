import { listComplaints } from '../store/dataStore.js';
import { haversineDistanceMeters } from '../../utils/geo.js';
import { jaccardSimilarity } from '../../utils/textSimilarity.js';

export async function detectDuplicateComplaints({
  category,
  title = '',
  description = '',
  latitude = null,
  longitude = null,
  area = '',
  excludeComplaintId = null,
}) {
  const { items: allComplaints } = await listComplaints({}, { page: 1, limit: 200 });
  const inputText = `${title} ${description}`.trim();
  const hasCoords =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    !Number.isNaN(latitude) &&
    !Number.isNaN(longitude);

  const candidates = [];

  for (const c of allComplaints) {
    if (excludeComplaintId && c.complaintId === excludeComplaintId) continue;
    // Skip verified complaints older than 30 days unless very close
    const ageDays =
      (Date.now() - new Date(c.createdAt).getTime()) / (1000 * 3600 * 24);
    if (c.status === 'verified' && ageDays > 30) continue;

    let score = 0;
    const reasons = [];

    if (category && c.category === category) {
      score += 0.3;
      reasons.push('Same civic category');
    }

    let distanceMeters = null;
    if (
      hasCoords &&
      typeof c.location?.latitude === 'number' &&
      typeof c.location?.longitude === 'number'
    ) {
      distanceMeters = Math.round(
        haversineDistanceMeters(
          latitude,
          longitude,
          c.location.latitude,
          c.location.longitude
        )
      );
      if (distanceMeters <= 250) {
        score += 0.45;
        reasons.push(`Very close (${distanceMeters}m away)`);
      } else if (distanceMeters <= 800) {
        score += 0.3;
        reasons.push(`Nearby (${distanceMeters}m away)`);
      } else if (distanceMeters <= 1500) {
        score += 0.15;
        reasons.push(`Within ${distanceMeters}m`);
      }
    } else if (
      area &&
      c.location?.area &&
      c.location.area.toLowerCase() === area.toLowerCase()
    ) {
      score += 0.25;
      reasons.push(`Same locality (${c.location.area})`);
    }

    const textSim = jaccardSimilarity(
      inputText,
      `${c.title || ''} ${c.description || ''}`
    );
    if (textSim >= 0.35) {
      score += 0.35;
      reasons.push('High description similarity');
    } else if (textSim >= 0.15) {
      score += 0.2;
      reasons.push('Similar keywords');
    }

    if (ageDays <= 14) {
      score += 0.05;
    }

    if (score >= 0.45) {
      candidates.push({
        _id: c._id,
        complaintId: c.complaintId,
        title: c.title,
        category: c.category,
        severity: c.severity,
        status: c.status,
        area: c.location?.area || '',
        address: c.location?.address || '',
        distanceMeters,
        similarityScore: Number(Math.min(0.99, score).toFixed(2)),
        supporterCount: c.supporterCount || 1,
        reasons,
        createdAt: c.createdAt,
      });
    }
  }

  candidates.sort((a, b) => b.similarityScore - a.similarityScore);
  return candidates.slice(0, 5);
}
