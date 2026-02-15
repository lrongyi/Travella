import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { geocodeAddress } from "../lib/geocode.js";

const router = Router();

// POST /api/locations - Add a new location to a trip
router.post("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const { address, icon, arrivalTime, tripId } = req.body;

    if (!address || !icon || !arrivalTime || !tripId) {
      res.status(400).json({ error: "Missing fields" });
      return;
    }

    const { lat, lng } = await geocodeAddress(address);

    const location = await prisma.location.create({
      data: {
        locationTitle: address,
        lat,
        lng,
        tripId,
        icon,
        arrivalTime: new Date(arrivalTime),
      },
    });

    res.status(201).json(location);
  } catch (error) {
    console.error("Error adding location:", error);
    res.status(500).json({ error: "Internal Error" });
  }
});

// PUT /api/locations/:locationId - Edit a location
router.put("/:locationId", requireAuth, async (req: Request, res: Response) => {
  try {
    const locationId = req.params.locationId as string;
    const { address, icon, arrivalTime } = req.body;

    if (!address || !icon || !arrivalTime) {
      res.status(400).json({ error: "Missing fields" });
      return;
    }

    const { lat, lng } = await geocodeAddress(address);

    const updated = await prisma.location.update({
      where: { id: locationId },
      data: {
        locationTitle: address,
        lat,
        lng,
        icon,
        arrivalTime: new Date(arrivalTime),
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Error editing location:", error);
    res.status(500).json({ error: "Internal Error" });
  }
});

// DELETE /api/locations/:locationId - Delete a location
router.delete(
  "/:locationId",
  requireAuth,
  async (req: Request, res: Response) => {
    try {
      const locationId = req.params.locationId as string;

      await prisma.location.delete({ where: { id: locationId } });

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting location:", error);
      res.status(500).json({ error: "Internal Error" });
    }
  }
);

export default router;
