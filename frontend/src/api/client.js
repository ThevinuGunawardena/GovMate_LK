const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      detail = err.detail || detail;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  health: () => request("/health"),
  listServices: (q = "", category = "") => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category && category !== "All") params.set("category", category);
    const qs = params.toString();
    return request(`/services${qs ? `?${qs}` : ""}`);
  },
  getService: (serviceId) => request(`/services/${encodeURIComponent(serviceId)}`),
  askAssistant: ({ question, language, service_id = null, document_context = null }) =>
    request("/assistant/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, language, service_id, document_context }),
    }),
  listSampleDocuments: () => request("/documents/samples"),
  analyzeDocument: (file, language) => {
    const form = new FormData();
    form.append("file", file);
    form.append("language", language);
    return request("/documents/analyze", {
      method: "POST",
      body: form,
    });
  },
  analyzeSampleDocument: (sampleId, language) =>
    request(`/documents/analyze-sample/${encodeURIComponent(sampleId)}?language=${language}`, {
      method: "POST",
    }),
  generateChecklist: ({ service_id = null, extracted_requirements = [], applicant_situation = null, language = "en" }) =>
    request("/checklist/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service_id, extracted_requirements, applicant_situation, language }),
    }),
  saveChecklist: ({ service_id, title, checked_item_ids, language }) =>
    request("/checklist/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service_id, title, checked_item_ids, language }),
    }),
};
