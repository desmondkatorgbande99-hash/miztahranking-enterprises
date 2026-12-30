import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Laptop,
  MessageCircle,
  MonitorSmartphone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { PageHero } from '../components/Layout';
import { GlowCard, Reveal } from '../components/MotionTech';
import { buildProductWhatsAppUrl } from '../components/CartDrawer';
import { hubApi } from '../lib/api';
import type { HubPath, ProductCategory, TechProduct } from '../types';

export const STORE_CATEGORIES: Array<{
  id: 'ALL' | ProductCategory;
  label: string;
  icon: typeof Smartphone;
}> = [
  { id: 'ALL', label: 'All Departments', icon: Sparkles },
  { id: 'PHONES', label: 'Smartphones', icon: Smartphone },
  { id: 'LAPTOPS', label: 'Laptops & Workstations', icon: Laptop },
  { id: 'PHONE_ACCESSORIES', label: 'Phone Accessories', icon: MonitorSmartphone },
  { id: 'ELECTRONIC_APPLIANCES', label: 'Electronic Appliances', icon: Tv },
];

const CATEGORY_TITLES: Record<ProductCategory, string> = {
  PHONES: 'Smartphones',
  LAPTOPS: 'Laptops & Workstations',
  PHONE_ACCESSORIES: 'Phone Accessories',
  ELECTRONIC_APPLIANCES: 'Electronic Appliances',
};

