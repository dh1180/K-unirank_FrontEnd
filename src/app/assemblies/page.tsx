import { pageMetadata } from "@/lib/seo.mjs";
import { getFeed } from "@/lib/assemblies-server";
import AssemblyBoard from "./AssemblyBoard";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata(
  "전국 대학 학생총회·시국선언 현황",
  "조희대 대법원장 탄핵소추 관련 학생총회 일정과 의결 결과, 시국선언을 출처와 함께 확인하세요.",
  "/assemblies/",
);

export default async function AssembliesPage() {
  return <AssemblyBoard initial={await getFeed(true)} />;
}
