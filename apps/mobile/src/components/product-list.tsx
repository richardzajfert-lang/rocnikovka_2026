import type { Product } from "@marketplace/shared";
import type { ReactElement } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import type { Loaded } from "@/lib/use-load";
import { colors, spacing } from "@/theme/tokens";
import { AppText } from "./app-text";
import { LoadError, Loading } from "./load-state";
import { ProductCard } from "./product-card";

interface ProductListProps {
  loaded: Loaded<Product[]>;
  header: ReactElement;
}

/** Two columns of products with loading, error, empty state and pull to refresh. */
export function ProductList({ loaded, header }: ProductListProps) {
  const { data, failed, isRefreshing, refresh } = loaded;
  return (
    <FlatList
      data={data ?? []}
      numColumns={2}
      keyExtractor={(product) => product.slug}
      renderItem={({ item, index }) => (
        <View style={styles.cell}>
          <ProductCard product={item} tone={index} />
        </View>
      )}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.ink} />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          {header}
          {failed && <LoadError onRetry={refresh} isRetrying={isRefreshing} />}
        </View>
      }
      ListEmptyComponent={
        failed ? undefined : data === null ? (
          <Loading />
        ) : (
          <AppText color="ink-2" style={styles.empty}>
            Zatím tu nic není. První výrobky právě připravujeme.
          </AppText>
        )
      }
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  // Each cell has half of the gap on both sides, so the last odd product keeps its width.
  content: { paddingHorizontal: spacing.gutter - spacing.grid / 2, paddingBottom: 32 },
  cell: { width: "50%", paddingHorizontal: spacing.grid / 2, paddingBottom: 24 },
  header: { paddingHorizontal: spacing.grid / 2, paddingTop: 24, paddingBottom: 16 },
  empty: { paddingHorizontal: spacing.grid / 2 },
});
