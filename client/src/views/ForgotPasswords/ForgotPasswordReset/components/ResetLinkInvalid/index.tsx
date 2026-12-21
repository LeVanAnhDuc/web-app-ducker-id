// others
import { Link } from "@/i18n/navigation";
import CONSTANTS from "@/constants";

const { FORGOT_PASSWORD } = CONSTANTS.ROUTES;

const ResetLinkInvalid = ({
  email,
  labels
}: {
  email: string;
  labels: { message: string; requestNewLink: string };
}) => (
  <div className="space-y-4 py-8 text-center">
    <p role="alert" className="text-destructive text-sm">
      {labels.message}
    </p>
    <Link
      href={`${FORGOT_PASSWORD}?email=${encodeURIComponent(email)}`}
      className="text-primary text-sm transition-colors duration-200 hover:underline"
    >
      {labels.requestNewLink}
    </Link>
  </div>
);

export default ResetLinkInvalid;
