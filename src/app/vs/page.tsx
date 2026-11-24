import VsClient from "@/components/VsClient";
import { DisplayAd } from "@/components/DisplayAd";

export const metadata = { title: "대학 투표" };

export default function VotingPage() {
  return (
    <>
      <VsClient />
      <DisplayAd />
    </>
  );
}
