"use client";

import {
  AlertCircle,
  Loader2,
  LockKeyhole,
  LogIn,
  Mail,
  User,
  UserPlus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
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
  const SubmitIcon = isRegister ? UserPlus : LogIn;

  return (
    <form action={formAction} className="w-full max-w-sm space-y-4">
      {state.formError ? (
        <p className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
          {state.formError}
        </p>
      ) : null}

      {isRegister ? (
        <Field
          error={state.fieldErrors?.name}
          icon={User}
          label="Имя"
          name="name"
          placeholder="Ернур"
          type="text"
        />
      ) : null}

      <Field
        error={state.fieldErrors?.email}
        icon={Mail}
        label="Email"
        name="email"
        placeholder="you@example.com"
        type="text"
      />

      <Field
        error={state.fieldErrors?.password}
        icon={LockKeyhole}
        label="Пароль"
        name="password"
        placeholder={isRegister ? "Минимум 8 символов" : "Ваш пароль"}
        type="password"
      />

      <button
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
        disabled={pending}
        type="submit"
      >
        {pending ? (
          <Loader2 aria-hidden="true" className="animate-spin" size={16} />
        ) : (
          <SubmitIcon aria-hidden="true" size={16} />
        )}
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
  icon: Icon,
  label,
  name,
  placeholder,
  type,
}: {
  error?: string;
  icon: LucideIcon;
  label: string;
  name: string;
  placeholder: string;
  type: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-zinc-800">{label}</span>
      <span className="relative block">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
          size={16}
        />
        <input
          autoComplete={name === "password" ? "current-password" : name}
          className="h-11 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10"
          inputMode={name === "email" ? "email" : "text"}
          name={name}
          placeholder={placeholder}
          type={type}
        />
      </span>
      {error ? (
        <span className="flex items-center gap-1.5 text-sm text-red-600">
          <AlertCircle aria-hidden="true" size={14} />
          {error}
        </span>
      ) : null}
    </label>
  );
}
