// Tarifas PROVISIONALES tomadas de TOMALOPE: el propietario debe confirmarlas antes de cobrar.
const FREE_FROM_CENTS = 18_000;
const FREE_DISTRICTS = ["los olivos", "independencia", "comas", "san martin de porres"];
const NEAR_DISTRICTS = ["villa maria del triunfo", "ventanilla", "san juan de miraflores", "san juan de lurigancho"];

const plain = (value: string) => value.normalize("NFD").replace(/\p{Mn}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();

/** `cents` es lo que se suma al total; fuera de Lima y Callao el envío se paga al recibir. */
export function shippingQuote(to: { department: string; province: string; district: string }, subtotalCents: number) {
  const [department, province, district] = [to.department, to.province, to.district].map(plain);
  if (department !== "lima" && department !== "callao") return { cents: 0, label: "Lo pagas al recibir (Shalom)" };
  const city = province === department;
  if (city && department === "lima" && FREE_DISTRICTS.includes(district) && subtotalCents >= FREE_FROM_CENTS) return { cents: 0, label: "Gratis" };
  if (city && NEAR_DISTRICTS.includes(district)) return { cents: 1_000, label: "Envío por Shalom" };
  return { cents: 1_500, label: "Envío regular" };
}
