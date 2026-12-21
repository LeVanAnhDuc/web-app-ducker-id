// components
import CustomButton from "@/components/CustomButton";

// Network or server failure: nothing was spent, so checking again is safe.
const ResetLinkError = ({
  onRetry,
  isRetrying,
  labels
}: {
  onRetry: () => void;
  isRetrying: boolean;
  labels: { message: string; tryAgain: string };
}) => (
  <div className="space-y-4 py-8 text-center">
    <p role="alert" className="text-destructive text-sm">
      {labels.message}
    </p>
    <CustomButton variant="outline" onClick={onRetry} loading={isRetrying}>
      {labels.tryAgain}
    </CustomButton>
  </div>
);

export default ResetLinkError;
