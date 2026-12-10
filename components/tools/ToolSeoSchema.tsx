import React from "react";
import { SITE_URL, SITE_NAME, getFeatureOgImageUrl } from "@/lib/seoConfig";

interface ToolFaqItem {
  question: string;
  answer: string;
}

interface ToolSeoSchemaProps {
  name: string;
  description: string;
  path: string;
  faqs?: ToolFaqItem[];
}

export default function ToolSeoSchema({
  name,
  description,
  path,
  faqs = [],
}: ToolSeoSchemaProps) {
  const fullUrl = `${SITE_URL}${path}`;
  const ogImageUrl = getFeatureOgImageUrl(path, name, description);
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebApplication",
      "@id": `${fullUrl}#app`,
      name,
      description,
      url: fullUrl,
      image: ogImageUrl,
      screenshot: ogImageUrl,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web Browser",
      inLanguage: "bn-BD",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "BDT",
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "হোম",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "টুলস",
          item: `${SITE_URL}/tools/photo-resizer`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name,
          item: fullUrl,
        },
      ],
    },
  ];

  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    });
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }),
      }}
    />
  );
}
