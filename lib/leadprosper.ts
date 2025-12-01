export type BasicLeadFormInput = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  state?: string;
  zip?: string;
  accidentDate?: string;
  injurySeverity?: string; // e.g. 'none' | 'minor' | 'severe' or capitalized variants
  atFault?: string; // e.g. 'yes' | 'no' | 'partial' or 'Yes'/'No'
  haveAttorney?: string; // e.g. 'yes' | 'no' or 'Yes'/'No'
  description?: string;
};

export type LeadProsperExtraContext = {
  landingPageUrl?: string;
  userAgent?: string;
  trustedFormCertUrl?: string;
  jornayaLeadId?: string;
  tcpaText?: string;
  subId1?: string;
  subId2?: string;
  lpAction?: string; // e.g. 'test' when needed
  ipAddress?: string;
  utmSource?: string;
  clickId?: string;
};

export type LeadProsperResponse = {
  id?: string;
  lead_id?: string;
  status?: 'ACCEPTED' | 'DUPLICATED' | 'ERROR';
  code?: number;
  message?: string;
};

const LP_ENDPOINT = 'https://api.leadprosper.io/direct_post';
const LP_CAMPAIGN_ID = '31286';
const LP_SUPPLIER_ID = '97391';
const LP_KEY = 'pz2vamzj3h722o';

function isPrivateOrLocalHost(hostname: string): boolean {
  if (!hostname) return true;
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '127.0.0.1') return true;
  // Private ranges: 10.0.0.0/8, 172.16.0.0/12 (172.16-31), 192.168.0.0/16
  if (/^10\./.test(lower)) return true;
  if (/^192\.168\./.test(lower)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(lower)) return true;
  return false;
}

function isValidLandingUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    if (isPrivateOrLocalHost(u.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

function getEnvPublicUrl(): string | undefined {
  // Next.js exposes NEXT_PUBLIC_* to the client bundle
  const url = typeof process !== 'undefined' ? (process.env as any)?.NEXT_PUBLIC_PUBLIC_URL : undefined;
  return typeof url === 'string' ? url : undefined;
}

function sanitizeLandingUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let s = String(raw).trim();
  if (!s) return undefined;
  // Add protocol if missing
  if (!/^https?:\/\//i.test(s)) {
    if (s.startsWith('//')) {
      s = `https:${s}`;
    } else {
      s = `https://${s}`;
    }
  }
  try {
    const u = new URL(s);
    // Enforce public hostname (no IPs/private ranges). Allow http or https with standard ports.
    const isIpV4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname);
    const isIpV6 = /^\[.*\]$/.test(u.hostname) || /:/.test(u.hostname);
    const hasDotTld = u.hostname.includes('.');
    if (isPrivateOrLocalHost(u.hostname)) return undefined;
    if (isIpV4 || isIpV6) return undefined;
    if (!hasDotTld) return undefined;
    if (u.protocol === 'http:') {
      if (u.port && u.port !== '80') return undefined;
    } else if (u.protocol === 'https:') {
      if (u.port && u.port !== '443') return undefined;
    } else {
      return undefined;
    }
    // Normalize to full URL without query/hash (strip parameters)
    const normalized = `${u.protocol}//${u.hostname}${u.pathname}`;
    return normalized;
  } catch {
    return undefined;
  }
}

function normalizeYesNo(value: string | undefined): 'Yes' | 'No' | '' {
  if (!value) return '';
  const v = value.toString().trim().toLowerCase();
  if (v === 'yes' || v === 'y' || v === 'true') return 'Yes';
  if (v === 'no' || v === 'n' || v === 'false') return 'No';
  return '';
}

function normalizePhoneTo10Digits(phone: string | undefined): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  // LeadProsper expects 10 digits; if more (e.g., with country code), use last 10
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

function mapPhysicalInjury(injurySeverity: string | undefined): 'Yes' | 'No' | '' {
  if (!injurySeverity) return '';
  const v = injurySeverity.trim().toLowerCase();
  if (v === 'none') return 'No';
  if (v === 'minor' || v === 'severe') return 'Yes';
  return '';
}

function mapAtFault(atFault: string | undefined): 'Yes' | 'No' | '' {
  if (!atFault) return '';
  const v = atFault.trim().toLowerCase();
  if (v === 'yes') return 'Yes';
  if (v === 'no' || v === 'partial') return 'No';
  return '';
}

export function buildLeadProsperPayload(
  form: BasicLeadFormInput,
  extra: LeadProsperExtraContext = {}
) {
  const payload: Record<string, unknown> = {
    lp_campaign_id: LP_CAMPAIGN_ID,
    lp_supplier_id: LP_SUPPLIER_ID,
    lp_key: LP_KEY,
    lp_action: extra.lpAction ?? '',
    lp_subid1: extra.subId1 ?? '',
    lp_subid2: extra.subId2 ?? '',
    first_name: form.firstName ?? '',
    last_name: form.lastName ?? '',
    email: form.email ?? '',
    phone: normalizePhoneTo10Digits(form.phone),
    date_of_birth: '',
    gender: '',
    address: '',
    city: '',
    state: (form.state || '').toUpperCase(),
    zip_code: form.zip ?? '',
    ip_address: extra.ipAddress ?? '',
    user_agent: extra.userAgent ?? '',
    jornaya_leadid: extra.jornayaLeadId ?? '',
    trustedform_cert_url: extra.trustedFormCertUrl ?? '',
    tcpa_text: extra.tcpaText ?? '',
    have_attorney: normalizeYesNo(form.haveAttorney),
    comments: form.description ?? '',
    incident_date: form.accidentDate ?? '',
    incident_timeframe: '',
    at_fault: mapAtFault(form.atFault),
    doctor_treatment: '',
    physical_injury: mapPhysicalInjury(form.injurySeverity),
    police_report_filled: ''
  };

  // Only include optional attribution fields if present (avoid sending empty strings)
  if (extra.utmSource) {
    payload.utm_source = extra.utmSource;
  }
  if (extra.clickId) {
    payload.clickid = extra.clickId;
  }

  // Build a clean landing_page_url from session-captured or env fallback
  const fromExtra = sanitizeLandingUrl(extra.landingPageUrl);
  const fromEnv = sanitizeLandingUrl(getEnvPublicUrl());
  const landing = fromExtra ?? fromEnv;
  if (landing) {
    payload.landing_page_url = landing;
  }

  return payload;
}

