import { RegisterForm } from "./RegisterForm";

export default function RegisterPage() {
  return (
    <div className="flex min-h-svh flex-col justify-center px-6 py-10">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Apply for a trade account</h1>
          <p className="mt-1 text-sm text-muted">
            Get access to wholesale pricing and online ordering.
          </p>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
