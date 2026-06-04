import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="page">
      <h1 className="heading-lg">Terms of Service</h1>
      <div className="card mt-5 space-y-3 p-5 text-sm text-readable">
        <p>BKFUN is for safe, positive, real-life challenges. Do not post harmful, illegal, unsafe, private, or inappropriate content.</p>
        <p>Users are responsible for their own posts and should respect others’ privacy.</p>
        <p>Unsafe challenges, harassment, spam, and harmful behavior may lead to removal or account restrictions.</p>
        <p>This starter text should be reviewed by a legal professional before public launch.</p>
      </div>
      <Link href="/" className="btn-primary mt-5 block text-center">Back Home</Link>
    </main>
  );
}
