import type { Metadata } from "next";
import { ENDPOINT_GROUPS } from "../all-content";
import { EndpointListing } from "../endpoint-listing";

export const metadata: Metadata = {
  title: "전체 API",
};

export default function AllEndpointsPage() {
  return <EndpointListing groups={ENDPOINT_GROUPS} />;
}
