import { WorkspacePageSkeleton } from "@/components/ui/Skeleton";

export default function AdminLoading() {
  return <WorkspacePageSkeleton kpiCount={0} tableColumns={5} />;
}
