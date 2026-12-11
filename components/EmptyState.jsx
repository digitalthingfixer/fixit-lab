/**
 * What a page shows when there's nothing to show yet (no hero picked,
 * no world started), with a button to the right next step. Better than
 * silently bouncing the player somewhere else.
 */
import Link from "next/link";
import Moment from "@/components/Moment";
import PageHeading from "@/components/PageHeading";

export default function EmptyState({ title, message, linkHref, linkText }) {
  return (
    <section>
      <PageHeading>{title}</PageHeading>
      <Moment mood="thinking"><p>{message}</p></Moment>
      <Link className="button" href={linkHref}>{linkText}</Link>
    </section>
  );
}
