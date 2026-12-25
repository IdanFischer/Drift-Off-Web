/** A labelled text input with an error or hint under it. */
export function Field({ label, name, error, hint, ...input }: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
} & React.ComponentProps<"input">) {
  const id = `field-${name}`;
  const note = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-haze">{label}</label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`rounded-xl border bg-dusk-raised px-4 py-3 text-moonlight outline-none transition placeholder:text-haze focus:border-sun ${error ? "border-red-400/60" : "border-line"}`}
        {...input}
      />
      {note && (
        <p id={`${id}-note`} className={`text-[11px] ${error ? "text-red-200" : "text-haze"}`}>{note}</p>
      )}
    </div>
  );
}
