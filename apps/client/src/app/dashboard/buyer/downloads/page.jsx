// Buyer Dashboard: Downloads (/dashboard/buyer/downloads)
import DownloadsList from "@/components/buyer/DownloadsList";

export default function BuyerDownloadsPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Downloads</h2>
      <DownloadsList />
    </div>
  );
}
