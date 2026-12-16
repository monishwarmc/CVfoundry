"use client";
import { useState, useEffect, useRef } from "react";
const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "";
export default function Ad({ slot }: { slot?: string }) {
  const [allowed, set] = useState(false),
    loaded = useRef(false);
  useEffect(() => {
    if (
      process.env.NEXT_PUBLIC_ADS_ENABLED !== "true" ||
      !/^ca-pub-\d{16}$/.test(client) ||
      !/^\d+$/.test(slot || "")
    )
      return;
    const consent = () => set(true);
    const revoke = () => {
      (window as any).cvcraftAdsAllowed = false;
      window.location.reload();
    };
    window.addEventListener("cvcraft:ads-revoked", revoke);
    const loader = process.env.NEXT_PUBLIC_CONSENT_SCRIPT_URL;
    if (
      loader &&
      /^https:\/\//.test(loader) &&
      !document.getElementById("cv-consent")
    ) {
      const script = document.createElement("script");
      script.id = "cv-consent";
      script.src = loader;
      script.async = true;
      document.head.appendChild(script);
    }
    window.addEventListener("cvcraft:ads-granted", consent);
    if ((window as any).cvcraftAdsAllowed === true) set(true);
    return () => {
      window.removeEventListener("cvcraft:ads-granted", consent);
      window.removeEventListener("cvcraft:ads-revoked", revoke);
    };
  }, [slot]);
  useEffect(() => {
    if (!allowed || loaded.current) return;
    loaded.current = true;
    if (!document.getElementById("adlib")) {
      const s = document.createElement("script");
      s.id = "adlib";
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src =
        "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
        client;
      document.head.appendChild(s);
    }
    const w = window as any;
    (w.adsbygoogle = w.adsbygoogle || []).push({});
  }, [allowed]);
  return allowed ? (
    <aside style={{ margin: "50px 0", textAlign: "center" }}>
      <small>Advertisement</small>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  ) : null;
}
