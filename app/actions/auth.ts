"use server";

import { redirect } from "next/navigation";
import { createSession, destroyCurrentSession } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import {
  AuthFieldErrors,
  validateLoginForm,
  validateRegisterForm,
} from "@/lib/validation";

export type AuthActionState = {
  formError?: string;
  fieldErrors?: AuthFieldErrors;
};

export async function registerAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const result = validateRegisterForm(formData);

  if (!result.ok) {
    return { fieldErrors: result.errors };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: result.data.email },
    select: { id: true },
  });

  if (existingUser) {
    return {
      fieldErrors: {
        email: "Пользователь с таким email уже зарегистрирован.",
      },
    };
  }

  const user = await prisma.user.create({
    data: {
      email: result.data.email,
      name: result.data.name ?? "",
      passwordHash: hashPassword(result.data.password),
    },
    select: { id: true },
  });

  await createSession(user.id);
  redirect("/dashboard");
}

export async function loginAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const result = validateLoginForm(formData);

  if (!result.ok) {
    return { fieldErrors: result.errors };
  }

  const user = await prisma.user.findUnique({
    where: { email: result.data.email },
    select: { id: true, passwordHash: true },
  });

  if (!user || !verifyPassword(result.data.password, user.passwordHash)) {
    return { formError: "Неверный email или пароль." };
  }

  await createSession(user.id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroyCurrentSession();
  redirect("/login");
}
