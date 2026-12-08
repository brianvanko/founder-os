import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">
            Terms of Service
          </h1>
          <p className="text-slate-600">
            The service is provided as is and may change at any time.
          </p>
          <div className="mt-6 text-center">
            <Link
              href="/signup"
              className="text-slate-900 font-medium hover:underline"
            >
              Back to sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
