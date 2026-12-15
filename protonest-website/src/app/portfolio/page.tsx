import { getPortfolio } from "@/lib/cms-portfolio";
import PortfolioList from "./PortfolioList";

// Built on the server from the CMS and refreshed at most once a minute
export const revalidate = 60;

export default async function PortfolioPage() {
  const projects = await getPortfolio("project", { next: { revalidate: 60 } });
  return <PortfolioList projects={projects} />;
}
