import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import type { AuthUser } from "../types/authuser.js";

const router = Router();

// GET /api/trips - Get all trips for the current user
router.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as AuthUser).id;

    const trips = await prisma.trip.findMany({
      where: { userId: userId },
    });

    const sharedTrips = await prisma.contributorsToTrip.findMany({
      where: { userId: userId },
      include: { trip: true },
    });

    const sortedTrips = [...trips].sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );

    res.json({
      trips: sortedTrips,
      sharedTrips: sharedTrips.map((st) => ({
        ...st.trip,
        tripId: st.tripId,
      })),
    });
  } catch (error) {
    console.error("Error fetching trips:", error);
    res.status(500).json({ error: "Internal Error" });
  }
});

// GET /api/trips/:tripId - Get a single trip with locations and contributors
router.get("/:tripId", requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as AuthUser;
    const tripId = req.params.tripId as string;

    const trip = await prisma.trip.findFirst({
      where: {
        id: tripId,
        OR: [
          { userId: user.id },
          { contributors: { some: { userId: user.id } } },
        ],
      },
      include: {
        locations: true,
      },
    });

    if (!trip) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    const contributors = await prisma.contributorsToTrip.findMany({
      where: { tripId },
      include: { contributor: true },
    });

    const tripWithContributors = {
      ...trip,
      contributors: contributors.map((c) => c.contributor),
    };

    res.json(tripWithContributors);
  } catch (error) {
    console.error("Error fetching trip:", error);
    res.status(500).json({ error: "Internal Error" });
  }
});

// POST /api/trips - Create a new trip
router.post("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as AuthUser;
    const { title, description, imageUrl, startDate, endDate, contributors } =
      req.body;

    if (!title || !description || !startDate || !endDate) {
      res.status(400).json({ error: "Missing fields" });
      return;
    }

    await prisma.$transaction(async (tx) => {
      const trip = await tx.trip.create({
        data: {
          title,
          description,
          imageUrl: imageUrl || null,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          userId: user.id,
        },
      });

      if (contributors) {
        const emails = (contributors as string)
          .split(",")
          .map((email: string) => email.trim())
          .filter((email: string) => email.endsWith("@gmail.com"));

        for (const email of emails) {
          const contributorUser = await tx.user.findUnique({
            where: { email },
          });
          if (contributorUser) {
            await tx.contributorsToTrip.create({
              data: { tripId: trip.id, userId: contributorUser.id },
            });
          }
        }
      }
    });

    res.status(201).json({ success: true });
  } catch (error) {
    console.error("Error creating trip:", error);
    res.status(500).json({ error: "Internal Error" });
  }
});

// PUT /api/trips/:tripId - Edit a trip
router.put("/:tripId", requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as AuthUser;
    const tripId = req.params.tripId as string;
    const { title, description, imageUrl, startDate, endDate, contributors } =
      req.body;

    if (!title || !description || !startDate || !endDate) {
      res.status(400).json({ error: "Missing fields" });
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.trip.update({
        where: { id: tripId },
        data: {
          title,
          description,
          imageUrl: imageUrl || null,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          userId: user.id,
        },
      });

      if (contributors) {
        const emails = (contributors as string)
          .split(",")
          .map((email: string) => email.trim())
          .filter((email: string) => email.endsWith("@gmail.com"));

        for (const email of emails) {
          const contributorUser = await tx.user.findUnique({
            where: { email },
          });
          if (contributorUser) {
            const existing = await tx.contributorsToTrip.findFirst({
              where: { userId: contributorUser.id, tripId: tripId },
            });
            if (!existing) {
              await tx.contributorsToTrip.create({
                data: { tripId: tripId, userId: contributorUser.id },
              });
            }
          }
        }
      }
    });

    res.json({ success: true });
  } catch (error) {
    console.error("Error editing trip:", error);
    res.status(500).json({ error: "Internal Error" });
  }
});

// DELETE /api/trips/:tripId - Delete a trip
router.delete("/:tripId", requireAuth, async (req: Request, res: Response) => {
  try {
    const tripId = req.params.tripId as string;

    await prisma.trip.delete({ where: { id: tripId } });

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting trip:", error);
    res.status(500).json({ error: "Internal Error" });
  }
});

export default router;
