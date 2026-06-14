import type { Route } from "./+types/home";
import Banner from "~/components/Banner";
import Categories from "~/components/Categories";
import HowItWorks from "~/components/HowItWorks";
import NavBar from "~/components/NavBar";


export function meta({ }: Route.MetaArgs) {
  return [
    { title: "POD Store" },
    { name: "description", content: "Welcome to PodStore!" },
  ];
}

export default function Home() {
  return (
    <header>
      <NavBar />
      <Banner />
      <Categories />
      <HowItWorks />
    </header>
  )
}
