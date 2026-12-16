// Content queries shared by pages. Keeping them here means pages don't repeat filtering/sorting rules.
import { getCollection, type CollectionEntry } from "astro:content";

/** Published trips, newest first. Drafts are visible in `npm run dev` only. */
export async function getTrips(): Promise<CollectionEntry<"trips">[]> {
  const trips = await getCollection("trips", ({ data }) => import.meta.env.DEV || !data.draft);
  return trips.sort((a, b) => b.data.startDate.getTime() - a.data.startDate.getTime());
}

/** Itinerary entries of one trip, in date order. The trip is the first folder of the entry id. */
export async function getItinerary(tripId: string): Promise<CollectionEntry<"itinerary">[]> {
  const entries = await getCollection("itinerary", ({ id }) => id.split("/")[0] === tripId);
  return entries.sort((a, b) => a.data.startDate.getTime() - b.data.startDate.getTime());
}
