import type { Metadata } from "next";
import { Suspense } from "react";
import AppLoading from "@components/app/app-loading";
import SearchRiderWatchContent from "@components/searchrider/searchrider-watch-content";

export const metadata: Metadata = {
  title: "Buscando rider",
  description: "Estamos buscando el rider disponible más cercano para tu pedido.",
};

type SearchRiderWatchPageProps = {
  searchParams: Promise<{ id?: string | string[] }>;
};

export default function SearchRiderWatchPage({
  searchParams,
}: SearchRiderWatchPageProps) {
  return (
    <Suspense fallback={<AppLoading />}>
      <SearchRiderWatchWithParams searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchRiderWatchWithParams({ searchParams }: SearchRiderWatchPageProps) {
  const { id } = await searchParams;
  const tripId = Array.isArray(id) ? id[0] : id;

  return <SearchRiderWatchContent tripId={tripId} />;
}
