import { LocalizedLanding, localizedLandingMetadata } from "@/components/LocalizedLanding";

export const metadata = localizedLandingMetadata("ja");

export default function JapaneseHomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <LocalizedLanding lang="ja" searchParams={searchParams} />;
}
