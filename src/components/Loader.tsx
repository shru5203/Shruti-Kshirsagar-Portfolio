interface LoaderProps {
  isGone: boolean;
}

export function Loader({ isGone }: LoaderProps) {
  return (
    <div className={isGone ? "loader gone" : "loader"} id="loader">
      <span />
    </div>
  );
}
