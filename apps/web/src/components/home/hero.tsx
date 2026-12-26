import { BlackBlock } from "@/components/ui/black-block";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";

export function Hero() {
  return (
    <BlackBlock
      aria-labelledby="hero"
      // The text column is at least as wide as the longest heading line.
      className="grid items-center gap-6 lg:grid-cols-[minmax(max-content,1fr)_minmax(0,1fr)] lg:gap-12"
    >
      <div>
        <p className="type-label font-semibold text-on-dark-muted">Zimní výběr</p>
        <h1 id="hero" className="mt-3 font-heading text-hero font-medium lg:mt-9">
          Ručně vyrobeno.
          <br />
          Z&nbsp;přírodních
          <br />
          materiálů.
        </h1>
        <p className="mt-4 max-w-115 text-lead text-on-dark-muted lg:mt-6">
          <span className="lg:hidden">
            Šperky, dekorace, oblečení a&nbsp;umění od českých tvůrců.
          </span>
          <span className="max-lg:hidden">
            Objevte šperky, dekorace, oblečení a&nbsp;umění od českých tvůrců. Každý kus má svůj
            příběh a&nbsp;svého autora.
          </span>
        </p>
        <div className="mt-6 flex flex-wrap gap-3 lg:mt-7">
          <Button href="#kategorie" variant="on-dark">
            Prozkoumat výrobky
          </Button>
          <Button href="#tvurci" variant="on-dark-outline" className="max-lg:hidden">
            Poznat prodejce
          </Button>
        </div>
      </div>
      <Image
        path={null}
        alt="Hlavní fotka: ruce tvůrce při práci s hlínou"
        tone={4}
        caption
        sizes="(min-width: 1024px) 42vw, 90vw"
        className="aspect-[7/5] rounded-card lg:aspect-[10/9]"
      />
    </BlackBlock>
  );
}
