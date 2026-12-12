import { TabBar } from "@/components/TabBar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="mx-auto w-full max-w-md px-5 pt-4 pb-28">{children}</main>
      <TabBar />
    </>
  );
}
