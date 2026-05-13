import { redirect } from "next/navigation";
import { AuthForm } from "@/app/components/auth-form";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-zinc-50 px-6 py-12">
      <section className="w-full max-w-sm">
        <div className="mb-8 space-y-2">
          <p className="text-sm font-medium text-zinc-500">Jober</p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
            Вход
          </h1>
          <p className="text-sm text-zinc-600">
            Вернитесь к отслеживанию откликов и следующих шагов.
          </p>
        </div>
        <AuthForm mode="login" />
      </section>
    </main>
  );
}
