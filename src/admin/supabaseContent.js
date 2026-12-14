import {
  cmsBackendPublicRequest,
  cmsBackendRequest,
  hasCmsBackendSession,
  isCmsBackendConfigured,
} from "./cmsBackend";

export async function fetchSiteContentFromSupabase() {
  if (!isCmsBackendConfigured) return null;

  return cmsBackendPublicRequest("/api/public/site-content", {
    label: "Fetch site content",
  });
}

export async function saveSiteContentToSupabase(overrides, expectedUpdatedAt) {
  if (isCmsBackendConfigured && hasCmsBackendSession()) {
    return cmsBackendRequest("/api/site-content", {
      method: "PUT",
      body: JSON.stringify({ overrides, expectedUpdatedAt }),
      label: "Save site content",
    });
  }

  throw new Error("CRM backend session is missing");
}

export async function patchSiteContentInSupabase(patch, expectedUpdatedAt) {
  if (isCmsBackendConfigured && hasCmsBackendSession()) {
    return cmsBackendRequest("/api/site-content", {
      method: "PATCH",
      body: JSON.stringify({ overrides: patch, expectedUpdatedAt }),
      label: "Patch site content",
    });
  }

  throw new Error("CRM backend session is missing");
}

export async function clearSiteContentInSupabase(expectedUpdatedAt) {
  if (isCmsBackendConfigured && hasCmsBackendSession()) {
    return cmsBackendRequest("/api/site-content/reset", {
      method: "DELETE",
      body: JSON.stringify({ expectedUpdatedAt }),
      idempotent: true,
      label: "Clear site content",
    });
  }

  throw new Error("CRM backend session is missing");
}
