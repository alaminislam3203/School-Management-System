import React from "react";
import { buildRouteBreadcrumbJsonLd, RouteJsonLdInput } from "@/lib/seoConfig";

export default function RouteJsonLd(props: RouteJsonLdInput) {
  const schema = buildRouteBreadcrumbJsonLd(props);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
