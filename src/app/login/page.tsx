import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; registered?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-svh flex-col justify-center px-6 py-10">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight">
            {process.env.NEXT_PUBLIC_APP_NAME || "B2B Catalog"}
          </h1>
          <p className="mt-1 text-sm text-muted">Sign in to your wholesale account</p>
        </div>
        {params.registered && (
          <p className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-center text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            Account created. Sign in to start ordering.
          </p>
        )}
        <LoginForm callbackUrl={params.callbackUrl || "/"} />
      </div>
    </div>
  );
}
