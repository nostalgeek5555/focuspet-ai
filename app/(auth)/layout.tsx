// app/(auth)/layout.tsx
// Shared layout for login + register pages
// Centers the phone-frame card on desktop

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0a0c14] px-4 py-8">
      {children}
    </main>
  );
}
