import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) return null;

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return null;

  const fields: { label: string; value: string | null | undefined }[] = [
    { label: "Company", value: user.companyName },
    { label: "Contact", value: user.contactName },
    { label: "Email", value: user.email },
    { label: "Phone", value: user.phone },
    { label: "VAT number", value: user.vatNumber },
  ];

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <h1 className="text-lg font-bold">Account</h1>

      <section className="divide-y divide-border rounded-2xl border border-border bg-surface">
        {fields.map((field) => (
          <div key={field.label} className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="text-muted">{field.label}</span>
            <span className="font-medium">{field.value || "—"}</span>
          </div>
        ))}
      </section>

      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button
          type="submit"
          className="w-full rounded-xl border border-border py-3.5 text-center text-base font-semibold active:bg-background"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
