import { APP_NAME, footerText } from "@/lib/app-info";

type SiteFooterProps = {
  appName?: string;
  year?: number;
};

export function SiteFooter({
  appName = APP_NAME,
  year = new Date().getFullYear(),
}: SiteFooterProps) {
  return (
    <footer>
      <p>{footerText(appName, year)}</p>
    </footer>
  );
}
