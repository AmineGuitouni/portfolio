import SmoothScroll from "@/components/smooth-scroll";
import DsCsaCaseStudy from "@/components/case-study/ds-csa";
import { caseStudyMetadata } from "../metadata";

export const metadata = caseStudyMetadata("yolo26n-ds-csa");

export default function Page() {
  return (
    <SmoothScroll>
      <DsCsaCaseStudy />
    </SmoothScroll>
  );
}
