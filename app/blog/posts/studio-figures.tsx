import Image from "next/image";
import styles from "./studio-figures.module.css";

type IllustrationProps = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

export function StudioIllustration({ src, alt, caption, width, height }: IllustrationProps) {
  return (
    <figure>
      <a href={src} aria-label={`View full-size illustration. ${alt}`}>
        <Image src={src} width={width} height={height} alt={alt} unoptimized />
      </a>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function StudioStats({ items }: { items: [string, string][] }) {
  return (
    <dl className={styles.stats}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
