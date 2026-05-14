import {
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  ChartNoAxesColumnIncreasing,
  CircleDollarSign,
  ClipboardList,
  ExternalLink,
  FilePenLine,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  NotebookPen,
  Pencil,
  Phone,
  Plus,
  Save,
  Search,
  Send,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";
import { redirect } from "next/navigation";
import {
  createActivityAction,
  createApplicationAction,
  createContactAction,
  deleteActivityAction,
  deleteApplicationAction,
  deleteContactAction,
  updateApplicationAction,
  updateContactAction,
} from "@/app/actions/applications";
import { ActivityType, ApplicationStatus } from "@/app/generated/prisma/enums";
import { logoutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusLabels = {
  WISHLIST: "В планах",
  APPLIED: "Отклик",
  INTERVIEW: "Интервью",
  OFFER: "Оффер",
  REJECTED: "Отказ",
  WITHDRAWN: "Снято",
  ARCHIVED: "Архив",
} as const;

const statusOptions = Object.values(ApplicationStatus).map((value) => ({
  value,
  label: statusLabels[value],
}));

const pipeline = [
  { key: "WISHLIST", label: "В планах", tone: "bg-slate-100 text-slate-700" },
  { key: "APPLIED", label: "Отклик", tone: "bg-cyan-100 text-cyan-800" },
  { key: "INTERVIEW", label: "Интервью", tone: "bg-amber-100 text-amber-800" },
  { key: "OFFER", label: "Оффер", tone: "bg-emerald-100 text-emerald-800" },
  { key: "REJECTED", label: "Отказ", tone: "bg-rose-100 text-rose-800" },
] as const;

const navItems = [
  { label: "Дашборд", href: "#dashboard", icon: LayoutDashboard },
  { label: "Новый отклик", href: "#new-application", icon: Plus },
  { label: "Отклики", href: "#applications", icon: BriefcaseBusiness },
  { label: "Follow-up", href: "#follow-ups", icon: CalendarClock },
];

const quickActions = [
  { label: "Добавить отклик", icon: Plus },
  { label: "Запланировать follow-up", icon: CalendarClock },
  { label: "Сохранить контакт", icon: UserRound },
  { label: "Записать заметку", icon: FilePenLine },
];

const activityLabels = {
  CREATED: "Создано",
  STATUS_CHANGED: "Смена статуса",
  NOTE: "Заметка",
  EMAIL: "Email",
  CALL: "Звонок",
  INTERVIEW: "Интервью",
  FOLLOW_UP: "Follow-up",
} as const;

const activityOptions = Object.values(ActivityType).map((value) => ({
  value,
  label: activityLabels[value],
}));

type ApplicationWithRelations = Awaited<
  ReturnType<typeof prisma.application.findMany>
>[number] & {
  contacts: {
    id: string;
    name: string;
    role: string | null;
    email: string | null;
    linkedInUrl: string | null;
  }[];
  activities: {
    id: string;
    type: ActivityType;
    message: string;
    createdAt: Date;
  }[];
};

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const applications = await prisma.application.findMany({
    where: { userId: user.id },
    orderBy: [{ updatedAt: "desc" }],
    include: {
      contacts: true,
      activities: {
        orderBy: { createdAt: "desc" },
        take: 8,
      },
    },
  });

  const totalApplications = applications.length;
  const activeApplications = applications.filter(
    (application) =>
      application.status !== "REJECTED" && application.status !== "ARCHIVED",
  ).length;
  const interviews = applications.filter(
    (application) => application.status === "INTERVIEW",
  ).length;
  const followUps = applications.filter(
    (application) =>
      application.followUpAt && application.followUpAt >= startOfToday(),
  );

  const pipelineCounts = pipeline.map((item) => ({
    ...item,
    count: applications.filter((application) => application.status === item.key)
      .length,
  }));

  return (
    <main className="min-h-svh scroll-smooth bg-[#f6f7f2] text-zinc-950" id="dashboard">
      <aside className="fixed inset-y-0 left-0 hidden w-20 border-r border-zinc-200 bg-white lg:flex lg:flex-col lg:items-center lg:py-6">
        <div className="grid size-10 place-items-center rounded-md bg-zinc-950 text-sm font-semibold text-white">
          J
        </div>
        <nav className="mt-10 flex flex-1 flex-col gap-3">
          {navItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <a
                aria-label={item.label}
                className={`grid size-10 place-items-center rounded-md transition ${
                  index === 0
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
                }`}
                href={item.href}
                key={item.label}
                title={item.label}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={2.1} />
              </a>
            );
          })}
        </nav>
      </aside>

      <div className="lg:pl-20">
        <header className="border-b border-zinc-200 bg-white/90 px-5 py-4 backdrop-blur md:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase text-zinc-500">
                Jober workspace
              </p>
              <h1 className="mt-1 truncate text-xl font-semibold text-zinc-950 md:text-2xl">
                Привет, {user.name}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-zinc-950">
                  {user.email}
                </p>
                <p className="text-xs text-zinc-500">Личный аккаунт</p>
              </div>
              <form action={logoutAction}>
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50"
                  type="submit"
                >
                  <LogOut aria-hidden="true" size={16} />
                  Выйти
                </button>
              </form>
            </div>
          </div>
        </header>

        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 md:px-8 xl:grid-cols-[1fr_360px]">
          <section className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <MetricCard
                icon={ClipboardList}
                label="Всего откликов"
                value={totalApplications}
              />
              <MetricCard
                icon={ChartNoAxesColumnIncreasing}
                label="Активные процессы"
                value={activeApplications}
              />
              <MetricCard
                icon={CalendarClock}
                label="Интервью"
                value={interviews}
              />
            </div>

            <section className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-zinc-100 pb-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-950">
                    Воронка поиска
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    Текущее распределение откликов по статусам.
                  </p>
                </div>
                <a
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800"
                  href="#new-application"
                >
                  <Plus aria-hidden="true" size={16} />
                  Добавить
                </a>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-5">
                {pipelineCounts.map((item) => (
                  <div
                    className="rounded-md border border-zinc-200 bg-zinc-50 p-4"
                    key={item.key}
                  >
                    <span
                      className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${item.tone}`}
                    >
                      {item.label}
                    </span>
                    <p className="mt-5 text-3xl font-semibold text-zinc-950">
                      {item.count}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section
              className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm"
              id="new-application"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-md bg-emerald-50 text-emerald-700">
                  <Plus aria-hidden="true" size={19} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-zinc-950">
                    Новый отклик
                  </h2>
                  <p className="text-sm text-zinc-500">
                    Создайте карточку вакансии и следующий шаг.
                  </p>
                </div>
              </div>
              <ApplicationForm action={createApplicationAction} submit="Создать" />
            </section>

            <section
              className="rounded-md border border-zinc-200 bg-white shadow-sm"
              id="applications"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-950">
                    Отклики
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    Просмотр, редактирование и удаление карточек вакансий.
                  </p>
                </div>
                <Search aria-hidden="true" className="text-zinc-400" size={20} />
              </div>

              {applications.length > 0 ? (
                <div className="divide-y divide-zinc-100">
                  {applications.map((application) => (
                    <ApplicationCard
                      application={application}
                      key={application.id}
                    />
                  ))}
                </div>
              ) : (
                <div className="px-5 py-12 text-center">
                  <p className="text-base font-medium text-zinc-950">
                    Откликов пока нет
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">
                    Начните с первой вакансии: компания, позиция, ссылка и дата
                    следующего касания появятся в этой таблице.
                  </p>
                </div>
              )}
            </section>
          </section>

          <aside className="space-y-6">
            <section className="rounded-md border border-zinc-200 bg-zinc-950 p-5 text-white shadow-sm">
              <div className="flex items-center gap-2 text-sm text-zinc-300">
                <CalendarClock aria-hidden="true" size={16} />
                Фокус недели
              </div>
              <h2 className="mt-2 text-2xl font-semibold">
                {followUps.length > 0
                  ? `${followUps.length} follow-up`
                  : "Навести порядок"}
              </h2>
              <p className="mt-3 text-sm leading-6 text-zinc-300">
                {followUps.length > 0
                  ? "Есть отклики, где уже пора вернуться к рекрутеру или менеджеру."
                  : "Добавьте следующие шаги к активным откликам, чтобы ничего не потерялось."}
              </p>
            </section>

            <section
              className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm"
              id="follow-ups"
            >
              <h2 className="text-lg font-semibold text-zinc-950">
                Быстрые действия
              </h2>
              <div className="mt-4 grid gap-2">
                {quickActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <a
                      className="flex h-11 items-center justify-between rounded-md border border-zinc-200 bg-white px-3 text-left text-sm font-medium text-zinc-800 transition hover:border-zinc-300 hover:bg-zinc-50"
                      href="#new-application"
                      key={action.label}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon aria-hidden="true" size={16} />
                        {action.label}
                      </span>
                      <Plus aria-hidden="true" className="text-zinc-400" size={16} />
                    </a>
                  );
                })}
              </div>
            </section>

            <section className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-zinc-950">
                Ближайшие follow-up
              </h2>
              <div className="mt-4 space-y-3">
                {followUps.length > 0 ? (
                  followUps.slice(0, 4).map((application) => (
                    <div
                      className="rounded-md border border-zinc-200 bg-zinc-50 p-3"
                      key={application.id}
                    >
                      <p className="font-medium text-zinc-950">
                        {application.company}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-2 text-sm text-zinc-500">
                        <CalendarClock aria-hidden="true" size={14} />
                        {application.followUpAt
                          ? formatDate(application.followUpAt)
                          : ""}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm leading-6 text-zinc-500">
                    Здесь появятся напоминания по откликам, когда вы добавите
                    дату следующего контакта.
                  </p>
                )}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof ClipboardList;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-zinc-500">{label}</p>
        <Icon aria-hidden="true" className="text-zinc-400" size={18} />
      </div>
      <p className="mt-4 text-3xl font-semibold text-zinc-950">{value}</p>
    </div>
  );
}

function ApplicationCard({
  application,
}: {
  application: ApplicationWithRelations;
}) {
  return (
    <article className="px-5 py-4">
      <div className="grid gap-4 md:grid-cols-[1.4fr_0.8fr_0.8fr_auto] md:items-center">
        <div className="min-w-0">
          <p className="truncate font-medium text-zinc-950">
            {application.position}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Building2 aria-hidden="true" size={14} />
              <span className="truncate">{application.company}</span>
            </span>
            {application.location ? (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <MapPin aria-hidden="true" size={14} />
                <span className="truncate">{application.location}</span>
              </span>
            ) : null}
          </p>
        </div>
        <div>
          <span className="inline-flex rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700">
            {statusLabels[application.status]}
          </span>
        </div>
        <div className="inline-flex items-center gap-2 text-sm text-zinc-600">
          <CalendarClock aria-hidden="true" size={15} />
          {application.followUpAt
            ? formatDate(application.followUpAt)
            : "Follow-up не задан"}
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-500 md:justify-end">
          {application.jobUrl ? (
            <a
              aria-label="Открыть вакансию"
              className="grid size-9 place-items-center rounded-md border border-zinc-200 text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-950"
              href={application.jobUrl}
              rel="noreferrer"
              target="_blank"
              title="Открыть вакансию"
            >
              <ExternalLink aria-hidden="true" size={16} />
            </a>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <UsersRound aria-hidden="true" size={15} />
            {application.contacts.length}
          </span>
        </div>
      </div>

      <details className="mt-4 rounded-md border border-zinc-200 bg-zinc-50">
        <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-medium text-zinc-800 marker:hidden">
          <Pencil aria-hidden="true" size={15} />
          Редактировать
        </summary>
        <div className="border-t border-zinc-200 p-4">
          <ApplicationForm
            action={updateApplicationAction}
            application={application}
            submit="Сохранить"
          />
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <ContactsPanel application={application} />
            <ActivitiesPanel application={application} />
          </div>
          <form action={deleteApplicationAction} className="mt-3">
            <input name="id" type="hidden" value={application.id} />
            <button
              className="inline-flex h-10 items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-sm font-medium text-red-700 transition hover:bg-red-50"
              type="submit"
            >
              <Trash2 aria-hidden="true" size={16} />
              Удалить отклик
            </button>
          </form>
        </div>
      </details>
    </article>
  );
}

function ContactsPanel({
  application,
}: {
  application: ApplicationWithRelations;
}) {
  return (
    <section className="rounded-md border border-zinc-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <UsersRound aria-hidden="true" className="text-zinc-500" size={17} />
        <h3 className="text-sm font-semibold text-zinc-950">Контакты</h3>
      </div>

      <form action={createContactAction} className="grid gap-2">
        <input name="applicationId" type="hidden" value={application.id} />
        <div className="grid gap-2 md:grid-cols-2">
          <Field icon={UserRound} label="Имя" name="name" required />
          <Field icon={BriefcaseBusiness} label="Роль" name="role" />
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          <Field icon={Mail} label="Email" name="email" type="email" />
          <Field icon={ExternalLink} label="LinkedIn" name="linkedInUrl" type="url" />
        </div>
        <button
          className="inline-flex h-9 w-fit items-center gap-2 rounded-md bg-zinc-950 px-3 text-sm font-medium text-white transition hover:bg-zinc-800"
          type="submit"
        >
          <Plus aria-hidden="true" size={15} />
          Добавить контакт
        </button>
      </form>

      <div className="mt-4 space-y-3">
        {application.contacts.length > 0 ? (
          application.contacts.map((contact) => (
            <details
              className="rounded-md border border-zinc-200 bg-zinc-50 p-3"
              key={contact.id}
            >
              <summary className="cursor-pointer text-sm font-medium text-zinc-900 marker:text-zinc-400">
                {contact.name}
                {contact.role ? (
                  <span className="font-normal text-zinc-500"> · {contact.role}</span>
                ) : null}
              </summary>
              <form action={updateContactAction} className="mt-3 grid gap-2">
                <input name="id" type="hidden" value={contact.id} />
                <input name="applicationId" type="hidden" value={application.id} />
                <div className="grid gap-2 md:grid-cols-2">
                  <Field
                    defaultValue={contact.name}
                    icon={UserRound}
                    label="Имя"
                    name="name"
                    required
                  />
                  <Field
                    defaultValue={contact.role ?? undefined}
                    icon={BriefcaseBusiness}
                    label="Роль"
                    name="role"
                  />
                </div>
                <Field
                  defaultValue={contact.email ?? undefined}
                  icon={Mail}
                  label="Email"
                  name="email"
                  type="email"
                />
                <Field
                  defaultValue={contact.linkedInUrl ?? undefined}
                  icon={ExternalLink}
                  label="LinkedIn"
                  name="linkedInUrl"
                  type="url"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    className="inline-flex h-9 items-center gap-2 rounded-md bg-zinc-950 px-3 text-sm font-medium text-white transition hover:bg-zinc-800"
                    type="submit"
                  >
                    <Save aria-hidden="true" size={15} />
                    Сохранить
                  </button>
                </div>
              </form>
              <form action={deleteContactAction} className="mt-2">
                <input name="id" type="hidden" value={contact.id} />
                <input name="applicationId" type="hidden" value={application.id} />
                <button
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-red-200 bg-white px-3 text-sm font-medium text-red-700 transition hover:bg-red-50"
                  type="submit"
                >
                  <Trash2 aria-hidden="true" size={15} />
                  Удалить
                </button>
              </form>
            </details>
          ))
        ) : (
          <p className="text-sm text-zinc-500">Контактов пока нет.</p>
        )}
      </div>
    </section>
  );
}

function ActivitiesPanel({
  application,
}: {
  application: ApplicationWithRelations;
}) {
  return (
    <section className="rounded-md border border-zinc-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <NotebookPen aria-hidden="true" className="text-zinc-500" size={17} />
        <h3 className="text-sm font-semibold text-zinc-950">Активности</h3>
      </div>

      <form action={createActivityAction} className="grid gap-2">
        <input name="applicationId" type="hidden" value={application.id} />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-zinc-800">Тип</span>
          <select
            className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10"
            defaultValue={ActivityType.NOTE}
            name="type"
          >
            {activityOptions.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-zinc-800">Текст</span>
          <textarea
            className="min-h-20 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10"
            name="message"
            placeholder="Что произошло или что сделать дальше"
            required
          />
        </label>
        <button
          className="inline-flex h-9 w-fit items-center gap-2 rounded-md bg-zinc-950 px-3 text-sm font-medium text-white transition hover:bg-zinc-800"
          type="submit"
        >
          <Send aria-hidden="true" size={15} />
          Записать
        </button>
      </form>

      <div className="mt-4 space-y-3">
        {application.activities.length > 0 ? (
          application.activities.map((activity) => (
            <div
              className="rounded-md border border-zinc-200 bg-zinc-50 p-3"
              key={activity.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-zinc-500">
                    {activityLabels[activity.type]} · {formatDate(activity.createdAt)}
                  </p>
                  <p className="mt-1 text-sm text-zinc-800">{activity.message}</p>
                </div>
                <form action={deleteActivityAction}>
                  <input name="id" type="hidden" value={activity.id} />
                  <input name="applicationId" type="hidden" value={application.id} />
                  <button
                    aria-label="Удалить активность"
                    className="grid size-8 shrink-0 place-items-center rounded-md border border-red-200 bg-white text-red-700 transition hover:bg-red-50"
                    type="submit"
                  >
                    <Trash2 aria-hidden="true" size={14} />
                  </button>
                </form>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-zinc-500">История пока пустая.</p>
        )}
      </div>
    </section>
  );
}

function ApplicationForm({
  action,
  application,
  submit,
}: {
  action: (formData: FormData) => void | Promise<void>;
  application?: ApplicationWithRelations;
  submit: string;
}) {
  return (
    <form action={action} className="grid gap-3">
      {application ? <input name="id" type="hidden" value={application.id} /> : null}
      <div className="grid gap-3 md:grid-cols-2">
        <Field
          defaultValue={application?.company}
          icon={Building2}
          label="Компания"
          name="company"
          placeholder="Acme"
          required
        />
        <Field
          defaultValue={application?.position}
          icon={BriefcaseBusiness}
          label="Позиция"
          name="position"
          placeholder="Frontend developer"
          required
        />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Field
          defaultValue={application?.jobUrl ?? undefined}
          icon={ExternalLink}
          label="Ссылка"
          name="jobUrl"
          placeholder="https://..."
          type="url"
        />
        <Field
          defaultValue={application?.location ?? undefined}
          icon={MapPin}
          label="Локация"
          name="location"
          placeholder="Алматы / Remote"
        />
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <Field
          defaultValue={application?.salaryMin ?? undefined}
          icon={CircleDollarSign}
          label="Зарплата от"
          name="salaryMin"
          placeholder="500000"
          type="number"
        />
        <Field
          defaultValue={application?.salaryMax ?? undefined}
          icon={CircleDollarSign}
          label="Зарплата до"
          name="salaryMax"
          placeholder="800000"
          type="number"
        />
        <Field
          defaultValue={application?.currency ?? "KZT"}
          icon={CircleDollarSign}
          label="Валюта"
          name="currency"
          placeholder="KZT"
        />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-zinc-800">Статус</span>
          <select
            className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10"
            defaultValue={application?.status ?? ApplicationStatus.WISHLIST}
            name="status"
          >
            {statusOptions.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Field
          defaultValue={application?.source ?? undefined}
          icon={Search}
          label="Источник"
          name="source"
          placeholder="LinkedIn"
        />
        <Field
          defaultValue={formatInputDate(application?.appliedAt)}
          icon={Mail}
          label="Дата отклика"
          name="appliedAt"
          type="date"
        />
        <Field
          defaultValue={formatInputDate(application?.followUpAt)}
          icon={Phone}
          label="Follow-up"
          name="followUpAt"
          type="date"
        />
      </div>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-zinc-800">Заметки</span>
        <textarea
          className="min-h-24 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10"
          defaultValue={application?.notes ?? undefined}
          name="notes"
          placeholder="Контекст, требования, следующий шаг"
        />
      </label>
      <button
        className="inline-flex h-10 w-fit items-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800"
        type="submit"
      >
        {application ? (
          <Save aria-hidden="true" size={16} />
        ) : (
          <Plus aria-hidden="true" size={16} />
        )}
        {submit}
      </button>
    </form>
  );
}

function Field({
  defaultValue,
  icon: Icon,
  label,
  name,
  placeholder,
  required,
  type = "text",
}: {
  defaultValue?: string | number;
  icon: typeof BriefcaseBusiness;
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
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
          className="h-10 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10"
          defaultValue={defaultValue}
          min={type === "number" ? 0 : undefined}
          name={name}
          placeholder={placeholder}
          required={required}
          type={type}
        />
      </span>
    </label>
  );
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("ru", {
    day: "numeric",
    month: "short",
  }).format(date);
}

function formatInputDate(date?: Date | null) {
  return date ? date.toISOString().slice(0, 10) : undefined;
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}
