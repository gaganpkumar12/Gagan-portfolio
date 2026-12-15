import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="site-shell state-page" id="main-content">
      <h1>Page not found</h1>
      <Link className="button button-primary" href="/#work">Browse selected work</Link>
    </main>
  );
}
