import assert from "node:assert/strict";
import test from "node:test";
import { buildWhatsAppEnquiryUrl, formatEnquiryMessage, type EnquiryDetails } from "../src/lib/enquiry";

const sample: EnquiryDetails = {
  name: "Ada Example", business: "Example Works", email: "ada@example.com",
  phone: "+234 800 000 0000", service: "Websites & Digital Experiences",
  timeline: "Within 2–4 weeks",
  brief: "We need a responsive website that explains our services and helps visitors contact us."
};
test("formats enquiry with the supplied details", () => {
  const message = formatEnquiryMessage(sample);
  assert.match(message, /Ada Example/);
  assert.match(message, /Example Works/);
  assert.match(message, /ada@example.com/);
  assert.match(message, /Websites & Digital Experiences/);
  assert.match(message, /responsive website/);
});
test("uses clear fallbacks for optional fields", () => {
  const message = formatEnquiryMessage({ ...sample, business: "", phone: "", timeline: "" });
  assert.match(message, /Business \/ organisation: Not provided/);
  assert.match(message, /WhatsApp number: Not provided/);
  assert.match(message, /Preferred timeline: Open to discussion/);
});
test("builds a WhatsApp URL with encoded enquiry details", () => {
  const url = new URL(buildWhatsAppEnquiryUrl(sample));
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, "/2348024646351");
  assert.match(url.searchParams.get("text") || "", /Ada Example/);
});
