import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-svh bg-zinc-50 px-6 py-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-zinc-500">Jober</p>
          <h1 className="text-2xl font-semibold text-zinc-950">
            Привет, {user.name}
          </h1>
          <p className="text-sm text-zinc-600">{user.email}</p>
        </div>
        <form action={logoutAction}>
          <button
            className="h-10 rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-100"
            type="submit"
          >
            Выйти
          </button>
        </form>
      </div>

      <section className="mx-auto mt-10 max-w-5xl rounded-md border border-dashed border-zinc-300 bg-white p-8">
        <h2 className="text-lg font-medium text-zinc-950">Аккаунт защищен</h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600">
          Эта страница доступна только после входа. Следующим шагом сюда можно
          подключить список откликов и форму создания вакансии.
        </p>
      </section>
    </main>
  );
}
