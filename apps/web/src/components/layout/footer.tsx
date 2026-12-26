import Link from "next/link";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Logo } from "@/components/ui/logo";
import { getCategories } from "@/lib/catalog/data";
import { BECOME_SELLER, COMING_SOON, getCategoryLinks, type NavLink } from "@/lib/navigation";
import { NewsletterForm } from "./newsletter-form";

const comingSoon = (label: string): NavLink => ({ label, href: COMING_SOON });

const LEGAL_LINKS = ["Obchodní podmínky", "Ochrana osobních údajů", "Cookies"].map(comingSoon);

function FooterLinks({ links }: { links: NavLink[] }) {
  return (
    <ul>
      {links.map(({ label, href }) => (
        <li key={label}>
          <Link
            href={href}
            className="inline-flex min-h-11 items-center underline-offset-4 hovered:underline lg:min-h-8"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function Footer() {
  const columns = [
    { title: "Nakupujte", links: getCategoryLinks(await getCategories()) },
    {
      title: "Prodávejte",
      links: [
        { label: "Stát se prodejcem", href: BECOME_SELLER },
        ...["Pravidla pro prodejce", "Poplatky a provize"].map(comingSoon),
      ],
    },
    { title: "Pomoc", links: ["Doprava a platba", "Vrácení zboží", "Kontakt"].map(comingSoon) },
  ];
  return (
    <footer className="mx-auto w-full max-w-page px-footer-edge pt-12 pb-footer-edge lg:pt-20">
      <div className="on-dark rounded-block px-block-pad pt-8 pb-6 lg:pt-15 lg:pb-8">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo size="footer" />
            <p className="mt-2 text-on-dark-muted lg:hidden">
              Ručně vyrobené výrobky z přírodních materiálů.
            </p>
            <div className="max-lg:hidden">
              <p className="mt-3 mb-6 max-w-72 text-on-dark-muted">
                Online tržiště ručně vyráběných výrobků z&nbsp;přírodních materiálů.
              </p>
              <NewsletterForm />
            </div>
          </div>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title} className="max-lg:hidden">
              <p className="mt-2 mb-2.5 type-label text-on-dark-muted">{title}</p>
              <FooterLinks links={links} />
            </nav>
          ))}
          <Accordion onDark className="lg:hidden">
            {columns.map(({ title, links }) => (
              <AccordionItem key={title} title={title}>
                <FooterLinks links={links} />
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-small text-on-dark-muted max-lg:mt-4 lg:mt-12 lg:border-t lg:border-line-on-dark lg:pt-5">
          <p>© 2026 ByHand · byhand.cz</p>
          <ul className="flex flex-wrap gap-x-4">
            {LEGAL_LINKS.map(({ label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="inline-flex min-h-8 items-center underline-offset-4 hovered:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
