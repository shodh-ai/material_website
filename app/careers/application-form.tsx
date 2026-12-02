"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { careerRoles, PROOF_WORD_LIMIT } from "../../lib/careers-application";
import { countWords, validateCareerApplication } from "../../lib/careers-validation";

type Props = { selectedRole: string; onRoleChange: (role: string) => void };

export default function ApplicationForm({ selectedRole, onRoleChange }: Props) {
  const [agency, setAgency] = useState("");
  const [bsDetector, setBsDetector] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState("");
  const agencyWords = countWords(agency);
  const detectorWords = countWords(bsDetector);
  const overLimit = agencyWords > PROOF_WORD_LIMIT || detectorWords > PROOF_WORD_LIMIT;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    const result = validateCareerApplication(payload);
    if (!result.ok) {
      setError(result.error);
      (form.elements.namedItem(result.field) as HTMLElement | null)?.focus();
      return;
    }
    setStatus("submitting");
    setError("");
    try {
      const response = await fetch("/api/careers", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.error || "We couldn’t save your application. Please try again.");
        setStatus("idle");
        if (data.field) (form.elements.namedItem(data.field) as HTMLElement | null)?.focus();
        return;
      }
      setStatus("success");
    } catch {
      setError("We couldn’t reach the application service. Your answers are still here; please try again.");
      setStatus("idle");
    }
  }

  return (
    <section id="apply" className="careers-application" aria-labelledby="application-title">
      <div className="careers-section-heading">
        <div><p className="careers-eyebrow">SHOW YOUR WORK</p><h2 id="application-title">APPLY TO SHODH AI</h2></div>
      </div>
      <p className="careers-application-intro">Share one example of your work and answer two short questions. Our team reviews each submission to understand what you built, how you worked, and how you checked the result.</p>
      {status === "success" ? (
        <div className="careers-application-success" role="status" tabIndex={-1}>
          <Check size={28} aria-hidden="true" /><h3>Application received.</h3>
          <p>We’ve received your project link and answers. If we’d like to move forward, we’ll contact you by email.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="careers-application-form" aria-labelledby="application-title" aria-busy={status === "submitting"}>
          <fieldset className="careers-contact-fields" disabled={status === "submitting"}>
            <legend>Contact &amp; role</legend>
            <div className="careers-contact-grid">
              <label htmlFor="applicant-name">Name <span aria-hidden="true">*</span><input id="applicant-name" name="name" autoComplete="name" maxLength={120} required /></label>
              <label htmlFor="applicant-email">Email <span aria-hidden="true">*</span><input id="applicant-email" name="email" type="email" autoComplete="email" maxLength={254} required /></label>
              <label className="careers-role-select" htmlFor="application-role">What are you applying for? <span aria-hidden="true">*</span>
                <select id="application-role" name="role" value={selectedRole} onChange={(event) => onRoleChange(event.target.value)} required>
                  <option value="" disabled>Select an option</option>
                  {careerRoles.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                </select>
              </label>
            </div>
          </fieldset>
          <fieldset className="careers-proof-field" data-proof-field="artifact" disabled={status === "submitting"}>
            <legend>01 — A project you’re proud of</legend>
            <p id="artifact-help">Link to one public example of your work, such as a repository, research paper, benchmark, product, or technical write-up.</p>
            <label htmlFor="artifact-url">Project link <span aria-hidden="true">*</span></label>
            <input id="artifact-url" name="artifactUrl" type="url" placeholder="https://github.com/you/your-project" autoComplete="url" maxLength={2000} aria-describedby="artifact-help" required />
          </fieldset>
          <fieldset className="careers-proof-field" data-proof-field="agency" disabled={status === "submitting"}>
            <legend>02 — Taking initiative</legend>
            <label htmlFor="agency">Tell us about a hard problem you took the initiative to solve. What did you do, and what was the result? <span aria-hidden="true">*</span></label>
            <textarea id="agency" name="agency" rows={5} maxLength={4000} value={agency} onChange={(event) => setAgency(event.target.value)} aria-describedby="agency-count" aria-invalid={agencyWords > PROOF_WORD_LIMIT} required />
            <p id="agency-count" className={`careers-word-count ${agencyWords > PROOF_WORD_LIMIT ? "is-over-limit" : ""}`}>{agencyWords} / {PROOF_WORD_LIMIT} words</p>
          </fieldset>
          <fieldset className="careers-proof-field" data-proof-field="bs-detector" disabled={status === "submitting"}>
            <legend>03 — Catching a silent failure</legend>
            <label htmlFor="bs-detector">Tell us about a time a model, solver, or test appeared to work but produced a misleading result. How did you verify the problem? <span aria-hidden="true">*</span></label>
            <textarea id="bs-detector" name="bsDetector" rows={5} maxLength={4000} value={bsDetector} onChange={(event) => setBsDetector(event.target.value)} aria-describedby="detector-count" aria-invalid={detectorWords > PROOF_WORD_LIMIT} required />
            <p id="detector-count" className={`careers-word-count ${detectorWords > PROOF_WORD_LIMIT ? "is-over-limit" : ""}`}>{detectorWords} / {PROOF_WORD_LIMIT} words</p>
          </fieldset>
          <div className="careers-honeypot" aria-hidden="true"><label>Leave this blank<input name="website" autoComplete="off" tabIndex={-1} /></label></div>
          {error && <p className="careers-form-error" role="alert">{error}</p>}
          <p className="careers-application-note">We’ll use your contact details, project link, and answers to review your application and follow up.</p>
          <button className="careers-primary-button" type="submit" disabled={status === "submitting" || overLimit}>
            {status === "submitting" ? "SAVING APPLICATION…" : "SUBMIT APPLICATION"}<ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
      )}
    </section>
  );
}
