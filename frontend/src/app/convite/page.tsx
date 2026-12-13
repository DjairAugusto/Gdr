import { InvitationScreen } from "./invitation-screen";

export default function InvitationPage({
  searchParams,
}: {
  searchParams: { token?: string; email?: string };
}) {
  return <InvitationScreen token={searchParams.token ?? ""} email={searchParams.email ?? ""} />;
}
