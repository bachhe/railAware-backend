const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const routeRouter = require("./routes/route");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (_, res) => {
  res.json({
    success: true,
    service: "railaware-routing",
  });
});

app.use("/api/route", routeRouter);

module.exports = app;
