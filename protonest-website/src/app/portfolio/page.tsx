import { getPortfolio, getTestimonials } from "@/lib/cms-portfolio";
import PortfolioList from "./PortfolioList";

// Built on the server from the CMS and refreshed at most once a minute
export const revalidate = 60;

export default async function PortfolioPage() {
  const init = { next: { revalidate: 60 } };
  const [research, projects, testimonials] = await Promise.all([
    getPortfolio("research", init),
    getPortfolio("project", init),
    getTestimonials({}, init),
  ]);
  return <PortfolioList research={research} projects={projects} testimonials={testimonials} />;
}
