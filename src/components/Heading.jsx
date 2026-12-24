export default function Heading({ children }) {
  return (
    <h2 className="heading">
      {children}
      <i aria-hidden="true">//</i>
    </h2>
  );
}
