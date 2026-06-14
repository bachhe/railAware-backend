const axios = require("axios");

async function getRoutes(sourceLat, sourceLng, destinationLat, destinationLng) {
  const response = await axios.post(
    "https://api.openrouteservice.org/v2/directions/driving-car",
    {
      coordinates: [
        [sourceLng, sourceLat],
        [destinationLng, destinationLat],
      ],

      alternative_routes: {
        target_count: 2,
        share_factor: 0.6,
      },
    },
    {
      headers: {
        Authorization: process.env.ORS_API_KEY,
        "Content-Type": "application/json",
      },
    },
  );

  return response.data;
}

module.exports = {
  getRoutes,
};
