import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="text-6xl mb-4">🌲</div>
      <h1 className="font-display font-bold text-3xl text-forest-800 mb-2">
        Trail not found
      </h1>
      <p className="text-bark-500 mb-8 max-w-sm">
        This page doesn&apos;t exist — but there are plenty of campsites that do.
      </p>
      <Link href="/" className="btn-primary">
        Back to search
      </Link>
    </div>
  );
}
