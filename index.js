const express = require("express");
const cors = require("cors");
const { connectToDb } = require("./config/mongodb");
const { errorHandler } = require("./middleware/errorHandler");
const auth = require("./middleware/auth");

const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");
const userRoutes = require("./routes/users");
const notificationRoutes = require("./routes/notifications");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Welcome to my API");
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", auth, notificationRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
connectToDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error);
  });

module.exports = app;
