import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="page">
      <h1 className="heading-lg">Privacy Policy</h1>
      <div className="card mt-5 space-y-3 p-5 text-sm text-readable">
        <p>BKFUN stores account details, challenge activity, uploaded proof images, likes, comments, and reports so the app can function.</p>
        <p>Users can choose public or private visibility for proof posts.</p>
        <p>Do not upload private information about yourself or others.</p>
        <p>This starter text should be reviewed by a legal professional before public launch.</p>
      </div>
      <Link href="/" className="btn-primary mt-5 block text-center">Back Home</Link>
    </main>
  );
}
