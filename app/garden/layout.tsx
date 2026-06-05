import { Sidebar } from "@/components/layout/Sidebar";
import { prisma } from "@/lib/prisma";

export default async function GardenLayout({ children }: { children: React.ReactNode }) {
  const profile = await prisma.gardenProfile.findFirst();
  return (
    <div className="flex min-h-screen">
      <Sidebar profile={profile} />
      <main className="lg:ml-64 flex-1 min-h-screen pt-14 lg:pt-0">{children}</main>
    </div>
  );
}
