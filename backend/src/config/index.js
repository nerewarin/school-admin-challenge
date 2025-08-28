const { corsPolicy } = require("./cors");
const { db } = require("./db");
const { env } = require("./env");
const { features } = require("./features");

module.exports = {
  cors: corsPolicy,
  db,
  env,
  features,
};
