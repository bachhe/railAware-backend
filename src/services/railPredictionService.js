const axios = require("axios");
const { getDistance } = require("geolib");

const BASE_URL =
  process.env.RAILPRED_URL || "https://railpred.opensourcenitj.com";

const cache = new Map();

async function getPrediction(area, seconds) {
  const rounded = Math.round(seconds);

  const cacheKey = `${area}-${rounded}`;

  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const { data } = await axios.get(`${BASE_URL}/predict`, {
    params: {
      area,
      seconds: rounded,
    },
    timeout: 5000,
  });

  cache.set(cacheKey, data);

  return data;
}

async function isCrossingLikelyClosed(crossing, area, arrivalSeconds) {
  const windows = [-60, 0, 60];

  let nearestTrain = Infinity;

  for (const offset of windows) {
    const prediction = await getPrediction(
      area,
      Math.max(0, arrivalSeconds + offset),
    );

    for (const [lat, lng] of prediction.pos || []) {
      const distance = getDistance(
        {
          latitude: crossing.lat,
          longitude: crossing.lng,
        },
        {
          latitude: lat,
          longitude: lng,
        },
      );

      nearestTrain = Math.min(nearestTrain, distance);

      if (distance <= 1200) {
        return {
          predictedClosed: true,
          trainDistance: distance,
        };
      }
    }
  }

  return {
    predictedClosed: false,
    trainDistance: nearestTrain === Infinity ? null : nearestTrain,
  };
}

module.exports = {
  isCrossingLikelyClosed,
};
