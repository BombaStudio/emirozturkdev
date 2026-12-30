import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export const PROJECT_CATEGORIES = [
  'Web & Full-Stack',
  'Oyun & Motor',
  'Mobil & AI',
  'Web3 & Blockchain',
  'Game Jam & Hackathon',
] as const

export default defineContentConfig({
  collections: {
    profile: defineCollection({
      type: 'data',
      source: 'profile.yml',
      schema: z.object({
        name: z.string(),
        title: z.string(),
        location: z.string(),
        graduationStatus: z.string(),
        email: z.string().email(),
        heroLead: z.string(),
        aboutParagraphs: z.array(z.string()),
        techGroups: z.array(
          z.object({
            name: z.string(),
            description: z.string().optional(),
            items: z.array(z.string()),
          }),
        ),
        socialLinks: z.array(
          z.object({
            label: z.string(),
            handle: z.string(),
            url: z.string().url(),
            group: z.enum(['kod', 'akademik', 'oyun', 'sosyal']).default('sosyal'),
            note: z.string().optional(),
          }),
        ),
      }),
    }),

    experience: defineCollection({
      type: 'data',
      source: 'experience/*.yml',
      schema: z.object({
        company: z.string(),
        role: z.string(),
        employmentType: z.string(),
        workModel: z.string().optional(),
        location: z.string(),
        startDate: z.string(),
        endDate: z.string(),
        current: z.boolean().default(false),
        order: z.number().int(),
        summary: z.string(),
        highlights: z.array(z.string()),
        technologies: z.array(z.string()),
      }),
    }),

    academic: defineCollection({
      type: 'page',
      source: 'academic/*.md',
      schema: z.object({
        title: z.string(),
        journal: z.string(),
        citation: z.string(),
        publishedDate: z.string(),
        receivedDate: z.string().optional(),
        acceptedDate: z.string().optional(),
        accessLabel: z.string().optional(),
        doi: z.string(),
        doiUrl: z.string().url(),
        mdpiUrl: z.string().url(),
        researchGateUrl: z.string().url(),
        authors: z.array(
          z.object({
            name: z.string(),
            role: z.string(),
            affiliation: z.string(),
            isPrimary: z.boolean().default(false),
          }),
        ),
        methodTags: z.array(z.string()),
        methodSummary: z.string(),
        findingsSummary: z.string(),
        keyFindings: z.array(z.string()),
      }),
    }),

    education: defineCollection({
      type: 'data',
      source: 'education/*.yml',
      schema: z.object({
        institution: z.string(),
        faculty: z.string(),
        degree: z.string(),
        period: z.string(),
        location: z.string(),
        status: z.string(),
        order: z.number().int().default(1),
        description: z.string(),
        focusAreas: z.array(z.string()),
      }),
    }),

    certificates: defineCollection({
      type: 'data',
      source: 'certificates/*.yml',
      schema: z.object({
        title: z.string(),
        issuer: z.string(),
        date: z.string(),
        kind: z.enum(['Sertifika', 'Ödül', 'Kamp']),
        order: z.number().int().default(0),
        verificationUrl: z.string().url().optional(),
        description: z.string(),
      }),
    }),

    projects: defineCollection({
      type: 'page',
      source: 'projects/*.md',
      schema: z.object({
        title: z.string(),
        subtitle: z.string(),
        date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
        year: z.number().int(),
        categories: z.array(z.enum(PROJECT_CATEGORIES)).min(1),
        featured: z.boolean().default(false),
        status: z.string().optional(),
        techStack: z.array(z.string()),
        coverImage: z.string().optional(),
        monogram: z.string().max(3).optional(),
        links: z
          .object({
            live: z.string().url().optional(),
            github: z.string().url().optional(),
            store: z.string().url().optional(),
            jam: z.string().url().optional(),
            other: z.string().url().optional(),
          })
          .optional(),
        summary: z.string(),
      }),
    }),
  },
})
