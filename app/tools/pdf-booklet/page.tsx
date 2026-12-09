"use client";

import PdfBookletPage from "@/app/teacher/pdf-tools/booklet/page";
import AllToolsPillBar from "@/components/tools/AllToolsPillBar";

export default function PublicToolsPdfBookletPage() {
  return (
    <div className="space-y-8">
      <PdfBookletPage />
      <AllToolsPillBar />
    </div>
  );
}
