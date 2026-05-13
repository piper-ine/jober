"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  AuthActionState,
  loginAction,
  registerAction,
} from "@/app/actions/auth";

type AuthFormProps = {
  mode: "login" | "register";
};

const initialState: AuthActionState = {};

export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const action = isRegister ? registerAction : loginAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="w-full max-w-sm space-y-4">
      {state.formError ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.formError}
        </p>
      ) : null}

      {isRegister ? (
        <Field
          error={state.fieldErrors?.name}
          label="Имя"
          name="name"
          placeholder="Ернур"
          type="text"
        />
      ) : null}

      <Field
        error={state.fieldErrors?.email}
        label="Email"
        name="email"
        placeholder="you@example.com"
        type="email"
      />

      <Field
        error={state.fieldErrors?.password}
        label="Пароль"
        name="password"
        placeholder={isRegister ? "Минимум 8 символов" : "Ваш пароль"}
        type="password"
      />

      <button
        className="h-11 w-full rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
        disabled={pending}
        type="submit"
      >
        {pending
          ? "Подождите..."
          : isRegister
            ? "Создать аккаунт"
            : "Войти"}
      </button>

      <p className="text-center text-sm text-zinc-600">
        {isRegister ? "Уже есть аккаунт?" : "Еще нет аккаунта?"}{" "}
        <Link
          className="font-medium text-zinc-950 underline-offset-4 hover:underline"
          href={isRegister ? "/login" : "/register"}
        >
          {isRegister ? "Войти" : "Зарегистрироваться"}
        </Link>
      </p>
    </form>
  );
}

function Field({
  error,
  label,
  name,
  placeholder,
  type,
}: {
  error?: string;
  label: string;
  name: string;
  placeholder: string;
  type: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-zinc-800">{label}</span>
      <input
        className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10"
        name={name}
        placeholder={placeholder}
        type={type}
      />
      {error ? <span className="block text-sm text-red-600">{error}</span> : null}
    </label>
  );
}
