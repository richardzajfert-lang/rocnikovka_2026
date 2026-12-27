import { getNewestProducts } from "@marketplace/shared/catalog-queries";
import { AppText } from "@/components/app-text";
import { ProductList } from "@/components/product-list";
import { getDb } from "@/lib/supabase";
import { useLoad } from "@/lib/use-load";

const NEWEST_COUNT = 12;

const loadNewest = async () => getNewestProducts(getDb(), NEWEST_COUNT);

export default function HomeScreen() {
  const loaded = useLoad(loadNewest);
  return (
    <ProductList
      loaded={loaded}
      header={
        <AppText variant="section" accessibilityRole="header">
          Novinky
        </AppText>
      }
    />
  );
}
