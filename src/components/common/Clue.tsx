export function Clue(props: { label: string; clue: string }) {
  return (
    <div className="clue">
      <span>{props.label}</span>
      <strong>{props.clue}</strong>
    </div>
  );
}
