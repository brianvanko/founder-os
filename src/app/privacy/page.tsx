import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Privacy</h1>
          <p className="text-slate-600">
            Your account data is used only to provide the service and is never
            sold.
          </p>
          <div className="mt-6">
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
