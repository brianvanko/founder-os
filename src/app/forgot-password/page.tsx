import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900">
              Reset your password
            </h1>
            <p className="text-slate-600 mt-2">
              Password reset is not available yet, please contact support.
            </p>
          </div>

          <div className="text-center">
            <Link
              href="/login"
              className="text-sm text-slate-900 font-medium hover:underline"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
