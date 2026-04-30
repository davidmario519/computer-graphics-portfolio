import type { Metadata } from "next";
import { PortfolioExperience } from "../components/PortfolioExperience";

export const metadata: Metadata = {
  title: "Computer Graphics Portfolio",
  description: "A minimal ASCII-inspired portfolio of p5.js sketches."
};

export default function EnglishHome() {
  return <PortfolioExperience lang="en" />;
}
