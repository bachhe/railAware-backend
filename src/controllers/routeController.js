const { getRoutes } = require("../services/openRotueService");
const { decodeGeometry } = require("../utils/polyline");

const crossings = require("../data/crossings.json");

const { findCrossingsOnRoute } = require("../services/crossingDetector");

const { isCrossingLikelyClosed } = require("../services/railPredictionService");

async function calculateRoute(req, res) {
  try {
    const {
      sourceLat,
      sourceLng,
      destinationLat,
      destinationLng,
      area = "mumbai",
    } = req.body;

    const routes = await getRoutes(
      sourceLat,
      sourceLng,
      destinationLat,
      destinationLng,
    );

    const processedRoutes = await Promise.all(
      routes.routes.map(async (route, routeIndex) => {
        const points = decodeGeometry(route.geometry);

        const routeCrossings = findCrossingsOnRoute(points, crossings, 75);

        const avgSpeed = route.summary.distance / route.summary.duration;

        const enrichedCrossings = await Promise.all(
          routeCrossings.map(async (crossing) => {
            const arrivalSeconds = crossing.routeDistanceMeters / avgSpeed;

            try {
              const prediction = await isCrossingLikelyClosed(
                crossing,
                area,
                arrivalSeconds,
              );

              return {
                ...crossing,

                etaSeconds: Math.round(arrivalSeconds),

                predictedClosed: prediction.predictedClosed,

                nearestTrainMeters: prediction.trainDistance,
              };
            } catch (err) {
              console.error("RailPred error", err.message);

              return {
                ...crossing,

                etaSeconds: Math.round(arrivalSeconds),

                predictedClosed: false,

                nearestTrainMeters: null,
              };
            }
          }),
        );

        const blockedCrossings = enrichedCrossings.filter(
          (c) => c.predictedClosed,
        );

        const riskScore = blockedCrossings.length * 100;

        return {
          routeIndex,

          distance: route.summary.distance,

          duration: route.summary.duration,

          crossingCount: enrichedCrossings.length,

          blockedCrossingCount: blockedCrossings.length,

          riskScore,

          recommended: blockedCrossings.length === 0,

          polyline: points,
          encodedPolyline: route.geometry,

          crossings: enrichedCrossings,
        };
      }),
    );

    processedRoutes.sort((a, b) => {
      if (a.riskScore !== b.riskScore) {
        return a.riskScore - b.riskScore;
      }

      return a.duration - b.duration;
    });

    return res.json({
      success: true,

      recommendedRoute: processedRoutes[0],

      routes: processedRoutes,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

module.exports = {
  calculateRoute,
};
