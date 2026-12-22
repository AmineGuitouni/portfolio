import SmoothScroll from "@/components/smooth-scroll";
import MegaTelCaseStudy from "@/components/case-study/megatel";
import { caseStudyMetadata } from "../metadata";

export const metadata = caseStudyMetadata("megatel");

export default function Page() {
  return (
    <SmoothScroll>
      <MegaTelCaseStudy />
    </SmoothScroll>
  );
}
