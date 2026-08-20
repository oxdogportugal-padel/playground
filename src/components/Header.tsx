import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export async function Header() {
  const session = await auth();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "B2B Catalog";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-baseline gap-1.5 font-semibold tracking-tight">
          <span className="text-base">{appName}</span>
          <span className="hidden text-xs font-normal text-muted sm:inline">Wholesale</span>
        </Link>

        {session?.user && (
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden max-w-[10rem] truncate text-muted sm:inline">
              {session.user.companyName}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-background"
              >
                Sign out
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
