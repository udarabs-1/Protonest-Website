import PortfolioDetail, { portfolioStaticParams } from "../../_components/PortfolioDetail";

// Built on the server from the CMS and refreshed at most once a minute
export const revalidate = 60;

export const generateStaticParams = () => portfolioStaticParams("research");

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PortfolioDetail kind="research" slug={slug} />;
}
