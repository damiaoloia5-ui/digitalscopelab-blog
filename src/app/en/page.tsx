import { HomeView, buildHomeMetadata } from "@/features/pages/home";

export const metadata = buildHomeMetadata("en-US");

export default function EnHomePage() {
  return <HomeView locale="en-US" />;
}
