import { InstallBanner } from "@/components/InstallBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TabBar } from "@/components/TabBar";

// Phones and the installed app get the app shell: one column and the bottom
// tab bar. A wide browser window gets a site header and footer and a wider
// reading column, so the same pages work as a website.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <InstallBanner />
      <main className="mx-auto w-full max-w-md px-6 pt-4 pb-28 md:max-w-5xl md:pb-0 standalone:max-w-md standalone:pb-28">{children}</main>
      <SiteFooter />
      <TabBar />
    </>
  );
}
