// app/(auth)/register/page.tsx

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import RegisterForm from "./RegisterForm";

export const metadata = { title: "Create Account — FocusPet" };

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/home");

  return (
    <div
      className="w-[375px] min-h-[740px] rounded-[46px] overflow-hidden relative flex flex-col"
      style={{
        background: "#F5F5F0",
        border: "2px solid #1e2133",
        boxShadow: "0 60px 120px rgba(0,0,0,.8)",
      }}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[124px] h-7 bg-[#0a0c14] rounded-b-[20px] z-10" />
      <RegisterForm />
    </div>
  );
}
