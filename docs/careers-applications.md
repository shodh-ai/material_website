# Proof-of-work careers applications

The four roles are defined in `lib/careers-application.ts`. The form on `/careers` posts to `/api/careers`. It uses the existing server-only `CAREERS_DATABASE_URL` connection; credentials must stay outside Git.

Applications are saved in the same careers database, in `careers_proof_applications`. The first successful submission creates the table and source/time index if needed. Existing internship and founder-associate records are retained in their original tables.

The hiring team can review these columns in its existing database dashboard:

- `name`, `email`, `role`, `artifact_url`
- `entrepreneurial_agency`, `bs_detector`
- `created_at`

The role identifier maps to one of the four roles in `lib/careers-application.ts`. Review the artifact and responses manually; the website does not score candidates or make hiring decisions. URL validation checks public HTTP(S) URL syntax and rejects local/reserved/example addresses; it does not fetch the URL or verify authorship.

The form requires three proof fields: an artifact URL, entrepreneurial agency, and catching a silent failure, alongside name, email, and role. Both the browser and server require these fields and enforce 120-word limits on the two written answers. The technical sanity check has been removed for all four roles. Resume uploads are not requested.

Historical challenge answers remain in `micro_gate`, `micro_gate_version`, and `micro_gate_response` for older submissions. New submissions use `not_required`, `not-required-v1`, and an empty response in those legacy columns so the existing database schema remains compatible. No existing records are updated or deleted.

The API records a salted hash of the request source for rate limiting, plus the user agent. Five submissions per source per 15 minutes are allowed, with serialization for concurrent requests. Honeypot submissions are discarded. Success is returned only after persistence, except for the bot honeypot response. Save failures leave the applicant's answers on the page for retry.

`GET /api/careers` provides a read-only, uncached availability check. It returns only `acceptingApplications`; it never returns records or credentials.

Run `npm run test:careers` for validation and API tests. Database I/O is mocked so tests do not create candidate records. Run `npm run build` for production compilation and type checks.
