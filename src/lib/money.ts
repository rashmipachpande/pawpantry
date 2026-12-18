// Money is integer paise; show as rupees with Indian digit grouping.
const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
export const formatPaise = (paise: number) => fmt.format(paise / 100).replace(/\.00$/, "");
