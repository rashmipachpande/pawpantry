/** Echoes what the user typed (never passwords) so a form that fails validation keeps its fields. */
export const echo = (form: FormData, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, typeof form.get(k) === "string" ? (form.get(k) as string) : ""]));
