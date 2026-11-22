import { LocalizedLanding, localizedLandingMetadata } from "@/components/LocalizedLanding";

export const metadata = localizedLandingMetadata("en");

export default function EnglishHomePage() {
  return <LocalizedLanding lang="en" />;
}
