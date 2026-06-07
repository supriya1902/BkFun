import { Suspense } from "react";
import UploadContent from "./UploadContent";

export default function UploadPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UploadContent />
    </Suspense>
  );
}