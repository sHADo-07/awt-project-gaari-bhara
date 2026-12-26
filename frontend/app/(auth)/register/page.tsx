import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create account" };

const STEPS = [
  { title: "Your details", text: "Name, email, phone" },
  { title: "Choose your role", text: "Renter or Owner" },
  { title: "Start renting", text: "Find or post a vehicle" },
];

export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-[1184px] flex-1 px-4 py-10 sm:px-8 lg:py-14">
      <div className="overflow-hidden rounded-[28px] border border-line bg-white lg:grid lg:grid-cols-[360px_1fr]">
        <aside className="flex flex-col gap-8 bg-navy px-6 py-8 text-white sm:px-9 lg:py-10">
          <div>
            <p className="text-[13px] font-bold tracking-[0.12em] text-sky-300">JOIN GAARI BHARA</p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight lg:text-4xl">
              Create your account in one minute.
            </h1>
          </div>
          <ol className="flex flex-wrap gap-x-8 gap-y-5 lg:flex-col">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex items-center gap-3.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-navy">
                  {index + 1}
                </span>
                <span>
                  <b className="block text-[15px]">{step.title}</b>
                  <span className="text-[13px] text-slate-300">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="text-sm text-slate-300 lg:mt-auto">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-sky-300 underline">
              Log in
            </Link>
          </p>
        </aside>
        <RegisterForm />
      </div>
    </main>
  );
}
