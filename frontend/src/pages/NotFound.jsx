// Shown for any address the app doesn't know (a mistyped or old link),
// instead of a blank page.
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 text-center" data-testid="not-found">
      <span className="chip-label">Page not found</span>
      <h1 className="font-display mt-3 text-4xl sm:text-5xl">This page doesn't exist.</h1>
      <p className="mt-3 max-w-md text-stone-600">The link may be mistyped or old. If someone sent you an invitation, ask them for the link again.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="rounded-full bg-[#1C1917] px-5 py-2.5 text-sm text-white hover:bg-black">Go to the home page</Link>
        <Link to="/templates" className="rounded-full border border-stone-300 px-5 py-2.5 text-sm text-stone-700 hover:bg-white">Browse designs</Link>
      </div>
    </div>
  );
}
