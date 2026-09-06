import { AboutView, buildAboutMetadata } from "@/features/pages/about";

export const metadata = buildAboutMetadata("en-US");

export default function EnAboutPage() {
  return <AboutView locale="en-US" />;
}
