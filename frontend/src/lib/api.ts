const API_BASE = import.meta.env.VITE_API_URL || "";

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }

  return res.json();
}

// ---- Auth ----
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
}

export async function getSession(): Promise<{ user: SessionUser | null }> {
  return request("/api/auth/session");
}

export async function logout(): Promise<void> {
  await request("/api/auth/logout", { method: "POST" });
}

export function getGoogleLoginUrl(): string {
  return `${API_BASE}/api/auth/google`;
}

// ---- Trips ----
export interface Trip {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  startDate: string;
  endDate: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  locationTitle: string;
  lat: number;
  lng: number;
  tripId: string;
  icon: string;
  arrivalTime: string;
  createdAt: string;
}

export interface Contributor {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
}

export interface TripWithDetails extends Trip {
  locations: Location[];
  contributors: Contributor[];
}

export async function getTrips(): Promise<{
  trips: Trip[];
  sharedTrips: Trip[];
}> {
  return request("/api/trips");
}

export async function getTrip(tripId: string): Promise<TripWithDetails> {
  return request(`/api/trips/${tripId}`);
}

export async function createTrip(data: {
  title: string;
  description: string;
  imageUrl?: string;
  startDate: string;
  endDate: string;
  contributors?: string;
}): Promise<{ success: boolean }> {
  return request("/api/trips", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function editTrip(
  tripId: string,
  data: {
    title: string;
    description: string;
    imageUrl?: string;
    startDate: string;
    endDate: string;
    contributors?: string;
  }
): Promise<{ success: boolean }> {
  return request(`/api/trips/${tripId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteTrip(
  tripId: string
): Promise<{ success: boolean }> {
  return request(`/api/trips/${tripId}`, { method: "DELETE" });
}

// ---- Locations ----
export async function addLocation(data: {
  address: string;
  icon: string;
  arrivalTime: string;
  tripId: string;
}): Promise<Location> {
  return request("/api/locations", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function editLocation(
  locationId: string,
  data: { address: string; icon: string; arrivalTime: string }
): Promise<Location> {
  return request(`/api/locations/${locationId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteLocation(
  locationId: string
): Promise<{ success: boolean }> {
  return request(`/api/locations/${locationId}`, { method: "DELETE" });
}

// ---- Globe ----
export interface TransformedLocation {
  lat: number;
  lng: number;
  name: string;
  country: string;
}

export async function getGlobeLocations(): Promise<TransformedLocation[]> {
  return request("/api/globe");
}
