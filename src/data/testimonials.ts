export interface ClientTestimonial {
  quote: string;
  clientName: string;
  roleOrOrganisation: string;
  project: string;
  approvedForPublication: boolean;
}

// Add only client-approved wording and identities; unapproved drafts never render.
export const CLIENT_TESTIMONIALS: readonly ClientTestimonial[] = [];
