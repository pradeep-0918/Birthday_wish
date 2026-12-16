export function TornPaperNote({
  text,
  className = '',
  rotate = '-2deg',
}: {
  text: string;
  className?: string;
  rotate?: string;
}) {
  return (
    <div
      style={{ transform: `rotate(${rotate})` }}
      className={`torn-note inline-block px-5 py-2.5 text-[#3B1020] ${className}`}
    >
      <p className="font-hand text-lg sm:text-xl leading-snug tracking-wide">{text}</p>
    </div>
  );
}
