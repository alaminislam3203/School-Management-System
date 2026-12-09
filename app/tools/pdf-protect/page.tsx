"use client";

import PdfProtectPage from "@/app/teacher/pdf-tools/protect/page";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function PublicToolsPdfProtectPage() {
  return (
    <div className="space-y-8">
      <PdfProtectPage />
      <AllToolsPillBar />
    </div>
  );
}
