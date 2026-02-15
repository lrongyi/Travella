import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { getCountryFromCoordinates } from "../lib/geocode.js";
import { AuthUser } from "../types/authuser.js";

const router = Router();

// GET /api/globe - Get all locations for the globe view
router.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as AuthUser;

    const locations = await prisma.location.findMany({
      where: {
        OR: [
          { trip: { userId: user.id } },
          { trip: { contributors: { some: { userId: user.id } } } },
        ],
      },
      select: {
        locationTitle: true,
        lat: true,
        lng: true,
        trip: { select: { title: true } },
      },
    });

    const transformedLocations = await Promise.all(
      locations.map(async (loc) => {
        const geocodeRes = await getCountryFromCoordinates(loc.lat, loc.lng);
        return {
          name: `${loc.trip.title} - ${geocodeRes.formattedAddress}`,
          lat: loc.lat,
          lng: loc.lng,
          country: geocodeRes.country,
        };
      })
    );

    res.json(transformedLocations);
  } catch (error) {
    console.error("Error fetching globe data:", error);
    res.status(500).json({ error: "Internal Error" });
  }
});

export default router;
