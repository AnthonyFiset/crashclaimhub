# 📄 Crash Claim Hub – Static Site Build & Compliance Guide  
*(Copy this file into `IMPLEMENTATION_NOTES.md` at the root of the repo)*

> **TL;DR**  
> • Next 15 (App Router + TypeScript + Tailwind v4) **exported** as pure static HTML/CSS/JS – deployable on _any_ shared host.  
> • Five pre‑built routes: marketing page, simple form, chatbot page, light wizard, dark wizard.  
> • All forms capture Walker Advertising‑required fields, validate buyer criteria _before_ POST, and send a **ping/post** to the Walker Web Lead API.  
> • TCPA, joint‑advertising, FTC fake‑testimonial, and other compliance copy is included verbatim; place the disclaimer **beside every “Submit” button**.  

---

## 1 Project Purpose
Crash Claim Hub is **not a law firm**; it is a *network* that connects injured motorists to qualified attorneys.  
Primary KPI = qualified MVA injury leads that pass Walker Advertising’s filter.

---

## 2 Static‑Export Configuration

```ts
// next.config.js
const nextConfig = {
  output: 'export',          // ⬅ forces `next export`
  // trailingSlash: true      // enable only if your host needs it
};
export default nextConfig;
npm run build        # compiles & optimises
npx next export      # writes static assets to ./out
# upload ./out/* to /public_html or equivalent on your shared server

## Site Map

| Route         | Purpose                        |
|---------------|--------------------------------|
| `/`           | Main marketing / hero page     |
| `/form`       | Single-page lead form          |
| `/chat`       | Page with embedded 3rd-party chatbot |
| `/wizard`     | Multi-step light wizard        |
| `/wizard-dark`| Multi-step dark wizard         |

> **Note**: All pages export static metadata only, so `next export` bundles them automatically.

 ## Design Tokens

| Token           | Value     | Tailwind Class |
|----------------|-----------|----------------|
| Primary         | `#1D4ED8` | `blue-700`     |
| Accent          | `#60A5FA` | `blue-400`     |
| Text            | `#111827` | `gray-900`     |
| Background Alt  | `#F8FAFC` | `slate-50`     |

- **Font**: Geist Sans / Mono (already included in the starter)
- **Responsive Layout**: All sections use `flex`/`grid` — layouts collapse gracefully for viewports <768px.

## Forms – Shared Field List & Validation

| UI Label             | `name`             | HTML Type | Notes / Walker Field                        |
|----------------------|--------------------|-----------|---------------------------------------------|
| Full Name            | `fullName`         | text      | Firstname + Lastname                        |
| Phone                | `phone`            | tel       | Phone                                       |
| Email                | `email`            | email     | Email                                       |
| Zip Code             | `zip`              | text      | Must be valid CA ZIP for tests              |
| State                | `state`            | select    | Default CA; restrict to 50 states           |
| Accident Date        | `accidentDate`     | date      | Incident_Date – MM/DD/YYYY                  |
| Injured?             | `injurySeverity`   | radio     | (None / Minor / Severe)                     |
| At Fault?            | `atFault`          | radio     | Must equal “No”                             |
| Have Attorney?       | `haveAttorney`     | radio     | Must equal “No”                             |
| Accident Description | `description`      | textarea  | Optional                                    |
| Trusted Form URL*    | `hidden`           | text      | `Trusted_Form_URL`                          |
| TCPA Consent*        | `tcpaconsent`      | checkbox  | Required                                    |

> **Notes:**
> - `Trusted_Form_URL` is injected automatically by the Trusted Form script.
> - `tcpaconsent` corresponds to the checkbox adjacent to the TCPA disclaimer.


## 7. Compliance Blocks

### 7.1 TCPA Disclaimer *(Place directly above the `<button>`)*

> By clicking “Submit”, you expressly consent to receive calls and text messages for marketing purposes from **1800TheLaw2** using automated technology including artificial/pre-recorded voice and AI generative voice. You agree that we may contact you at any time, including before 8 a.m. or after 9 p.m. local time. Consent is not a condition of obtaining services. You agree to the use of electronic signatures, our [Privacy Policy] and [Terms of Use].

**Important:**  
For **Spanish campaigns**, replace “1800TheLaw2” with **“Los Defensores”** — never list both.

---

### 7.2 Joint-Advertising Footer *(Required on every public page)*

> Advertising is paid for by participating attorneys in a joint advertising program, including **Kevin Danesh**, licensed in California only. A complete list of joint advertising attorneys is available at **your‑own‑sponsors‑URL**. **Crash Claim Hub** is not a law firm or attorney‑referral service. This is not legal advice and outcomes vary. No legal services are provided without a signed attorney‑client agreement.

---

### 7.3 FTC Fake-Testimonial Rule (Effective Oct 21, 2024)

🚫 **Prohibited:**
- Displaying **testimonials**, **recovery amounts**, or **guarantee language**.

🛑 **Avoid the following words:**
- “experts”
- “specialists”
- “top”
- “guaranteed”