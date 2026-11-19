import Link from "next/link";
import { OwnerLogin } from "./owner-login";

export default function AccessPage() {
  return <main className="shell page-content"><Link href="/">Volver al catálogo</Link><h1>Acceso de propietarios</h1><OwnerLogin /></main>;
}
