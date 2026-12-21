export function Button(props: {
  text: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "left" | "right" | "ghost" | "link";
}) {
  return (
    <input
      className={props.variant ? `btn btn--${props.variant}` : "btn"}
      type="button"
      value={props.text}
      onClick={props.onClick}
      disabled={props.disabled}
    />
  );
}
