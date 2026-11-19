import { redirect } from "next/navigation";
import { demoProductPath } from "@/modules/catalog/application/get-demo-product";

export default function Home() {
  redirect(demoProductPath);
}
