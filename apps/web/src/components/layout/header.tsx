import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { getCategories } from "@/lib/catalog/data";
import { isSignedIn } from "@/lib/auth/user";
import { ACCOUNT, COMING_SOON, SIGN_IN, getMainLinks, type NavLink } from "@/lib/navigation";
import { MobileMenu } from "./mobile-menu";
import { SearchForm } from "./search-form";

interface UserLink extends NavLink {
  icon: IconName;
  onMobile: boolean;
}

export async function Header() {
  const [categories, signedIn] = await Promise.all([getCategories(), isSignedIn()]);
  const links = getMainLinks(categories);
  const account = signedIn
    ? { label: "Můj účet", href: ACCOUNT }
    : { label: "Přihlásit se", href: SIGN_IN };
  const userLinks: UserLink[] = [
    { label: "Oblíbené", href: COMING_SOON, icon: "heart", onMobile: true },
    { ...account, icon: "user", onMobile: false },
    { label: "Košík (0)", href: COMING_SOON, icon: "bag", onMobile: true },
  ];
  return (
    <header>
      <p className="on-dark px-gutter py-2 text-center text-small font-medium">
        Doprava zdarma nad 1&nbsp;500&nbsp;Kč
        <span className="max-lg:hidden"> · Každý kus vyrobil člověk, ne stroj</span>
      </p>
      <div className="border-b border-line">
        <div className="page-container grid min-h-14.5 grid-cols-[1fr_auto_1fr] items-center gap-4 lg:min-h-23">
          <MobileMenu
            links={links}
            account={account}
            className="-ml-2.5 justify-self-start lg:hidden"
          />
          <SearchForm className="w-full max-w-90 max-lg:hidden" />
          <Link href="/" aria-label="ByHand, úvodní stránka" className="rounded-checkbox">
            <Logo />
          </Link>
          <ul className="-mr-2.5 flex justify-self-end lg:mr-0 lg:gap-7">
            {userLinks.map(({ label, href, icon, onMobile }) => (
              <li key={label} className={onMobile ? undefined : "max-lg:hidden"}>
                <Link
                  href={href}
                  className="flex min-h-11 min-w-11 items-center justify-center gap-2 text-small underline-offset-4 hovered:underline"
                >
                  <Icon name={icon} size={20} className="shrink-0" />
                  <span className="whitespace-nowrap max-lg:sr-only">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SearchForm className="page-container pt-3.5 lg:hidden" />
      <nav aria-label="Hlavní navigace" className="border-b border-line max-lg:hidden">
        <ul className="page-container flex justify-center gap-7 xl:gap-11">
          {links.map(({ label, href }) => (
            <li key={label}>
              <Link
                href={href}
                className="flex min-h-12.5 items-center type-label font-medium whitespace-nowrap underline-offset-8 hovered:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
