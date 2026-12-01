import Image from 'next/image';

export function EditorialCover({
  src, locale, guide = false,
}: { src: string; locale: string; guide?: boolean }) {
  const caption = guide
    ? (locale === 'zh' ? '原创攻略插画' : 'Original guide illustration')
    : (locale === 'zh' ? '原创玩法示意' : 'Original gameplay illustration');
  return (
    <figure className="mt-4 w-full max-w-[15rem]" data-editorial-cover data-print-hide>
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
        <Image src={src} alt="" fill unoptimized className="object-cover" />
      </div>
      <figcaption className="mt-1 text-xs text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}

export function EditorialCardImage({ src }: { src: string }) {
  return (
    <div className="relative aspect-[16/9] overflow-hidden rounded-t-lg bg-muted">
      <Image src={src} alt="" fill unoptimized className="object-cover" />
    </div>
  );
}
