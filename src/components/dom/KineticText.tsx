/**
 * KineticText — renders text as individual letters for KineticLetters to
 * move (scroll ripple, cursor lift). Screen readers get the plain text.
 */
export default function KineticText({ text }: { text: string }) {
  return (
    <span data-kinetic-chars aria-label={text} role="text">
      {Array.from(text).map((ch, i) =>
        ch === " " ? (
          " "
        ) : (
          <span key={i} aria-hidden="true" className="kc inline-block will-change-transform">
            {ch}
          </span>
        )
      )}
    </span>
  );
}
