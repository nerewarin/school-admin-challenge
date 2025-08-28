const { app } = require("./app.js");
const { env } = require("./config");

const PORT = env.PORT;

console.log("=== SERVER STARTING ===");
console.log(`Port: ${PORT}`);
console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);

app.listen(PORT, () => {
  console.log("=== SERVER READY === ");
});
