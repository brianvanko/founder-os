import Link from "next/link";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Contact</h1>
          </div>

          <p className="text-slate-600 text-center">
            Need help? Email us at{" "}
            <a
              href="mailto:support@example.com"
              className="text-slate-900 font-medium hover:underline"
            >
              support@example.com
            </a>{" "}
            and we&apos;ll get back to you as soon as possible.
          </p>

          <div className="mt-8 text-center">
            <Link
              href="/login"
              className="text-slate-900 font-medium hover:underline"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
