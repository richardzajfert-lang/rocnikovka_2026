import { Icon, type IconName } from "@/components/ui/icon";

interface Value {
  icon: IconName;
  title: string;
  text: string;
  /** Second sentence, left out on phones. */
  more?: string;
}

const VALUES: Value[] = [
  {
    icon: "hand",
    title: "Ručně vyrobeno",
    text: "Každý kus vzniká v dílně tvůrce, v malých sériích nebo jako originál.",
  },
  {
    icon: "leaf",
    title: "Přírodní materiály",
    text: "Len, dřevo, vlna, kůže, hlína a kovy.",
    more: "Bez zbytečných přísad a plastu.",
  },
  {
    icon: "shield",
    title: "Přímo od tvůrců",
    text: "Kupujete od lidí, kteří výrobek vytvořili.",
    more: "Každého prodejce osobně schvalujeme.",
  },
];

/** Three cards on wide screens, a list with check marks on phones. */
export function Values() {
  return (
    <section aria-labelledby="proc-byhand">
      <h2 id="proc-byhand" className="font-heading text-section font-medium lg:sr-only">
        Proč ByHand
      </h2>
      <ul className="max-lg:mt-5 max-lg:divide-y max-lg:divide-line max-lg:border-t max-lg:border-line lg:grid lg:grid-cols-3 lg:gap-6">
        {VALUES.map(({ icon, title, text, more }) => (
          <li
            key={title}
            className="flex gap-3 max-lg:py-3.5 lg:flex-col lg:gap-4 lg:rounded-card lg:border lg:border-line lg:p-8"
          >
            <Icon name="check" size={20} className="mt-0.5 shrink-0 lg:hidden" />
            <Icon name={icon} size={30} className="max-lg:hidden" />
            <div>
              <h3 className="font-bold lg:font-heading lg:text-subtitle lg:font-medium">{title}</h3>
              <p className="text-ink-2 max-lg:text-small lg:mt-3">
                {text}
                {more && <span className="max-lg:hidden"> {more}</span>}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
