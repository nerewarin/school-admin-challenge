const { app } = require("./app.js");
const { env } = require("./config");

const PORT = env.PORT;

console.log("=== SERVER STARTING ===");
console.log(`Port: ${PORT}`);
console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);

// TEST: Add a timer to see if console.log works at all
setInterval(() => {
  console.log(`TIMER TEST: ${new Date().toISOString()}`);
}, 5000);

app.listen(PORT, () => {
  console.log("=== SERVER READY === ");
});
