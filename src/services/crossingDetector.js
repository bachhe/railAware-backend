const { getDistance } = require("geolib");

/*
 * Convert lat/lng to local XY coordinates.
 * Good enough for distances <100km.
 */
function toXY(lat, lng) {
  const R = 6371000;

  const x = ((lng * Math.PI) / 180) * R * Math.cos((lat * Math.PI) / 180);

  const y = ((lat * Math.PI) / 180) * R;

  return { x, y };
}

function pointToSegmentProjection(point, segStart, segEnd) {
  const p = toXY(point.lat, point.lng);
  const a = toXY(segStart.lat, segStart.lng);
  const b = toXY(segEnd.lat, segEnd.lng);

  const abx = b.x - a.x;
  const aby = b.y - a.y;

  const apx = p.x - a.x;
  const apy = p.y - a.y;

  const abLenSq = abx * abx + aby * aby;

  if (abLenSq === 0) {
    return {
      distance: Math.sqrt(apx * apx + apy * apy),
      t: 0,
    };
  }

  let t = (apx * abx + apy * aby) / abLenSq;

  t = Math.max(0, Math.min(1, t));

  const closestX = a.x + abx * t;
  const closestY = a.y + aby * t;

  const dx = p.x - closestX;
  const dy = p.y - closestY;

  return {
    distance: Math.sqrt(dx * dx + dy * dy),
    t,
  };
}

function findCrossingsOnRoute(routePoints, crossings, thresholdMeters = 50) {
  const found = [];

  // cumulative route distances
  const cumulative = [0];

  for (let i = 1; i < routePoints.length; i++) {
    cumulative.push(
      cumulative[i - 1] +
        getDistance(
          {
            latitude: routePoints[i - 1].lat,
            longitude: routePoints[i - 1].lng,
          },
          {
            latitude: routePoints[i].lat,
            longitude: routePoints[i].lng,
          },
        ),
    );
  }

  for (const crossing of crossings) {
    let minDistance = Infinity;

    let bestSegment = -1;
    let bestT = 0;

    for (let i = 0; i < routePoints.length - 1; i++) {
      const result = pointToSegmentProjection(
        crossing,
        routePoints[i],
        routePoints[i + 1],
      );

      if (result.distance < minDistance) {
        minDistance = result.distance;
        bestSegment = i;
        bestT = result.t;
      }
    }

    if (minDistance <= thresholdMeters) {
      const segmentLength = getDistance(
        {
          latitude: routePoints[bestSegment].lat,
          longitude: routePoints[bestSegment].lng,
        },
        {
          latitude: routePoints[bestSegment + 1].lat,
          longitude: routePoints[bestSegment + 1].lng,
        },
      );

      const routeDistanceMeters =
        cumulative[bestSegment] + segmentLength * bestT;

      found.push({
        ...crossing,
        distance: Math.round(minDistance),

        segmentIndex: bestSegment,

        routeDistanceMeters: Math.round(routeDistanceMeters),
      });
    }
  }

  return found.sort((a, b) => a.routeDistanceMeters - b.routeDistanceMeters);
}

module.exports = {
  findCrossingsOnRoute,
};
