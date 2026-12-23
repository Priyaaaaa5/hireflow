import Link from "next/link";
export default function NotFound() {
  return (
    <main className="error-page">
      <div className="brand-mark">h</div>
      <h1>That page has moved on.</h1>
      <p>Let’s get you back to finding great people.</p>
      <Link className="button primary" href="/">
        Back to workspace
      </Link>
    </main>
  );
}
