import { useState, useMemo, useRef, useEffect } from "react";
import Head from "next/head";
import { mapApiProduct } from "@/lib/products";
import { useGetProductsQuery } from "@/store/services/productsApi";
import { useGetCategoriesQuery } from "@/store/services/categoriesApi";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CollectionGrid from "@/components/CollectionGrid";
import ExperienceView from "@/components/ExperienceView";
import ProductDetailSheet from "@/components/ProductDetailSheet";
import CustomCursor from "@/components/CustomCursor";
import PageTransition from "@/components/PageTransition";
import BottomBar from "@/components/BottomBar";
import CategoryStrip from "@/components/CategoryStrip";
import useTextReveal from "@/hooks/useTextReveal";
import useImageMask from "@/hooks/useImageMask";
import { useRouter } from "next/router";

const GRID_LIMIT = 12;
const XP_LIMIT = 100;

export default function Home() {
  const router = useRouter();
  const [activeType, setActiveType] = useState(null);
  const [selectedParentIds, setSelectedParentIds] = useState([]);
  const [focusedParentId, setFocusedParentId] = useState(null);
  const [activeCategories, setActiveCategories] = useState([]);
  const [isXPView, setIsXPView] = useState(true);
  const [xpZoomLevel, setXpZoomLevel] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [focusedProduct, setFocusedProduct] = useState(null);
  const [sourceRect, setSourceRect] = useState(null);
  const [mounted, setMounted] = useState(false);
  const mainRef = useRef(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [allProducts, setAllProducts] = useState([]);
  const sentinelRef = useRef(null);
  const loadedFirstPage = useRef(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  // Handle ?focusSearch=1 from cross-page navigation
  useEffect(() => {
    if (router.query.focusSearch === "1") {
      setIsXPView(false);
      setSearchOpen(true);
      router.replace("/", undefined, { shallow: true });
    }
  }, [router.query.focusSearch]);

  useTextReveal(mainRef);
  useImageMask(mainRef);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset page and accumulated products when filters or search change
  useEffect(() => {
    loadedFirstPage.current = false;
    setPage(1);
    setAllProducts([]);
  }, [activeType, activeCategories, selectedParentIds, debouncedSearch]);

  const { data: categoriesData = [] } = useGetCategoriesQuery();
  const allCategories = Array.isArray(categoriesData) ? categoriesData.filter(c => c.isActive) : [];

  // Build category tree
  const parentCategories = allCategories.filter(c => !c.parent);
  const childrenMap = useMemo(() => {
    const map = {};
    allCategories.forEach(c => {
      if (c.parent) {
        const pid = typeof c.parent === 'object' ? c.parent._id : c.parent;
        if (!map[pid]) map[pid] = [];
        map[pid].push(c);
      }
    });
    return map;
  }, [allCategories]);

  // Compute category IDs to send as filter (multi-select)
  const categoryFilter = useMemo(() => {
    const ids = new Set();
    selectedParentIds.forEach(id => {
      // If this is the focused parent and specific children are selected, use those
      if (id === focusedParentId && activeCategories.length > 0) {
        activeCategories.forEach(cid => ids.add(cid));
      } else {
        const children = childrenMap[id] || [];
        if (children.length > 0) {
          children.forEach(c => ids.add(c._id));
        } else {
          ids.add(id);
        }
      }
    });
    return (ids);
  }, [selectedParentIds, focusedParentId, activeCategories, childrenMap]);

  const { data: response = {}, isFetching } = useGetProductsQuery({
    page,
    limit: isXPView ? XP_LIMIT : GRID_LIMIT,
    search: debouncedSearch,
    type: activeType || "",
    categories: Array.from(categoryFilter),
  });

  const apiProducts = response.data || [];
  const totalPages = response.totalPages || 1;
  const hasMore = !isXPView && page < totalPages;

  const products = useMemo(() => apiProducts.map(mapApiProduct), [apiProducts]);

  // Accumulate grid products when each page fetch completes
  useEffect(() => {
    if (isFetching || !response.data) return;
    const newProducts = response.data.map(mapApiProduct);
    setAllProducts(prev => {
      if (page === 1) {
        loadedFirstPage.current = true;
        return newProducts;
      }
      return [...prev, ...newProducts.filter(p => !prev.some(pp => pp._id === p._id))];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFetching]);

  // Infinite scroll: load next page when sentinel enters viewport
  useEffect(() => {
    if (isXPView) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetching && loadedFirstPage.current) {
          setPage(p => p + 1);
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isFetching, isXPView]);


  const handleParentSelect = (parentId) => {
    if (selectedParentIds.includes(parentId)) {
      const next = selectedParentIds.filter(id => id !== parentId);
      setSelectedParentIds(next);
      if (focusedParentId === parentId) {
        setFocusedParentId(null);
        setActiveCategories([]);
      }
    } else {
      setSelectedParentIds(prev => [...prev, parentId]);
      const children = childrenMap[parentId] || [];
      if (children.length > 0) setFocusedParentId(parentId);
    }
  };

  const handleChildSelect = (childId) => {
    if (childId === null) {
      setActiveCategories([]);
    } else {
      setActiveCategories(prev =>
        prev.includes(childId) ? prev.filter(id => id !== childId) : [...prev, childId]
      );
    }
  };

  const handleReset = () => { setActiveType(null); setActiveCategories([]); setSelectedParentIds([]); setFocusedParentId(null); setSearchInput(""); };



  const handleProductClick = (product, rect) => { setFocusedProduct(product); setSourceRect(rect); };
  const handleCloseDetail = () => { setFocusedProduct(null); setSourceRect(null); };

  return (
    <>
      <Head>
        <title>Petal Pulse — Fresh Flowers Delivered</title>
      </Head>

      <div className={`!bg-white page-wrapper${isXPView ? " screen-height" : ""}`}>
        <Navbar />
        <PageTransition />
        <CustomCursor />

        {mounted && (
          <ProductDetailSheet
            products={products}
            product={focusedProduct}
            sourceRect={sourceRect}
            onClose={handleCloseDetail}
          />
        )}

        {mounted && (
          <ExperienceView
            products={products}
            xpZoomLevel={xpZoomLevel}
            visible={isXPView}
            focusOpen={!!focusedProduct}
            onProductClick={handleProductClick}
          />
        )}

        {/* Grid view */}
        <div
          ref={mainRef}
          className="main-wrapper"
          style={{ display: isXPView ? "none" : "block" }}
        >
          <HeroSection
            searchQuery={searchInput}
            onSearchChange={setSearchInput}
            searchOpen={searchOpen}
            onSearchOpen={() => setSearchOpen(true)}
            onSearchClose={() => setSearchOpen(false)}
          />

          <CategoryStrip
            categories={parentCategories}
            childrenMap={childrenMap}
            selectedParentIds={selectedParentIds}
            focusedParentId={focusedParentId}
            activeCategories={activeCategories}
            onParentSelect={handleParentSelect}
            onChildSelect={handleChildSelect}
            onReset={handleReset}
          />

          <section className="section_collection">
            <div className="padding-global">
              <div className="w-layout-blockcontainer container-col-12 w-container">
                <div className="padding-bottom padding-128px">
                  <div
                    style={{
                      transform: `scale(${zoom})`,
                      transformOrigin: "top left",
                      transition: "transform 0.4s cubic-bezier(0.625, 0.05, 0, 1)",
                    }}
                  >
                    <CollectionGrid
                      products={allProducts}
                      onExplore={(p) => router.push(p.id)}
                      isLoading={isFetching && page === 1}
                    />
                  </div>

                  {/* Infinite scroll sentinel */}
                  <div ref={sentinelRef} style={{ height: 1 }} />
                  {isFetching && !isXPView && (
                    <div style={{ textAlign: "center", padding: "2rem 0", opacity: 0.5, fontFamily: "Manrope, sans-serif", fontSize: "0.85rem" }}>
                      Loading more…
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>


        {!focusedProduct && <BottomBar
          categories={parentCategories}
          childrenMap={childrenMap}
          selectedParentIds={selectedParentIds}
          focusedParentId={focusedParentId}
          activeCategories={activeCategories}
          onParentSelect={handleParentSelect}
          onChildSelect={handleChildSelect}
          onReset={handleReset}
          isXPView={isXPView}
          onToggleView={() => { setIsXPView((v) => !v); setFocusedProduct(null); }}
          showViewToggle={mounted && !focusedProduct}
          onSearchClick={() => { setIsXPView(false); setSearchOpen(true); }}
        />}
      </div>
    </>
  );
}
