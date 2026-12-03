import type { Metadata } from "next";

import { portfolioMetadata } from "../../_components/PortfolioDetail";

type Props = {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params;
  return portfolioMetadata("research", slug);
}

export default function Layout({ children }: Props) {
  return children;
}
