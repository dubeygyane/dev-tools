import { redirect } from "next/navigation";

// The clamp calculator is now served at the home page (/).
// This route permanently redirects there for backward compatibility.
export default function ClampCalculatorPage() {
  redirect("/");
}