export function StorePage({
  products,
  initialCategory,
  initialBrand,
  onAddToCart,
  onOpenCart,
  onNavigate,
}: {
  products: TechProduct[];
  initialCategory?: 'ALL' | ProductCategory;
  initialBrand?: string;
  onAddToCart: (product: TechProduct) => void;
  onOpenCart: () => void;
  onNavigate: (path: HubPath, prefillSubject?: string) => void;
}) {
  const [category, setCategory] = useState<'ALL' | ProductCategory>(
    initialCategory || 'ALL',
  );
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand || 'ALL');
  const [search, setSearch] = useState('');
  const [activeProduct, setActiveProduct] = useState<TechProduct | null>(null);
  const [verifiedNotice, setVerifiedNotice] = useState('');

  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (initialBrand) setSelectedBrand(initialBrand);
  }, [initialBrand]);

  // Verify Paystack return URL if redirected back from checkout
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const ref = sp.get('reference') || sp.get('trxref');
    if (ref) {
      void hubApi
        .verifyStoreOrder(ref)
        .then((ord) => {
          setVerifiedNotice(
            ord.paymentStatus === 'PAID'
              ? `Payment verified for Order ${ord.orderReference} (₦${ord.totalAmountNgn.toLocaleString()}). Confirmation sent to your email!`
              : `Order ${ord.orderReference} status: ${ord.paymentStatus}.`,
          );
        })
        .catch(() => {});
    }
  }, []);

  const categoryFiltered = useMemo(() => {
    return products.filter((p) => category === 'ALL' || p.category === category);
  }, [products, category]);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    for (const p of categoryFiltered) {
      if (p.brand.trim()) set.add(p.brand.trim());
    }
    return Array.from(set);
  }, [categoryFiltered]);

  useEffect(() => {
    if (
      selectedBrand !== 'ALL' &&
      !availableBrands.some((b) => b.toLowerCase() === selectedBrand.toLowerCase())
    ) {
      setSelectedBrand('ALL');
    }
  }, [availableBrands, selectedBrand]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categoryFiltered.filter((p) => {
      if (
        selectedBrand !== 'ALL' &&
        p.brand.toLowerCase() !== selectedBrand.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.specsSummary.toLowerCase().includes(q) ||
        p.modelNumber.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [categoryFiltered, selectedBrand, search]);

  // Group strictly by Category + Brand so every brand displays cleanly in its own section
  const groupedSections = useMemo(() => {
    const groups = new Map<
      string,
      { key: string; brand: string; category: ProductCategory; items: TechProduct[] }
    >();
    for (const item of filtered) {
      const key = `${item.category}::${item.brand}`;
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          brand: item.brand,
          category: item.category,
          items: [],
        });
      }
      groups.get(key)!.items.push(item);
    }
    return Array.from(groups.values());
  }, [filtered]);

  return (
    <>
      <PageHero
        kicker="DIGITAL TECH HUB STOREFRONT"
        title={
          <>
            Smartphones, laptops
            <br />
            <em>&amp; electronics by brand.</em>
          </>
        }
        subtitle="Explore verified Apple iPhones, Samsung Galaxy, Google Pixel, Redmi, Tecno & Infinix smartphones, executive MacBook, HP, Dell, Lenovo & Asus laptops, plus accessories and electronics — with instant cart ordering, Paystack support, and WhatsApp concierge."
      />

      <section className="section-surface">
        <div className="container">
          {verifiedNotice && (
            <div className="form-alert success" style={{ marginBottom: 24 }}>
              <CheckCircle2 size={17} /> {verifiedNotice}
            </div>
          )}

          {/* Search & Cart Trigger */}
          <div className="store-toolbar">
            <div className="store-search-box">
              <Search size={17} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by brand, model, storage or spec (e.g. iPhone, HP, Samsung, Laptop, TV)..."
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <button type="button" className="btn-aurora" onClick={onOpenCart}>
              <ShoppingCart size={16} /> View Cart &amp; Checkout
            </button>
          </div>

          {/* Department Filter Tabs */}
          <div className="store-cat-tabs" role="tablist" aria-label="Product categories">
            {STORE_CATEGORIES.map((c) => {
              const Icon = c.icon;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={category === c.id ? 'store-cat-tab active' : 'store-cat-tab'}
                  onClick={() => {
                    setCategory(c.id);
                    setSelectedBrand('ALL');
                  }}
                >
                  <Icon size={15} /> {c.label}
                </button>
              );
            })}
          </div>

          {/* Brand Grouping Bar */}
          {availableBrands.length > 0 && (
            <div className="store-brand-bar">
              <span className="brand-bar-label">Filter by Brand:</span>
              <button
                type="button"
                className={selectedBrand === 'ALL' ? 'brand-pill active' : 'brand-pill'}
                onClick={() => setSelectedBrand('ALL')}
              >
                All Brands ({categoryFiltered.length})
              </button>
              {availableBrands.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  className={
                    selectedBrand.toLowerCase() === brand.toLowerCase()
                      ? 'brand-pill active'
                      : 'brand-pill'
                  }
                  onClick={() => setSelectedBrand(brand)}
                >
                  {brand}
                </button>
              ))}
            </div>
          )}

          {/* Brand-Grouped Catalog */}
          {groupedSections.length === 0 ? (
            <div className="empty-store-box">
              <h3>No matching devices found</h3>
              <p>
                Try clearing your search or selecting another brand tab, or send us a
                custom sourcing request directly.
              </p>
              <button
                type="button"
                className="btn-aurora"
                onClick={() => {
                  setCategory('ALL');
                  setSelectedBrand('ALL');
                  setSearch('');
                }}
              >
                Reset Catalog Filters
              </button>
            </div>
          ) : (
            <div className="brand-sections-stack">
              {groupedSections.map((group) => (
                <div className="brand-group-block" key={group.key}>
                  <Reveal className="brand-group-header">
                    <div>
                      <span className="card-kicker">
                        {CATEGORY_TITLES[group.category] || group.category}
                      </span>
                      <h2>{group.brand}</h2>
                    </div>
                    <span className="badge-aurora">
                      {group.items.length} {group.items.length === 1 ? 'Model' : 'Models'}
                    </span>
                  </Reveal>

                  <div className="cards-grid store-products-grid">
                    {group.items.map((product) => (
                      <GlowCard
                        key={product.id}
                        className="glow-card-visual product-card"
                        onClick={() => setActiveProduct(product)}
                      >
                        <div className="card-thumb product-thumb">
                          <img
                            src={product.imageUrl || '/images/svc-web.jpg'}
                            alt={`${product.brand} ${product.name}`}
                            loading="lazy"
                          />
                          <span className="thumb-badge">{product.brand}</span>
                          {product.stockStatus === 'LOW_STOCK' && (
                            <span className="stock-pill low">Limited Units</span>
                          )}
                        </div>

                        <div className="glow-card-body">
                          <div className="card-top" style={{ marginBottom: 10 }}>
                            <span className="card-kicker">{product.condition}</span>
                            {product.modelNumber && (
                              <small className="model-tag">{product.modelNumber}</small>
                            )}
                          </div>

                          <h3>{product.name}</h3>
                          <p className="product-specs-line">{product.specsSummary}</p>

                          <div className="product-price-bar">
                            {product.showPrice && product.priceNgn ? (
                              <strong className="price-confirmed">
                                ₦{product.priceNgn.toLocaleString()}
                              </strong>
                            ) : (
                              <span className="price-request-tag">
                                Confirmed Price on Request
                              </span>
                            )}
                          </div>

                          <div
                            className="product-card-actions"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className="btn-aurora btn-sm"
                              onClick={() => {
                                onAddToCart(product);
                                onOpenCart();
                              }}
                            >
                              <Plus size={14} /> Add to Cart
                            </button>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() =>
                                onNavigate(
                                  '/contact',
                                  `Device Order Enquiry: ${product.brand} ${product.name}`,
                                )
                              }
                            >
                              Enquire
                            </button>
                            <a
                              className="btn-whatsapp-icon"
                              href={buildProductWhatsAppUrl([
                                {
                                  brand: product.brand,
                                  name: product.name,
                                  priceNgn: product.showPrice ? product.priceNgn : null,
                                },
                              ])}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Order via WhatsApp"
                              aria-label={`Order ${product.name} on WhatsApp`}
                            >
                              <MessageCircle size={15} />
                            </a>
                          </div>
                        </div>
                      </GlowCard>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Product Specification Quick-View Modal */}
      <AnimatePresence>
        {activeProduct && (
          <div
            className="modal-backdrop"
            onClick={() => setActiveProduct(null)}
          >
            <motion.div
              className="product-modal"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setActiveProduct(null)}
                aria-label="Close specification sheet"
              >
                <X size={19} />
              </button>

              <div className="product-modal-grid">
                <div className="product-modal-media">
                  <img
                    src={activeProduct.imageUrl || '/images/svc-web.jpg'}
                    alt={`${activeProduct.brand} ${activeProduct.name}`}
                  />
                </div>

                <div className="product-modal-info">
                  <span className="section-kicker aurora-kicker">
                    {activeProduct.brand} · {CATEGORY_TITLES[activeProduct.category]}
                  </span>
                  <h2>{activeProduct.name}</h2>
                  <p className="modal-condition">
                    {activeProduct.condition}
                    {activeProduct.modelNumber ? ` · Model ${activeProduct.modelNumber}` : ''}
                  </p>

                  <div className="modal-price-panel">
                    {activeProduct.showPrice && activeProduct.priceNgn ? (
                      <strong>₦{activeProduct.priceNgn.toLocaleString()}</strong>
                    ) : (
                      <span>
                        Confirmed Price on Request (Enquire or Checkout for live daily Naira quote)
                      </span>
                    )}
                  </div>

                  <p className="modal-desc">{activeProduct.description}</p>

                  <div className="modal-specs-box">
                    <b>Key Specifications:</b>
                    <span>{activeProduct.specsSummary}</span>
                  </div>

                  {activeProduct.warranty && (
                    <div className="modal-warranty-line">
                      <ShieldCheck size={15} /> {activeProduct.warranty}
                    </div>
                  )}

                  <div className="modal-actions-stack">
                    <button
                      type="button"
                      className="btn-aurora"
                      onClick={() => {
                        onAddToCart(activeProduct);
                        setActiveProduct(null);
                        onOpenCart();
                      }}
                    >
                      <ShoppingCart size={15} /> Add to Cart &amp; Checkout
                    </button>

                    <button
                      type="button"
                      className="btn-outline-dark"
                      onClick={() => {
                        const subj = `Device Order Enquiry: ${activeProduct.brand} ${activeProduct.name}`;
                        setActiveProduct(null);
                        onNavigate('/contact', subj);
                      }}
                    >
                      <Send size={15} /> Request Price / Bulk Quote
                    </button>

                    <a
                      className="btn-whatsapp"
                      href={buildProductWhatsAppUrl([
                        {
                          brand: activeProduct.brand,
                          name: activeProduct.name,
                          priceNgn: activeProduct.showPrice
                            ? activeProduct.priceNgn
                            : null,
                        },
                      ])}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle size={15} /> Chat &amp; Order on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
