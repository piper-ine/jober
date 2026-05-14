"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApplicationStatus } from "@/app/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statuses = Object.values(ApplicationStatus);

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function optionalString(value: FormDataEntryValue | null) {
  const cleaned = clean(value);
  return cleaned ? cleaned : null;
}

function optionalDate(value: FormDataEntryValue | null) {
  const cleaned = clean(value);
  return cleaned ? new Date(`${cleaned}T00:00:00`) : null;
}

function optionalInt(value: FormDataEntryValue | null) {
  const cleaned = clean(value);
  return cleaned ? Number.parseInt(cleaned, 10) : null;
}

function statusFromForm(value: FormDataEntryValue | null) {
  const cleaned = clean(value);

  return statuses.includes(cleaned as ApplicationStatus)
    ? (cleaned as ApplicationStatus)
    : ApplicationStatus.WISHLIST;
}

function applicationData(formData: FormData) {
  const company = clean(formData.get("company"));
  const position = clean(formData.get("position"));

  if (!company || !position) {
    throw new Error("Company and position are required.");
  }

  return {
    company,
    position,
    jobUrl: optionalString(formData.get("jobUrl")),
    location: optionalString(formData.get("location")),
    salaryMin: optionalInt(formData.get("salaryMin")),
    salaryMax: optionalInt(formData.get("salaryMax")),
    currency: optionalString(formData.get("currency")),
    status: statusFromForm(formData.get("status")),
    source: optionalString(formData.get("source")),
    appliedAt: optionalDate(formData.get("appliedAt")),
    followUpAt: optionalDate(formData.get("followUpAt")),
    notes: optionalString(formData.get("notes")),
  };
}

async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function createApplicationAction(formData: FormData) {
  const user = await requireUser();
  const data = applicationData(formData);

  await prisma.application.create({
    data: {
      ...data,
      userId: user.id,
      activities: {
        create: {
          type: "CREATED",
          message: "Отклик добавлен в Jober.",
        },
      },
    },
  });

  revalidatePath("/dashboard");
}

export async function updateApplicationAction(formData: FormData) {
  const user = await requireUser();
  const id = clean(formData.get("id"));
  const data = applicationData(formData);

  if (!id) {
    throw new Error("Application id is required.");
  }

  await prisma.application.update({
    where: {
      id,
      userId: user.id,
    },
    data,
  });

  revalidatePath("/dashboard");
}

export async function deleteApplicationAction(formData: FormData) {
  const user = await requireUser();
  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Application id is required.");
  }

  await prisma.application.delete({
    where: {
      id,
      userId: user.id,
    },
  });

  revalidatePath("/dashboard");
}
