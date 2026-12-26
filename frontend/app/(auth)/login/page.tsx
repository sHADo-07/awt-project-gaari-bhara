import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

const PROMISES = ["No double booking", "Phone hidden until confirmed", "Reviews after every rent"];

const STEPS = [
  "Find a vehicle in the feed",
  "Chat and agree the price",
  "Book the dates, then review",
];

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, expired } = await searchParams;

  return (
    <main className="flex-1">
      <section className="bg-brand">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 pt-12 sm:px-8 lg:grid-cols-[1fr_440px] lg:pt-16">
          <div className="lg:pb-16">
            <p className="text-[13px] font-bold tracking-[0.12em]">WELCOME BACK</p>
            <h1 className="mt-3 max-w-xl font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-[56px]">
              Your next ride is one login away.
            </h1>
            <ul className="mt-7 flex flex-wrap gap-2.5 text-sm font-medium">
              {PROMISES.map((promise) => (
                <li
                  key={promise}
                  className="rounded-full bg-white px-3.5 py-2 first:bg-navy first:text-white"
                >
                  {promise}
                </li>
              ))}
            </ul>
          </div>
          <div className="-mb-24 lg:-mb-28">
            <LoginForm
              next={typeof next === "string" ? next : undefined}
              notice={expired ? "Your session has ended. Please log in again." : undefined}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 pt-36 sm:px-8 lg:pt-14">
        <h2 className="font-display text-xl font-bold">How renting works</h2>
        <ol className="mt-5 grid max-w-3xl gap-4 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step} className="rounded-2xl border border-line bg-white p-4.5">
              <b className="block font-display text-[28px] text-ocean">0{index + 1}</b>
              <span className="text-[15px]">{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
