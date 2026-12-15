"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="site-shell state-page" id="main-content">
      <h1>Something went wrong</h1>
      <button className="button button-primary" type="button" onClick={reset}>Try again</button>
    </main>
  );
}
