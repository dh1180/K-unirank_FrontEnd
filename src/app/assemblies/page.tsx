import { pageMetadata } from "@/lib/seo.mjs";
import { getFeed } from "@/lib/assemblies-server";
import { getRequestLocale } from "@/lib/seo-server";
import { assemblyText } from "@/lib/i18n-assembly.mjs";
import AssemblyBoard from "./AssemblyBoard";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const locale = await getRequestLocale();
  return pageMetadata(
    assemblyText("전국 대학 학생총회·시국선언 현황", locale),
    assemblyText("조희대 대법원장 탄핵소추 관련 학생총회 일정과 의결 결과, 시국선언을 출처와 함께 확인하세요.", locale),
    "/assemblies/", undefined, locale,
  );
}

export default async function AssembliesPage() {
  return <AssemblyBoard locale={await getRequestLocale()} initial={await getFeed(true)} />;
}
