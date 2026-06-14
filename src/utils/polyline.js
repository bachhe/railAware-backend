const polyline = require("@mapbox/polyline");

function decodeGeometry(encoded) {
  return polyline.decode(encoded).map(([lat, lng]) => ({
    lat,
    lng,
  }));
}

module.exports = {
  decodeGeometry,
};
