const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Checks the JWT (from the cookie or the Authorization header)
module.exports = async function requireAuth(req, res, next) {
  try {
    let token = req.cookies && req.cookies.token;
    const header = req.headers.authorization;
    if (!token && header && header.startsWith("Bearer ")) {
      token = header.split(" ")[1];
    }
    if (!token) {
      return res.status(401).json({ error: "Not logged in" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: "User no longer exists" });
    }

    req.user = { id: user._id, name: user.name, email: user.email };
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};
