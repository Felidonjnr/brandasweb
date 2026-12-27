export interface EnquiryDetails {
  name: string;
  business: string;
  email: string;
  phone: string;
  service: string;
  timeline: string;
  brief: string;
}
export function formatEnquiryMessage(details: EnquiryDetails): string {
  return [
    "Hello BrandAs Media, I'd like to discuss a project.",
    "",
    "Name: " + details.name.trim(),
    "Business / organisation: " + (details.business.trim() || "Not provided"),
    "Email: " + details.email.trim(),
    "WhatsApp number: " + (details.phone.trim() || "Not provided"),
    "Service: " + details.service.trim(),
    "Preferred timeline: " + (details.timeline.trim() || "Open to discussion"),
    "",
    "Project details:",
    details.brief.trim()
  ].join("\n");
}
export function buildWhatsAppEnquiryUrl(details: EnquiryDetails): string {
  return "https://wa.me/2348024646351?text=" + encodeURIComponent(formatEnquiryMessage(details));
}
