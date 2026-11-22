import { LocalizedLanding, localizedLandingMetadata } from "@/components/LocalizedLanding";

export const metadata = localizedLandingMetadata("en");

export default function EnglishHomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <LocalizedLanding lang="en" searchParams={searchParams} />;
}
