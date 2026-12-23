/** Made-up people for the table examples. */
export interface Person {
  id: string;
  name: string;
  email: string;
  team: string;
  city: string;
  status: "active" | "invited" | "blocked";
  salary: number;
  started: string;
}

const FIRST = [
  "Zoë",
  "Noah",
  "Amina",
  "Liam",
  "Yuki",
  "Priya",
  "Tomás",
  "Ingrid",
  "Kwame",
  "Sofia",
  "Omar",
  "Chloé",
];
const LAST = ["Jansen", "Okafor", "Silva", "Müller", "Tanaka", "Patel", "Larsen", "Rossi", "Haddad", "Novak"];
const TEAMS = ["Design", "Engineering", "Marketing", "Sales", "Support"];
const CITIES = ["Amsterdam", "Lagos", "Lisbon", "Berlin", "Osaka", "Mumbai"];
const STATUSES = ["active", "active", "active", "invited", "blocked"] as const;
const two = (n: number) => String(n).padStart(2, "0");

export function makePeople(count: number): Person[] {
  return Array.from({ length: count }, (_, i) => {
    const first = FIRST[i % FIRST.length]!;
    const last = LAST[(i * 7) % LAST.length]!;
    return {
      id: `${i + 1}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${i}@example.com`.toLowerCase(),
      team: TEAMS[(i * 3) % TEAMS.length]!,
      city: CITIES[(i * 5) % CITIES.length]!,
      status: STATUSES[(i * 2) % STATUSES.length]!,
      salary: 38_000 + ((i * 7919) % 60) * 1000,
      started: `20${15 + (i % 11)}-${two((i % 12) + 1)}-${two((i % 28) + 1)}`,
    };
  });
}

export const people = makePeople(57);

const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const toEuro = (value: number) => euro.format(value);
