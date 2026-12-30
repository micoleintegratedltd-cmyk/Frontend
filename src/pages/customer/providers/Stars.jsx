/** "★★★★★" for a 1–5 review score. */
export default function Stars({ count }) {
  return (
    <span role="img" aria-label={`${count} out of 5 stars`} className="ml-1">
      {'★'.repeat(count) + '☆'.repeat(5 - count)}
    </span>
  );
}
