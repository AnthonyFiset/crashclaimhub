import React from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#ffffff", // White to match our design
}

export const metadata = {
  title: "Crash Claim Hub - Find Your Car Accident Attorney",
  description: "Connect with qualified attorneys after your car accident. Free consultation for injury claims. We help you find the right legal representation.",
  keywords: "car accident attorney, personal injury lawyer, auto accident claim, legal help",
  openGraph: {
    title: "Crash Claim Hub - Find Your Car Accident Attorney",
    description: "Connect with qualified attorneys after your car accident. Free consultation for injury claims.",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Crash Claim Hub",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "msapplication-navbutton-color": "#ffffff",
    "msapplication-TileColor": "#ffffff",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white min-h-screen`}>
        {/* TrustedForm script to capture certificate URL */}
        <Script
          id="trustedform-script"
          src="https://api.trustedform.com/trustedform.js?provide_referrer=true&field=xxTrustedFormCertUrl"
          strategy="afterInteractive"
        />
        {/* Bridge hidden input value (created by TrustedForm) to window.TrustedFormCertUrl */}
        <Script id="trustedform-bridge" strategy="afterInteractive">
          {`
            (function bridgeTrustedForm(){
              function updateFromHidden(){
                try {
                  var el = document.querySelector('input[name="xxTrustedFormCertUrl"]') || document.getElementById('xxTrustedFormCertUrl');
                  if (el && el.value) {
                    window.TrustedFormCertUrl = el.value;
                  }
                } catch(e) {}
              }
              updateFromHidden();
              document.addEventListener('input', updateFromHidden, true);
              document.addEventListener('change', updateFromHidden, true);
              setInterval(updateFromHidden, 2000);
            })();
          `}
        </Script>
        {/* Persist the first landing URL for the session */}
        <Script id="landing-url-capture" strategy="afterInteractive">
          {`
            (function captureLandingUrl(){
              try {
                var KEY = 'landing_page_url';
                if (typeof sessionStorage !== 'undefined') {
                  var existing = sessionStorage.getItem(KEY);
                  if (!existing && typeof window !== 'undefined' && window.location && window.location.href) {
                    sessionStorage.setItem(KEY, window.location.href);
                  }
                }
              } catch(e) {}
            })();
          `}
        </Script>
        {/* Capture visitor IP address (IPv4/IPv6) and store in session */}
        <Script id="ip-capture" strategy="afterInteractive">
          {`
            (function captureIp(){
              var KEY = 'visitor_ip';
              function saveIp(ip){
                try {
                  if (ip && typeof sessionStorage !== 'undefined') {
                    sessionStorage.setItem(KEY, ip);
                  }
                } catch(e) {}
              }
              try {
                if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(KEY)) return;
                // Try ipify (IPv4), then ipify (IPv6)
                fetch('https://api.ipify.org?format=json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){ if(j&&j.ip) saveIp(j.ip)}).catch(function(){});
                fetch('https://api64.ipify.org?format=json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){ if(j&&j.ip) saveIp(j.ip)}).catch(function(){});
              } catch(e) {}
            })();
          `}
        </Script>
        {/* Rights & Claims uniclick (generates click id) */}
        <Script
          id="rtk-uniclick"
          src="https://rtk.trk.rightsandclaims.com/uniclick.js?attribution=lastpaid&cookiedomain=&cookieduration=90&defaultcampaignid=&regviewonce=false"
          strategy="afterInteractive"
        />
        {/* Capture utm_source and clickid (from cookie or URL) into session */}
        <Script id="utm-click-capture" strategy="afterInteractive">
          {`
            (function captureAttribution(){
              try {
                var qs = new URLSearchParams(window.location.search || '');
                var utm = qs.get('utm_source');
                if (utm && typeof sessionStorage !== 'undefined') {
                  sessionStorage.setItem('utm_source', utm);
                }
              } catch(e) {}
              function getRtkCookie(){
                try {
                  var m = document.cookie.match(/(?:^|; )rtkclickid-store=([^;]*)/);
                  return m ? decodeURIComponent(m[1]) : '';
                } catch(e){ return ''; }
              }
              try {
                var cid = getRtkCookie() || (new URLSearchParams(window.location.search||'')).get('clickid') || (new URLSearchParams(window.location.search||'')).get('rtkclickid') || '';
                if (cid && typeof sessionStorage !== 'undefined') {
                  sessionStorage.setItem('clickid', cid);
                }
              } catch(e) {}
            })();
          `}
        </Script>
        {/* Buyer capture (DG overrides for supplier/key; campaign remains same) */}
        <Script id="buyer-capture" strategy="afterInteractive">
          {`
            (function (){
              try {
                var buyer = (new URLSearchParams(window.location.search||'').get('buyer')||'').toLowerCase();
                if (!buyer) {
                  var seg = (window.location.pathname||'/').split('/').filter(Boolean)[0]||'';
                  var lowerSeg = seg.toLowerCase();
                  if (/-dg$/.test(lowerSeg) || lowerSeg === 'dg') {
                    buyer = 'dg';
                  } else {
                    buyer = lowerSeg;
                  }
                }
                if (buyer === 'dg' && typeof sessionStorage !== 'undefined') {
                  sessionStorage.setItem('buyer_id', 'dg');
                  sessionStorage.setItem('lead_endpoint', 'https://api.leadprosper.io/direct_post');
                  sessionStorage.setItem('lp_campaign_id', '31286');
                  sessionStorage.setItem('lp_supplier_id', '97921');
                  sessionStorage.setItem('lp_key', 'z6ngtnx7oilvpx');
                }
              } catch(e) {}
            })();
          `}
        </Script>
        {/* Ensure TrustedForm hidden input exists for script to populate */}
        <input type="hidden" id="xxTrustedFormCertUrl" name="xxTrustedFormCertUrl" />
        {children}
      </body>
    </html>
  );
}