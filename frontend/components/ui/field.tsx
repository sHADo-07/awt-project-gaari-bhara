import type { ComponentProps, ReactNode } from "react";

const CONTROL =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] placeholder:text-slate-500 aria-invalid:border-red-600";

type Extra = { label: string; error?: string; hint?: string };

type WrapperProps = Extra & { id?: string; className?: string; children: ReactNode };

function Wrapper({ id, label, error, hint, className = "", children }: WrapperProps) {
  const note = error ?? hint;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {note && (
        <p id={`${id}-note`} className={`text-[13px] ${error ? "text-red-700" : "text-muted"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

const noteFor = (id?: string, note?: string) => (note ? `${id}-note` : undefined);

export function Field({
  label,
  error,
  hint,
  className,
  ...input
}: ComponentProps<"input"> & Extra) {
  const id = input.id ?? input.name;
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} className={className}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={noteFor(id, error ?? hint)}
        className={`${CONTROL} min-h-12`}
        {...input}
      />
    </Wrapper>
  );
}

export function SelectField({
  label,
  error,
  hint,
  className,
  children,
  ...select
}: ComponentProps<"select"> & Extra) {
  const id = select.id ?? select.name;
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} className={className}>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={noteFor(id, error ?? hint)}
        className={`${CONTROL} min-h-12`}
        {...select}
      >
        {children}
      </select>
    </Wrapper>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  className,
  ...textarea
}: ComponentProps<"textarea"> & Extra) {
  const id = textarea.id ?? textarea.name;
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} className={className}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={Boolean(error)}
        aria-describedby={noteFor(id, error ?? hint)}
        className={`${CONTROL} resize-y py-3`}
        {...textarea}
      />
    </Wrapper>
  );
}
