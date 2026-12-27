import assert from "node:assert/strict";
import test from "node:test";
import { getServicePageByPath, normalizeRoutePath, SERVICE_PAGES } from "../src/lib/siteRoutes";

test("normalizes root, trailing slashes and query strings", () => {
  assert.equal(normalizeRoutePath("/"), "/");
  assert.equal(normalizeRoutePath("/contact/"), "/contact");
  assert.equal(normalizeRoutePath("/services/websites/?source=homepage"), "/services/websites");
});
test("all service pages have unique paths and slugs", () => {
  const paths = SERVICE_PAGES.map((item) => item.path);
  const slugs = SERVICE_PAGES.map((item) => item.slug);
  assert.equal(new Set(paths).size, SERVICE_PAGES.length);
  assert.equal(new Set(slugs).size, SERVICE_PAGES.length);
  assert.equal(SERVICE_PAGES.length, 4);
});
test("service paths resolve with or without trailing slashes", () => {
  for (const service of SERVICE_PAGES) {
    assert.equal(getServicePageByPath(service.path)?.slug, service.slug);
    assert.equal(getServicePageByPath(service.path + "/")?.slug, service.slug);
  }
});
test("unknown paths do not resolve to a service page", () => {
  assert.equal(getServicePageByPath("/services/unknown"), undefined);
});
