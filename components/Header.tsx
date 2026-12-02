import Socials from "@/components/Socials";
import { site } from "@/lib/data";

const Header = () => {
  const [firstName, ...rest] = site.name.split(" ");

  return (
    <header className="absolute z-30 w-full flex items-center px-4 sm:px-8 xl:px-0 xl:h-22.5">
      <div className="container mx-auto">
        <div className="flex flex-row justify-between items-center gap-x-4 py-5 sm:py-8">
          <a href="#home" className="shrink-0 text-lg sm:text-[28px] leading-none tracking-tight" aria-label="Home">
            <span className="font-semibold">{firstName}</span>{" "}
            <span className="font-extralight">{rest.join(" ")}</span>
            <span className="text-accent font-bold">.</span>
          </a>

          <Socials compact />
        </div>
      </div>
    </header>
  );
};

export default Header;
