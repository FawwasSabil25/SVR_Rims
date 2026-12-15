export default function ErrorDisplay({ message }: { message: string }) {
  return (
    <div className="admin-message admin-message-error">
      {message}
    </div>
  );
}
