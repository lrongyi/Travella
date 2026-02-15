import { Router } from "express";
import passport from "../middleware/passport.js";

const router = Router();

// Initiate Google OAuth
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Google OAuth callback
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.FRONTEND_URL}/`,
  }),
  (_req, res) => {
    // Successful authentication, redirect to frontend
    res.redirect(`${process.env.FRONTEND_URL}/trips`);
  }
);

// Get current session/user
router.get("/session", (req, res) => {
  if (req.isAuthenticated() && req.user) {
    res.json({
      user: {
        id: (req.user as { id: string }).id,
        name: (req.user as { name?: string }).name,
        email: (req.user as { email?: string }).email,
        image: (req.user as { image?: string }).image,
      },
    });
  } else {
    res.json({ user: null });
  }
});

// Logout
router.post("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      res.status(500).json({ error: "Failed to logout" });
      return;
    }
    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ error: "Failed to destroy session" });
        return;
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });
});

export default router;
