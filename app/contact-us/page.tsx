"use client";

import React from "react";
import DynamicContactView from "@/components/contact/DynamicContactView";

export default function ContactUsPage() {
  return (
    <div className="min-h-screen bg-white">
      <DynamicContactView variant="page" />
    </div>
  );
}