export async function submitLeadToLeadProsper(
  form: BasicLeadFormInput,
  extra: LeadProsperExtraContext = {}
): Promise<LeadProsperResponse> {
  // Robust attribution fallback (read directly at submit time if not provided)
  // Last-resort: short wait for TrustedForm if empty, to handle race conditions
  async function waitForTrustedForm(timeoutMs = 2000): Promise<string> {
    const tryRead = () => {
      try {
        const w: any = typeof window !== 'undefined' ? (window as any) : undefined;
        const winVal = w?.TrustedFormCertUrl || '';
        let fromInput = '';
        try {
          const input = document.querySelector('input[name="trustedform_cert_url"]') as HTMLInputElement | null;
          if (input?.value) fromInput = input.value;
        } catch {}
        let fromSession = '';
        try { if (typeof sessionStorage !== 'undefined') { fromSession = sessionStorage.getItem('trustedform_cert_url') || ''; } } catch {}
        return winVal || fromInput || fromSession || '';
      } catch { return ''; }
    }
    const start = Date.now();
    let v = tryRead();
    while (!v && (Date.now() - start) < timeoutMs) {
      await new Promise(r => setTimeout(r, 100));
      v = tryRead();
    }
    return v || '';
  }
  let overrideEndpoint = '';
  let overrideCamp = '';
  let overrideSupp = '';
  let overrideKey = '';
  if (typeof window !== 'undefined') {
    try {
      if (!extra.utmSource) {
        const storedUtm = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('utm_source')) || '';
        const qsUtm = new URLSearchParams(window.location.search || '').get('utm_source') || '';
        extra.utmSource = storedUtm || qsUtm || undefined;
      }
      if (!extra.clickId) {
        const cookie = typeof document !== 'undefined' ? document.cookie : '';
        let cookieClick = '';
        try {
          const match = cookie.match(/(?:^|; )rtkclickid-store=([^;]*)/);
          cookieClick = match ? decodeURIComponent(match[1]) : '';
        } catch {}
        const storedClick = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('clickid')) || '';
        const qs = new URLSearchParams(window.location.search || '');
        const qsClick = qs.get('clickid') || qs.get('rtkclickid') || '';
        extra.clickId = cookieClick || storedClick || qsClick || undefined;
      }
      if (!extra.trustedFormCertUrl) {
        // Fast read; if empty, wait briefly
        try {
          const w: any = window as any;
          const fromWin = w.TrustedFormCertUrl || '';
          let fromInput = '';
          const input = document.querySelector('input[name="trustedform_cert_url"]') as HTMLInputElement | null;
          if (input?.value) fromInput = input.value;
          let fromSession = '';
          try { if (typeof sessionStorage !== 'undefined') { fromSession = sessionStorage.getItem('trustedform_cert_url') || ''; } } catch {}
          extra.trustedFormCertUrl = fromWin || fromInput || fromSession || undefined;
        } catch {}
        if (!extra.trustedFormCertUrl) {
          const waited = await waitForTrustedForm(2000);
          if (waited) extra.trustedFormCertUrl = waited;
        }
      }
      // Buyer overrides (e.g., DG)
      if (typeof sessionStorage !== 'undefined') {
        overrideEndpoint = sessionStorage.getItem('lead_endpoint') || '';
        overrideCamp = sessionStorage.getItem('lp_campaign_id') || '';
        overrideSupp = sessionStorage.getItem('lp_supplier_id') || '';
        overrideKey = sessionStorage.getItem('lp_key') || '';
      }
    } catch {}
  }

  const payload = buildLeadProsperPayload(form, extra);
  // Apply ID overrides if provided
  if (overrideCamp) (payload as any).lp_campaign_id = overrideCamp;
  if (overrideSupp) (payload as any).lp_supplier_id = overrideSupp;
  if (overrideKey) (payload as any).lp_key = overrideKey;

  const endpoint = overrideEndpoint || LP_ENDPOINT;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  // LeadProsper always responds JSON
  const data = (await response.json()) as LeadProsperResponse;
  return data;
}

export function fireRedtrackWebhook(args: {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  zip?: string;
  clickId?: string;
}) {
  try {
    const base = 'https://wzrnt.ttrk.io/postback';
    const params = new URLSearchParams({
      type: 'form_submission',
      first_name: args.firstName || '',
      last_name: args.lastName || '',
      email: args.email || '',
      mobile: args.phone || '',
      zip_code: args.zip || '',
      clickid: args.clickId || ''
    });
    // Fire-and-forget; no-cors to avoid blocking
    fetch(`${base}?${params.toString()}`, { method: 'GET', mode: 'no-cors' }).catch(() => {});
  } catch {
    // swallow
  }
}


