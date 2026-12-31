import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Laptop,
  Pencil,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { adminApi } from '../lib/api';
import type {
  BusinessDivision,
  StoreOrderRecord,
  TechProduct,
  TechProductCategory,
} from '../types';

const IMAGE_PRESETS: Array<{ label: string; url: string }> = [
  { label: 'Phone · iPhone 16 Pro Max', url: '/images/catalog/phone-apple.jpg' },
  { label: 'Phone · iPhone 14 Pro (Deep Purple)', url: '/images/catalog/phone-iphone-14-pro.jpg' },
  { label: 'Phone · iPhone 12 Pro', url: '/images/catalog/phone-iphone-12.jpg' },
  { label: 'Phone · iPhone 11 (Red)', url: '/images/catalog/phone-iphone-11.jpg' },
  { label: 'Phone · Samsung Galaxy S24 Ultra', url: '/images/catalog/phone-samsung.jpg' },
  { label: 'Phone · Samsung Galaxy S22', url: '/images/catalog/phone-samsung-s22.jpg' },
  { label: 'Phone · Samsung Galaxy Z Fold', url: '/images/catalog/phone-samsung-fold.jpg' },
  { label: 'Phone · Google Pixel 9 Pro', url: '/images/catalog/phone-pixel.jpg' },
  { label: 'Phone · Google Pixel 7 Pro', url: '/images/catalog/phone-pixel-7.jpg' },
  { label: 'Phone · Xiaomi Redmi Note 15 5G', url: '/images/catalog/phone-xiaomi.jpg' },
  { label: 'Phone · Infinix Zero 40 5G', url: '/images/catalog/phone-infinix.jpg' },
  { label: 'Phone · Motorola Edge 30 Ultra', url: '/images/catalog/phone-motorola.jpg' },
  { label: 'Phone · Sony Xperia 1', url: '/images/catalog/phone-sony.jpg' },
  { label: 'Laptop · MacBook Pro 14" M3 Pro', url: '/images/catalog/laptop-apple.jpg' },
  { label: 'Laptop · MacBook Air 13" M2', url: '/images/catalog/laptop-macbook-air.jpg' },
  { label: 'Laptop · HP EliteBook 840 G10', url: '/images/catalog/laptop-hp.jpg' },
  { label: 'Laptop · HP Pavilion 15', url: '/images/catalog/laptop-hp-pavilion.jpg' },
  { label: 'Laptop · HP ProBook 640', url: '/images/catalog/laptop-hp-probook.jpg' },
  { label: 'Laptop · Dell XPS 15', url: '/images/catalog/laptop-dell.jpg' },
  { label: 'Laptop · Lenovo ThinkPad X1 Carbon', url: '/images/catalog/laptop-lenovo.jpg' },
  { label: 'Laptop · Lenovo ThinkBook 14s', url: '/images/catalog/laptop-thinkbook.jpg' },
  { label: 'Laptop · Asus ROG Zephyrus G14', url: '/images/catalog/laptop-asus.jpg' },
  { label: 'Laptop · Asus Vivobook S 15', url: '/images/catalog/laptop-asus-zenbook.jpg' },
  { label: 'Laptop · Microsoft Surface Pro', url: '/images/catalog/laptop-surface-pro.jpg' },
  { label: 'Accessory · Apple AirPods Pro 2', url: '/images/catalog/acc-earbuds.jpg' },
  { label: 'Accessory · Apple AirPods Max', url: '/images/catalog/acc-audio-buds.jpg' },
  { label: 'Accessory · Apple Watch Series 7', url: '/images/catalog/acc-smartwatch.jpg' },
  { label: 'Accessory · Samsung Galaxy Buds2 Pro', url: '/images/catalog/acc-galaxy-buds.jpg' },
  { label: 'Accessory · Sony WI-XB400 Headset', url: '/images/catalog/acc-headphones.jpg' },
  { label: 'Accessory · Wired In-Ear Earpieces', url: '/images/catalog/acc-wired-earpiece.jpg' },
  { label: 'Accessory · Multi-Port USB Wall Charger', url: '/images/catalog/acc-wall-charger.jpg' },
  { label: 'Accessory · Portable Fast Power Bank', url: '/images/catalog/acc-powerbank.jpg' },
  { label: 'Accessory · USB-C Fast Charging Cable', url: '/images/catalog/acc-charging-cable.jpg' },
  { label: 'Accessory · Samsung PRO Plus MicroSD', url: '/images/catalog/acc-memory-card.jpg' },
  { label: 'Appliance · Samsung QLED 8K 75" TV', url: '/images/catalog/elec-smart-tv.jpg' },
  { label: 'Appliance · HP LaserJet M140w Printer', url: '/images/catalog/elec-printer.jpg' },
  { label: 'Appliance · Asus TUF Gaming Router', url: '/images/catalog/elec-printers-network.jpg' },
  { label: 'Appliance · Starlink Dish Kit', url: '/images/catalog/elec-starlink.jpg' },
  { label: 'Appliance · Dell UltraSharp Monitor', url: '/images/catalog/elec-monitor.jpg' },
  { label: 'Appliance · Apple iMac 24" Desktop', url: '/images/catalog/elec-desktop.jpg' },
  { label: 'Appliance · InFocus IN34 Projector', url: '/images/catalog/elec-projector.jpg' },
  { label: 'Appliance · APC Back-UPS ES525', url: '/images/catalog/elec-ups.jpg' },
  { label: 'Appliance · Flatbed Document Scanner', url: '/images/catalog/elec-scanner.jpg' },
  { label: 'Appliance · Logitech MK240 Combo', url: '/images/catalog/elec-keyboard-mouse.jpg' },
  { label: 'Appliance · Sony PlayStation 5 (PS5)', url: '/images/catalog/elec-ps5.jpg' },
  { label: 'Appliance · Nintendo Switch Console', url: '/images/catalog/elec-switch.jpg' },
  { label: 'Appliance · Digital Microwave Oven', url: '/images/catalog/elec-microwave.jpg' },
  { label: 'Appliance · Split Inverter AC', url: '/images/catalog/elec-ac.jpg' },
];

