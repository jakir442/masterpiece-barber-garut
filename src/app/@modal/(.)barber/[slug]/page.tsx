import BarberProfileModal from "@/components/public/barber-profile-modal";
import BarberDetailPage from "@/app/barber/[slug]/page";

interface InterceptedBarberPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    page?: string | string[];
  }>;
}

export default function InterceptedBarberPage({
  params,
  searchParams,
}: InterceptedBarberPageProps) {
  return (
    <BarberProfileModal>
      <BarberDetailPage params={params} searchParams={searchParams} />
    </BarberProfileModal>
  );
}
