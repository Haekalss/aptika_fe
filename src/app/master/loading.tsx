import { WorkspacePageSkeleton } from "@/components/ui/Skeleton";

export default function MasterLoading() {
  return <WorkspacePageSkeleton kpiCount={0} tableColumns={5} />;
}
