import SmoothScroll from "@/components/smooth-scroll";
import LaundererCaseStudy from "@/components/case-study/launderer";
import { caseStudyMetadata } from "../metadata";

export const metadata = caseStudyMetadata("launderer");

export default function Page() {
  return (
    <SmoothScroll>
      <LaundererCaseStudy />
    </SmoothScroll>
  );
}
