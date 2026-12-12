import Image from "next/image";

import SectionHeader from "./section-header";
import TestimonialVideoPlayer from "./testimonial-video-player";

// "Client Success Stories": the approved Entryphone quote and video. Used on the home page and on
// the Entryphone case study.
export default function FeaturedTestimonial() {
  return (
    <section className="w-full py-12 md:py-16 lg:py-20 px-4 sm:px-8 lg:px-[60px] xl:px-[133px] 2xl:px-[180px]">
      <SectionHeader
        prefix="Client"
        highlight="Success Stories"
        align="center"
      />
      <div className="max-w-5xl mx-auto rounded-[24px] lg:rounded-[32px] bg-gradient-to-br from-[#5530FA]/12 via-[#F51DA5]/8 to-[#6C9AE1]/12 p-2 sm:p-3 lg:p-4">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-center rounded-[20px] lg:rounded-[28px] bg-white px-6 py-8 sm:p-8 lg:p-10 shadow-[0_12px_40px_rgba(85,48,250,0.08)]">
          <div className="w-full lg:w-2/5">
            <div className="w-full max-w-xs mx-auto lg:mx-0">
              <TestimonialVideoPlayer
                src="/entryphone-testimonial.mp4"
                ariaLabel="Oliver Ashbee of the Entryphone Company shares his experience working with Protonest"
                name="Oliver Ashbee"
                company="Entryphone Company, UK"
              />
            </div>
          </div>

          <div className="w-full lg:w-1/2 flex flex-col justify-center gap-6">
            <div className="relative h-[48px] w-[140px]">
              <Image
                src="/protonest-client-entryphone.svg"
                alt="Entryphone logo"
                fill
                quality={85}
                sizes="140px"
                className="object-contain object-left"
              />
            </div>

            <blockquote>
              <p className="text-[15px] lg:text-[17px] font-normal font-poppins text-[#333333] leading-relaxed italic">
                &#8220;We&#8217;ve worked with Udara and the Protonest team on
                cloud and mobile-based access control and intercom projects.
                What stands out most is how easy they are to work with.
                They&#8217;re collaborative, flexible, and genuinely invested in
                the product and business goals.
                <br /> <br />
                Communication has been excellent, the work consistently strong,
                and they&#8217;ve become a trusted partner in our development
                process. I&#8217;m happy to recommend Udara and the Protonest
                team as reliable development partners.&#8221;
              </p>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}