const CATEGORY_LABELS: Record<TechProductCategory, string> = {
  PHONES: 'Smartphones',
  LAPTOPS: 'Laptops & Workstations',
  PHONE_ACCESSORIES: 'Phone Accessories',
  ELECTRONIC_APPLIANCES: 'Electronic Appliances',
};

export function TechStoreAdminPanel({
  businesses,
  onNotify,
}: {
  businesses: BusinessDivision[];
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [products, setProducts] = useState<TechProduct[]>([]);
  const [orders, setOrders] = useState<StoreOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState<'ALL' | TechProductCategory>('ALL');

  // Inline quick price editor drafts per product ID
  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { priceText: string; showPrice: boolean; stockStatus: TechProduct['stockStatus'] }>
  >({});

  // Create / Edit full product modal/form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TechProductCategory>('PHONES');
  const [brand, setBrand] = useState('Apple');
  const [modelNumber, setModelNumber] = useState('');
  const [condition, setCondition] = useState('Brand New');
  const [specsSummary, setSpecsSummary] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/catalog/phone-apple.jpg');
  const [priceText, setPriceText] = useState('');
  const [showPrice, setShowPrice] = useState(false);
  const [stockStatus, setStockStatus] = useState<TechProduct['stockStatus']>('IN_STOCK');
  const [warranty, setWarranty] = useState('Official Manufacturer Warranty');
  const [saving, setSaving] = useState(false);

  const hubOrigin = useMemo(() => {
    const raw = businesses.find((b) => b.slug === 'digital-tech-hub')?.websiteUrl?.trim() || '';
    if (raw) return raw.replace(/\/+$/, '');
    return 'http://localhost:5174';
  }, [businesses]);

  const resolveThumb = (url: string) => {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    return `${hubOrigin}${url.startsWith('/') ? url : `/${url}`}`;
  };

  const loadAll = useCallback(async () => {
    try {
      const [prods, ords] = await Promise.all([
        adminApi.listStoreProducts(),
        adminApi.listStoreOrders(),
      ]);
      setProducts(prods);
      setOrders(ords);
      const drafts: Record<
        string,
        { priceText: string; showPrice: boolean; stockStatus: TechProduct['stockStatus'] }
      > = {};
      for (const p of prods) {
        drafts[p.id] = {
          priceText: p.priceNgn ? String(p.priceNgn) : '',
          showPrice: p.showPrice,
          stockStatus: p.stockStatus,
        };
      }
      setPriceDrafts(drafts);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Unable to load Tech Store catalog',
        'err',
      );
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('PHONES');
    setBrand('Apple');
    setModelNumber('');
    setCondition('Brand New');
    setSpecsSummary('');
    setDescription('');
    setImageUrl('/images/catalog/phone-apple.jpg');
    setPriceText('');
    setShowPrice(false);
    setStockStatus('IN_STOCK');
    setWarranty('Official Manufacturer Warranty');
  };

  const startEdit = (p: TechProduct) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setBrand(p.brand);
    setModelNumber(p.modelNumber);
    setCondition(p.condition);
    setSpecsSummary(p.specsSummary);
    setDescription(p.description);
    setImageUrl(p.imageUrl);
    setPriceText(p.priceNgn ? String(p.priceNgn) : '');
    setShowPrice(p.showPrice);
    setStockStatus(p.stockStatus);
    setWarranty(p.warranty);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedPrice = priceText.trim()
        ? Math.max(0, Math.round(Number(priceText.replace(/,/g, ''))))
        : null;
      const payload = {
        name,
        category,
        brand,
        modelNumber,
        condition,
        specsSummary,
        description,
        imageUrl,
        priceNgn: parsedPrice && parsedPrice > 0 ? parsedPrice : null,
        showPrice: Boolean(showPrice && parsedPrice && parsedPrice > 0),
        stockStatus,
        warranty,
        active: true,
      };
      if (editingId) {
        await adminApi.updateStoreProduct(editingId, payload);
        onNotify('Device / product updated.');
      } else {
        await adminApi.createStoreProduct(payload);
        onNotify('New device added to Digital Tech Hub catalog.');
      }
      resetForm();
      await loadAll();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed', 'err');
    } finally {
      setSaving(false);
    }
  };

  const saveInlinePrice = async (id: string) => {
    const draft = priceDrafts[id];
    if (!draft) return;
    try {
      const num = draft.priceText.trim()
        ? Math.round(Number(draft.priceText.replace(/,/g, '')))
        : null;
      await adminApi.updateStoreProductPrice(id, {
        priceNgn: num && num > 0 ? num : null,
        showPrice: Boolean(draft.showPrice && num && num > 0),
        stockStatus: draft.stockStatus,
      });
      onNotify(
        draft.showPrice && num && num > 0
          ? `Confirmed price ₦${num.toLocaleString()} published live!`
          : 'Price table & stock status updated (price hidden until confirmed).',
      );
      await loadAll();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Price update failed', 'err');
    }
  };

  const deleteProduct = async (id: string) => {
    if (!window.confirm('Remove this product from the Digital Tech Hub catalog?')) {
      return;
    }
    try {
      await adminApi.deleteStoreProduct(id);
      onNotify('Product removed.');
      await loadAll();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed', 'err');
    }
  };

  const changeOrderStatus = async (
    orderId: string,
    next: StoreOrderRecord['orderStatus'],
  ) => {
    try {
      await adminApi.updateStoreOrderStatus(orderId, next);
      onNotify('Order status updated.');
      await loadAll();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Status update failed', 'err');
    }
  };

  const filteredProducts = products.filter(
    (p) => catFilter === 'ALL' || p.category === catFilter,
  );

  if (loading) {
    return <div className="admin-card">Loading Tech Store catalog &amp; orders...</div>;
  }

  return (
    <div className="admin-stack">
      <div className="admin-card ai-engine-banner">
        <div>
          <small className="ai-banner-kicker">PRICE TABLE SAFETY CONTROL</small>
          <h3>Phones, Laptops, Accessories &amp; Electronic Appliances</h3>
          <p className="muted-copy" style={{ marginBottom: 0 }}>
            All catalog prices start empty (<code>Price Confirmed on Request</code> on the website) so no unconfirmed prices appear publicly. Whenever you confirm a Naira price, enter it directly on the product row below and tick <b>Publish Price Live</b>.
          </p>
        </div>
        <span className="status-badge badge-gold">
          {products.filter((p) => p.showPrice && p.priceNgn).length}/{products.length} PRICES LIVE
        </span>
      </div>

      {/* Add / Edit Device Form */}
      <div className="admin-card">
        <div className="admin-card-head">
          <h3>
            {editingId ? (
              <>
                <Pencil size={16} /> Edit Device / Product
              </>
            ) : (
              <>
                <Plus size={16} /> Add Phone, Laptop, Accessory or Appliance
              </>
            )}
          </h3>
          {editingId && (
            <button type="button" className="filter-pill" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <form className="admin-form" onSubmit={(e) => void saveProduct(e)}>
          <div className="form-grid-2">
            <label>
              Category *
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TechProductCategory)}
              >
                <option value="PHONES">Smartphones (Phones)</option>
                <option value="LAPTOPS">Laptops &amp; Workstations</option>
                <option value="PHONE_ACCESSORIES">Phone Accessories</option>
                <option value="ELECTRONIC_APPLIANCES">Electronic Appliances</option>
              </select>
            </label>
            <label>
              Brand Name * (Groups devices automatically)
              <input
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Apple, Samsung, Google Pixel, HP, Dell, Lenovo..."
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              Product / Model Name *
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. iPhone 16 Pro Max"
              />
            </label>
            <label>
              Model Number (Optional)
              <input
                value={modelNumber}
                onChange={(e) => setModelNumber(e.target.value)}
                placeholder="e.g. A3296 / EliteBook 840 G10"
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              Condition
              <input
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="Brand New / UK Used Clean / Certified"
              />
            </label>
            <label>
              Stock Status
              <select
                value={stockStatus}
                onChange={(e) =>
                  setStockStatus(e.target.value as TechProduct['stockStatus'])
                }
              >
                <option value="IN_STOCK">IN_STOCK</option>
                <option value="LOW_STOCK">LOW_STOCK</option>
                <option value="PRE_ORDER">PRE_ORDER</option>
                <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
              </select>
            </label>
          </div>

          <label>
            Key Specs Summary (Storage, RAM, Processor, Display)
            <input
              value={specsSummary}
              onChange={(e) => setSpecsSummary(e.target.value)}
              placeholder="256GB · 16GB RAM · OLED 120Hz"
            />
          </label>

          <label>
            Product Description *
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Clear description for customers..."
            />
          </label>

          <div className="form-grid-2">
            <label>
              Choose Built-In Studio Photo Preset
              <select
                value={
                  IMAGE_PRESETS.some((p) => p.url === imageUrl) ? imageUrl : ''
                }
                onChange={(e) => {
                  if (e.target.value) setImageUrl(e.target.value);
                }}
              >
                <option value="">-- Custom Image URL below --</option>
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Image URL or Catalog Path
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/catalog/phone-apple.jpg or https://..."
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              Confirmed Price in Naira (₦) — Leave blank until confirmed
              <input
                type="number"
                min={0}
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="e.g. 950000 (blank = Price on Request)"
              />
            </label>
            <label>
              Warranty Info
              <input
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                placeholder="12 Months Official Warranty"
              />
            </label>
          </div>

          <label className="checkbox-inline-row">
            <input
              type="checkbox"
              checked={showPrice}
              onChange={(e) => setShowPrice(e.target.checked)}
            />
            <span>
              Publish Confirmed Price on Digital Tech Hub website (requires Price &gt; 0)
            </span>
          </label>

          <div>
            <button type="submit" className="btn-gold" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Save Product Changes'
                  : 'Add to Catalog'}
            </button>
          </div>
        </form>
      </div>

      {/* Quick Price Table & Catalog Inventory */}
      <div className="admin-card">
        <div className="admin-card-head">
          <h3>
            <Smartphone size={16} /> <Laptop size={16} /> Inventory &amp; Confirmed Price Table ({filteredProducts.length})
          </h3>
          <div className="filter-bar compact">
            {(['ALL', 'PHONES', 'LAPTOPS', 'PHONE_ACCESSORIES', 'ELECTRONIC_APPLIANCES'] as const).map(
              (c) => (
                <button
                  key={c}
                  type="button"
                  className={catFilter === c ? 'filter-pill active' : 'filter-pill'}
                  onClick={() => setCatFilter(c)}
                >
                  {c === 'ALL' ? 'ALL' : CATEGORY_LABELS[c]}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="admin-list">
          {filteredProducts.map((p) => {
            const draft = priceDrafts[p.id] || {
              priceText: p.priceNgn ? String(p.priceNgn) : '',
              showPrice: p.showPrice,
              stockStatus: p.stockStatus,
            };
            return (
              <div className="admin-list-row tech-store-row" key={p.id}>
                <div className="tech-store-left">
                  <img
                    className="tech-thumb-mini"
                    src={resolveThumb(p.imageUrl)}
                    alt={p.name}
                  />
                  <div>
                    <div className="row-head">
                      <span className="status-badge badge-gold">{p.brand}</span>
                      <b>{p.name}</b>
                      <span
                        className={
                          p.showPrice && p.priceNgn
                            ? 'status-badge badge-success'
                            : 'status-badge badge-muted'
                        }
                      >
                        {p.showPrice && p.priceNgn
                          ? `LIVE: ₦${p.priceNgn.toLocaleString()}`
                          : 'Price on Request'}
                      </span>
                    </div>
                    <small>
                      {CATEGORY_LABELS[p.category]} · {p.condition}
                      {p.modelNumber ? ` · ${p.modelNumber}` : ''}
                    </small>
                    <p style={{ marginTop: 4 }}>{p.specsSummary}</p>
                  </div>
                </div>

                <div className="tech-price-controls">
                  <input
                    type="number"
                    min={0}
                    className="price-inline-input"
                    value={draft.priceText}
                    onChange={(e) =>
                      setPriceDrafts((prev) => ({
                        ...prev,
                        [p.id]: { ...draft, priceText: e.target.value },
                      }))
                    }
                    placeholder="₦ Price"
                  />
                  <select
                    value={draft.stockStatus}
                    onChange={(e) =>
                      setPriceDrafts((prev) => ({
                        ...prev,
                        [p.id]: {
                          ...draft,
                          stockStatus: e.target.value as TechProduct['stockStatus'],
                        },
                      }))
                    }
                  >
                    <option value="IN_STOCK">IN_STOCK</option>
                    <option value="LOW_STOCK">LOW_STOCK</option>
                    <option value="PRE_ORDER">PRE_ORDER</option>
                    <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                  </select>
                  <label className="publish-price-check">
                    <input
                      type="checkbox"
                      checked={draft.showPrice}
                      onChange={(e) =>
                        setPriceDrafts((prev) => ({
                          ...prev,
                          [p.id]: { ...draft, showPrice: e.target.checked },
                        }))
                      }
                    />
                    <span>Publish</span>
                  </label>
                  <button
                    type="button"
                    className="btn-gold"
                    style={{ padding: '7px 12px', fontSize: 12 }}
                    onClick={() => void saveInlinePrice(p.id)}
                  >
                    <Check size={14} /> Save Price
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    title="Edit full product details"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => void deleteProduct(p.id)}
                    title="Delete product"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Store Cart & Paystack Orders */}
      <div className="admin-card">
        <div className="admin-card-head">
          <h3>
            <ShoppingBag size={16} /> Store Cart &amp; Paystack Orders ({orders.length})
          </h3>
        </div>
        {orders.length === 0 ? (
          <p className="muted-copy">No cart checkout orders submitted yet.</p>
        ) : (
          <div className="admin-list">
            {orders.map((ord) => {
              let parsedItems: Array<{
                brand: string;
                name: string;
                quantity: number;
                unitPriceNgn: number | null;
              }> = [];
              try {
                parsedItems = JSON.parse(ord.itemsJson);
              } catch {}
              return (
                <div className="admin-list-row" key={ord.id}>
                  <div style={{ flex: 1 }}>
                    <div className="row-head">
                      <span className="status-badge badge-gold">
                        {ord.orderReference}
                      </span>
                      <b>{ord.customerName}</b>
                      <span
                        className={
                          ord.paymentStatus === 'PAID'
                            ? 'status-badge badge-success'
                            : 'status-badge badge-muted'
                        }
                      >
                        {ord.paymentStatus}
                      </span>
                    </div>
                    <small>
                      {ord.customerEmail} · {ord.customerPhone}
                      {ord.deliveryAddress ? ` · ${ord.deliveryAddress}` : ''} ·{' '}
                      {new Date(ord.createdAt).toLocaleString()}
                    </small>
                    <p style={{ marginTop: 6 }}>
                      {parsedItems
                        .map(
                          (i) =>
                            `${i.quantity}x ${i.brand} ${i.name}${i.unitPriceNgn ? ` (₦${i.unitPriceNgn.toLocaleString()})` : ''}`,
                        )
                        .join(' | ')}
                      {ord.totalAmountNgn > 0 && (
                        <> — Total: ₦{ord.totalAmountNgn.toLocaleString()}</>
                      )}
                    </p>
                  </div>
                  <div className="inquiry-controls">
                    <select
                      value={ord.orderStatus}
                      onChange={(e) =>
                        void changeOrderStatus(
                          ord.id,
                          e.target.value as StoreOrderRecord['orderStatus'],
                        )
                      }
                    >
                      <option value="NEW">NEW</option>
                      <option value="PROCESSING">PROCESSING</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
