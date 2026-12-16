// Content model: the schema for every content type. `astro check` / `astro build` validate each file
// against these, so a typo in frontmatter (bad date, unknown place id, missing image) fails the build.
import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const latLng = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });

// A reusable place (city, park, landmark). Trips and hikes point to it by id (its file name),
// so the same place can appear on several trips and on aggregated maps.
const places = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/places" }),
  schema: z.object({
    name: z.string(), // Hebrew display name
    nameEn: z.string(), // English name: for search, maps and future AI matching
    type: z.enum(["city", "town", "national-park", "park", "landmark", "beach"]),
    region: z.string().length(2), // US state / region code, e.g. "CA"
    country: z.string().length(2).default("US"),
    coords: latLng,
  }),
});

// A hike. Filled in later (AllTrails links pending); defined now so itinerary entries can reference hikes.
const hikes = defineCollection({
  loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/hikes" }),
  schema: z.object({
    name: z.string(),
    nameEn: z.string(),
    place: reference("places"),
    alltrailsUrl: z.url().optional(),
    distanceKm: z.number().positive(),
    elevationGainM: z.number().nonnegative(),
    difficulty: z.enum(["easy", "moderate", "hard"]),
    kidFriendly: z.boolean(),
    strollerFriendly: z.boolean().optional(),
  }),
});

// One trip: src/content/trips/<slug>/index.mdx. The folder name is the trip id and URL slug.
const trips = defineCollection({
  loader: glob({
    pattern: "*/index.mdx",
    base: "./src/content/trips",
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        summary: z.string().max(300), // used for cards, <meta description>, and later the RAG index
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
        countries: z.array(z.string().length(2)).min(1),
        regions: z.array(z.string()).default([]),
        transport: z.enum(["rv", "car", "public", "mixed"]),
        // Kids' ages *at the time of the trip*, in months: numeric so we can filter later
        // ("trips with a baby under 1"). Displayed as months/years by src/lib/format.ts.
        kidsAgesMonths: z.array(z.number().int().nonnegative()).default([]),
        cover: image(),
        coverAlt: z.string(),
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
      })
      // Cross-field rule: zod checks this on every build.
      .refine((t) => t.endDate >= t.startDate, { message: "endDate must not be before startDate" }),
});

// Itinerary entries: src/content/trips/<slug>/itinerary/NN-name.mdx. One entry = one day or one stop
// (date range). The trip is derived from the folder, so it can't be mistyped. Each entry is also a
// natural chunk for future semantic search: one place, one date range, its own text.
const itinerary = defineCollection({
  loader: glob({ pattern: "*/itinerary/*.mdx", base: "./src/content/trips" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        startDate: z.coerce.date(),
        endDate: z.coerce.date().optional(), // omit for a single day
        places: z.array(reference("places")).default([]),
        hikes: z.array(reference("hikes")).default([]),
        photos: z
          .array(
            z.object({ src: image(), alt: z.string().optional(), caption: z.string().optional() }),
          )
          .default([]),
      })
      .refine((d) => !d.endDate || d.endDate >= d.startDate, {
        message: "endDate must not be before startDate",
      }),
});

export const collections = { places, hikes, trips, itinerary };
