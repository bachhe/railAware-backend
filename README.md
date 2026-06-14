# RailAware Routing Backend

Backend service responsible for railway-aware route planning and risk assessment.

## Overview

RailAware Routing Backend extends traditional route planning by incorporating railway crossing intelligence into navigation decisions.

The service generates alternative routes, detects railway crossings along each route, estimates user arrival times at those crossings, predicts future train positions, and recommends the route with the lowest likelihood of railway-related delays.

---

## Features

- Multi-route generation using OpenRouteService
- Railway crossing detection along route geometry
- Route distance and duration analysis
- Crossing arrival time estimation
- Predictive train position integration
- Railway crossing risk scoring
- Alternative route recommendation
- Encoded and decoded route geometry support
- REST API interface

---

## Architecture

```text
Client
  │
  ▼
Route API
  │
  ▼
OpenRouteService
  │
  ▼
Polyline Decoder
  │
  ▼
Crossing Detection Engine
  │
  ▼
ETA Calculator
  │
  ▼
Rail Prediction Engine
  │
  ▼
Risk Scoring
  │
  ▼
Recommended Route
```

---

## Project Structure

```text
src/
│
├── controllers/
│   └── routeController.js
│
├── routes/
│   └── route.js
│
├── services/
│   ├── openRouteService.js
│   ├── crossingDetector.js
│   └── railPredictionService.js
│
├── utils/
│   └── polyline.js
│
├── data/
│   └── crossings.json
│
├── app.js
└── server.js
```

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd railaware-routing
```

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create a `.env` file:

```env
PORT=3000

ORS_API_KEY=your_openrouteservice_api_key

RAILPRED_URL=https://railpred.opensourcenitj.com
```

---

## Running the Server

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

---

## API

### Health Check

```http
GET /health
```

Response:

```json
{
  "success": true,
  "service": "railaware-routing"
}
```

---

### Generate Route

```http
POST /api/route
```

Request:

```json
{
  "sourceLat": 19.022472,
  "sourceLng": 73.319111,
  "destinationLat": 18.742,
  "destinationLng": 73.43,
  "area": "mumbai"
}
```

---

## Response Structure

```json
{
  "success": true,
  "recommendedRoute": {},
  "routes": []
}
```

Each route contains:

```json
{
  "routeIndex": 0,
  "distance": 48734.2,
  "duration": 2837.6,
  "crossingCount": 4,
  "blockedCrossingCount": 0,
  "riskScore": 0,
  "recommended": true,
  "encodedPolyline": "...",
  "polyline": [],
  "crossings": []
}
```

---

## Railway Crossing Analysis

For every detected crossing:

1. Distance along route is calculated.
2. Estimated user arrival time is determined.
3. Future train positions are requested from the prediction engine.
4. Nearby trains are evaluated.
5. Crossing risk is assessed.
6. Route score is updated.

---

## Route Ranking

Routes are ranked using:

1. Railway crossing risk score
2. Number of predicted blocked crossings
3. Travel duration

The route with the lowest risk score is returned as the recommended route.

---

## Data Sources

### Route Generation

OpenRouteService Directions API

### Railway Crossings

Custom railway crossing dataset containing:

- Crossing ID
- Railway section
- Latitude
- Longitude
- Crossing metadata

### Train Predictions

RailPred Prediction Engine

Predicts train positions for future timestamps, enabling crossing-aware route recommendations.

---

## Future Improvements

- Real-time railway feeds
- Train speed estimation
- Crossing closure probability models
- Redis caching layer
- Nationwide crossing coverage
- Historical analytics
- Live navigation updates

---

## License

MIT License
