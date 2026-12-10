import Script from "next/script";

/**
 * Google Analytics 4. Renders nothing when NEXT_PUBLIC_GA_ID is not set, so
 * local development and preview builds never send data to the property.
 * IP anonymisation is on by default for EEA/UK traffic in GA4; we keep the
 * flag explicit for older accounts.
 */
export function GoogleAnalytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  if (!id) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
