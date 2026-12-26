import Link from "next/link";

type Props = { current: "details" | "photos"; postId?: string };

export function PostSteps({ current, postId }: Props) {
  const steps = [
    { id: "details", label: "1 · Details", href: `/posts/${postId}/edit` },
    { id: "photos", label: "2 · Photos", href: `/posts/${postId}/edit?step=photos` },
  ];

  return (
    <ol className="flex gap-1.5 rounded-full bg-mist p-1 text-sm">
      {steps.map((step) => {
        const isCurrent = step.id === current;
        const style = `block rounded-full px-4 py-2 ${
          isCurrent ? "bg-navy font-semibold text-white" : "font-medium text-sky-800"
        }`;
        return (
          <li key={step.id} aria-current={isCurrent ? "step" : undefined}>
            {postId && !isCurrent ? (
              <Link href={step.href} className={`${style} hover:bg-white`}>
                {step.label}
              </Link>
            ) : (
              <span className={style}>{step.label}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
