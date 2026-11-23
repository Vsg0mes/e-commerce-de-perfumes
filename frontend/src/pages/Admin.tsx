import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import {
  Upload,
  Image as ImageIcon,
  X,
  PlusCircle,
  Plus,
  Minus,
  Pencil,
  CheckCircle2,
  AlertCircle,
  Search,
  Power,
  Package,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { AdminOrders } from '../components/admin/AdminOrders';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminBrandsCategories, type CatalogEntity } from '../components/admin/AdminBrandsCategories';
import { AdminCustomers } from '../components/admin/AdminCustomers';
import { AdminCoupons } from '../components/admin/AdminCoupons';
import { formatBRL, type Pagination } from '../lib/orderStatus';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  promotionalPrice: '',
  stock: '',
  brandId: '',
  categoryId: '',
  gender: 'Unissex',
  olfactoryFamily: '',
  concentration: 'Eau de Parfum',
  volume: '100ml',
  imageUrl: '',
};

interface ProductItem {
  id: string;
  name: string;
  description?: string;
  price: number | string;
  promotionalPrice?: number | string | null;
  stock: number;
  image?: string | null;
  isActive: boolean;
  gender?: string | null;
  olfactoryFamily?: string | null;
  concentration?: string | null;
  volume?: string | null;
  brandId: string;
  categoryId: string;
  brand?: { id: string; name: string };
  category?: { id: string; name: string };
}

type FormState = typeof emptyForm;

interface ProductFieldsProps {
  data: FormState;
  setData: (d: FormState) => void;
  brands: CatalogEntity[];
  categories: CatalogEntity[];
  preview: string | null;
  setPreview: (p: string | null) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  onUrlTyped: () => void;
}

const inputClass =
  'w-full px-4 py-2.5 border border-[#27272a] bg-[#080808] text-gray-100 placeholder-gray-500 rounded-xl text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 transition-colors';
const labelClass = 'block text-xs uppercase tracking-wider font-medium text-gray-300 mb-1.5';

function ProductFields({
  data,
  setData,
  brands,
  categories,
  preview,
  setPreview,
  fileInputRef,
  onFileChange,
  onRemove,
  onUrlTyped,
}: ProductFieldsProps) {
  const [previewError, setPreviewError] = useState(false);
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className={labelClass}>Nome do Perfume *</label>
          <input
            required
            type="text"
            placeholder="Ex: Bleu de Chanel Eau de Parfum"
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Marca *</label>
          <select
            required
            value={data.brandId}
            onChange={(e) => setData({ ...data, brandId: e.target.value })}
            className={inputClass}
          >
            <option value="">Selecione uma marca...</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Categoria *</label>
          <select
            required
            value={data.categoryId}
            onChange={(e) => setData({ ...data, categoryId: e.target.value })}
            className={inputClass}
          >
            <option value="">Selecione uma categoria...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Descrição detalhada *</label>
        <textarea
          required
          rows={3}
          placeholder="Descreva as notas de topo, coração e fundo do perfume..."
          value={data.description}
          onChange={(e) => setData({ ...data, description: e.target.value })}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <label className={labelClass}>Preço (R$) *</label>
          <input
            required
            type="number"
            step="0.01"
            min="0"
            placeholder="299.90"
            value={data.price}
            onChange={(e) => setData({ ...data, price: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Preço Promocional (R$)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Opcional"
            value={data.promotionalPrice}
            onChange={(e) => setData({ ...data, promotionalPrice: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Estoque *</label>
          <input
            required
            type="number"
            min="0"
            placeholder="10"
            value={data.stock}
            onChange={(e) => setData({ ...data, stock: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div>
          <label className={labelClass}>Gênero</label>
          <select
            value={data.gender}
            onChange={(e) => setData({ ...data, gender: e.target.value })}
            className={inputClass}
          >
            <option value="Masculino">Masculino</option>
            <option value="Feminino">Feminino</option>
            <option value="Unissex">Unissex</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Família Olfativa</label>
          <input
            type="text"
            placeholder="Ex: Amadeirado Aromático"
            value={data.olfactoryFamily}
            onChange={(e) => setData({ ...data, olfactoryFamily: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Concentração</label>
          <select
            value={data.concentration}
            onChange={(e) => setData({ ...data, concentration: e.target.value })}
            className={inputClass}
          >
            <option value="Eau de Parfum">Eau de Parfum (EDP)</option>
            <option value="Eau de Toilette">Eau de Toilette (EDT)</option>
            <option value="Parfum">Parfum</option>
            <option value="Eau de Cologne">Eau de Cologne</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Volume</label>
          <input
            type="text"
            placeholder="Ex: 100ml"
            value={data.volume}
            onChange={(e) => setData({ ...data, volume: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Foto do Produto</label>

        <div className="space-y-4">
          {!preview ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#27272a] rounded-xl p-6 text-center cursor-pointer hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all group"
            >
              <div className="mx-auto w-12 h-12 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/25 text-[#D4AF37] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Upload size={22} />
              </div>
              <p className="text-sm font-medium text-gray-200">
                Clique para fazer upload da foto
              </p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG ou WEBP até 5MB</p>
            </div>
          ) : (
            <div className="relative inline-block border border-[#27272a] rounded-xl p-2 bg-[#080808]">
              <img
                src={preview}
                alt="Preview"
                referrerPolicy="no-referrer"
                onError={() => setPreviewError(true)}
                onLoad={() => setPreviewError(false)}
                className="w-40 h-40 object-cover rounded-lg shadow-sm"
              />
              <button
                type="button"
                onClick={onRemove}
                className="absolute -top-2 -right-2 p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 shadow-md transition-colors"
                title="Remover imagem"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {preview && previewError && (
            <p className="text-xs text-red-400">
              Não foi possível carregar esta imagem. Use o link direto da imagem (.jpg, .png, .webp) ou envie o arquivo.
            </p>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onFileChange}
            className="hidden"
          />

          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
              ou insira a URL da imagem
            </p>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <ImageIcon size={18} />
              </div>
              <input
                type="text"
                placeholder="https://exemplo.com/imagem-perfume.jpg"
                value={data.imageUrl}
                onChange={(e) => {
                  setData({ ...data, imageUrl: e.target.value });
                  onUrlTyped();
                  setPreview(e.target.value || null);
                }}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

interface AccordionProps {
  title: string;
  icon: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function Accordion({ title, icon, open, onToggle, children }: AccordionProps) {
  return (
    <div className="bg-[#121214] shadow-sm rounded-2xl border border-[#27272a] mb-6 overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-8 py-5 text-left hover:bg-[#18181b] transition-colors"
      >
        <span className="text-xl font-serif font-semibold text-white flex items-center gap-2.5">
          {icon}
          {title}
        </span>
        <span className="text-[#D4AF37]">
          {open ? <Minus size={24} /> : <Plus size={24} />}
        </span>
      </button>
      {open && <div className="px-8 pb-8 pt-2 border-t border-[#1f1f23]">{children}</div>}
    </div>
  );
}

type AdminTab = 'dashboard' | 'products' | 'catalog' | 'coupons' | 'orders' | 'customers';

export function Admin() {
  const { token, user } = useAuthStore();
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3333/api';

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [ordersManualReviewOnly, setOrdersManualReviewOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [brands, setBrands] = useState<CatalogEntity[]>([]);
  const [categories, setCategories] = useState<CatalogEntity[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const editSectionRef = useRef<HTMLDivElement>(null);

  // Estado da tabela paginada de produtos no Admin
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [prodPagination, setProdPagination] = useState<Pagination | null>(null);
  const [prodPage, setProdPage] = useState(1);
  const [prodSearch, setProdSearch] = useState('');
  const [prodQuery, setProdQuery] = useState('');
  const [filterBrandId, setFilterBrandId] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [filterActive, setFilterActive] = useState<'' | 'true' | 'false'>('');
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [prodLoading, setProdLoading] = useState(false);
  const [prodError, setProdError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [selectedProductId, setSelectedProductId] = useState('');
  const [editData, setEditData] = useState(emptyForm);
  const [editLoading, setEditLoading] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setProdQuery(prodSearch.trim());
      setProdPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [prodSearch]);

  const fetchOptions = useCallback(async () => {
    try {
      const [brandsRes, catRes] = await Promise.all([
        axios.get(`${apiBase}/products/brands`),
        axios.get(`${apiBase}/products/categories`),
      ]);
      if (brandsRes.data.success) setBrands(brandsRes.data.data);
      if (catRes.data.success) setCategories(catRes.data.data);
    } catch (err) {
      console.error('Erro ao carregar marcas/categorias', err);
    }
  }, [apiBase]);

  const fetchAdminProducts = useCallback(async () => {
    if (!token) return;
    setProdLoading(true);
    setProdError(null);
    try {
      const res = await axios.get(`${apiBase}/products/admin`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: prodPage,
          limit: 10,
          ...(prodQuery ? { search: prodQuery } : {}),
          ...(filterBrandId ? { brandId: filterBrandId } : {}),
          ...(filterCategoryId ? { categoryId: filterCategoryId } : {}),
          ...(filterActive ? { isActive: filterActive } : {}),
          ...(filterLowStock ? { lowStock: 'true', lowStockThreshold: 5 } : {}),
        },
      });
      setProducts(res.data.data);
      setProdPagination(res.data.pagination);
    } catch (err) {
      setProdError(
        (axios.isAxiosError(err) && err.response?.data?.message) ||
          'Erro ao carregar lista de produtos.'
      );
    } finally {
      setProdLoading(false);
    }
  }, [
    apiBase,
    token,
    prodPage,
    prodQuery,
    filterBrandId,
    filterCategoryId,
    filterActive,
    filterLowStock,
  ]);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  useEffect(() => {
    fetchAdminProducts();
  }, [fetchAdminProducts]);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(t);
  }, [message]);

  const handleOpenProductEdit = (p: ProductItem) => {
    setSelectedProductId(p.id);
    setEditImageFile(null);
    if (editFileInputRef.current) editFileInputRef.current.value = '';
    setEditData({
      name: p.name,
      description: p.description ?? '',
      price: String(p.price),
      promotionalPrice: p.promotionalPrice != null ? String(p.promotionalPrice) : '',
      stock: String(p.stock),
      brandId: p.brandId,
      categoryId: p.categoryId,
      gender: p.gender ?? 'Unissex',
      olfactoryFamily: p.olfactoryFamily ?? '',
      concentration: p.concentration ?? 'Eau de Parfum',
      volume: p.volume ?? '100ml',
      imageUrl: p.image ?? '',
    });
    setEditPreview(p.image ?? null);
    setIsEditOpen(true);
    setTimeout(() => {
      editSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleToggleProductActive = async (p: ProductItem) => {
    if (togglingId === p.id) return;
    setTogglingId(p.id);
    try {
      const res = await axios.patch(
        `${apiBase}/products/${p.id}/active`,
        { isActive: !p.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data.data as ProductItem;
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setMessage({
        type: 'success',
        text: res.data?.message || (updated.isActive ? 'Produto reativado!' : 'Produto desativado!'),
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          (axios.isAxiosError(err) && err.response?.data?.message) ||
          'Erro ao alterar status do produto.',
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setEditPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeEditImage = () => {
    setEditImageFile(null);
    setEditPreview(null);
    setEditData({ ...editData, imageUrl: '' });
    if (editFileInputRef.current) editFileInputRef.current.value = '';
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;
    setEditLoading(true);
    setMessage(null);
    try {
      const d = editData;
      const currentProduct = products.find((x) => x.id === selectedProductId);
      const submitData = new FormData();
      submitData.append('name', d.name);
      submitData.append('description', d.description);
      submitData.append('price', d.price);
      submitData.append('promotionalPrice', d.promotionalPrice || '');
      submitData.append('stock', d.stock);
      submitData.append('brandId', d.brandId);
      submitData.append('categoryId', d.categoryId);
      submitData.append('gender', d.gender);
      submitData.append('olfactoryFamily', d.olfactoryFamily);
      submitData.append('concentration', d.concentration);
      submitData.append('volume', d.volume);
      if (editImageFile) submitData.append('image', editImageFile);
      else if (d.imageUrl && d.imageUrl !== currentProduct?.image) submitData.append('image', d.imageUrl);

      const res = await axios.put(`${apiBase}/products/${selectedProductId}`, submitData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updated = res.data.data as ProductItem;
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditImageFile(null);
      setEditData((prev) => ({ ...prev, imageUrl: updated.image ?? '' }));
      setEditPreview(updated.image ?? null);
      setMessage({ type: 'success', text: 'Produto atualizado com sucesso!' });
    } catch (error: any) {
      console.error(error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao atualizar produto.',
      });
    } finally {
      setEditLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearFile = () => {
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const clearEditFile = () => {
    setEditImageFile(null);
    if (editFileInputRef.current) editFileInputRef.current.value = '';
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFormData({ ...formData, imageUrl: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const submitData = new FormData();

      submitData.append('name', formData.name);
      submitData.append('description', formData.description);
      submitData.append('price', formData.price);
      if (formData.promotionalPrice) submitData.append('promotionalPrice', formData.promotionalPrice);
      submitData.append('stock', formData.stock);
      submitData.append('brandId', formData.brandId);
      submitData.append('categoryId', formData.categoryId);
      if (formData.gender) submitData.append('gender', formData.gender);
      if (formData.olfactoryFamily) submitData.append('olfactoryFamily', formData.olfactoryFamily);
      if (formData.concentration) submitData.append('concentration', formData.concentration);
      if (formData.volume) submitData.append('volume', formData.volume);

      if (imageFile) {
        submitData.append('image', imageFile);
      } else if (formData.imageUrl) {
        submitData.append('image', formData.imageUrl);
      }

      await axios.post(`${apiBase}/products`, submitData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      setMessage({ type: 'success', text: 'Perfume cadastrado com sucesso!' });

      setFormData(emptyForm);
      removeImage();
      setIsCreateOpen(false);
      fetchAdminProducts();
      fetchOptions();
    } catch (error: any) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Erro ao cadastrar produto.';
      setMessage({ type: 'error', text: errMsg });
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-full mb-4">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-2xl font-serif font-bold text-white">Acesso Restrito</h2>
        <p className="text-gray-400 mt-2">
          Você precisa de permissão de administrador para acessar esta área.
        </p>
      </div>
    );
  }

  const tabs: Array<[AdminTab, string]> = [
    ['dashboard', 'Resumo'],
    ['products', 'Produtos'],
    ['catalog', 'Marcas e Categorias'],
    ['coupons', 'Cupons'],
    ['orders', 'Pedidos'],
    ['customers', 'Clientes'],
  ];

  const filterSelectClass =
    'px-3.5 py-2 border border-[#27272a] bg-[#080808] text-gray-100 placeholder-gray-500 rounded-xl text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 transition-colors';

  return (
    <div className="bg-[#080808] text-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-[#1f1f23]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#D4AF37]/25 bg-[#121214]/80 mb-3">
              <Sparkles size={12} className="text-[#D4AF37]" />
              <span className="text-[10px] uppercase tracking-[0.28em] font-cinzel text-[#D4AF37] font-semibold">
                Gestão Memorare
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-light text-white tracking-tight">
              Painel <span className="italic text-gold-gradient font-normal">Administrativo</span>
            </h1>
            <p className="text-sm text-gray-400 mt-1 font-light">
              Gerencie catálogo, estoque, pedidos e clientes da loja
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider font-cinzel font-semibold bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
            Admin Logado
          </span>
        </div>

        {message && (
          <div
            role="alert"
            className={`fixed top-24 right-6 z-50 max-w-sm shadow-xl p-4 rounded-xl flex items-center gap-3 backdrop-blur-md ${
              message.type === 'success'
                ? 'bg-[#121214]/95 text-emerald-300 border border-emerald-500/40'
                : 'bg-[#121214]/95 text-red-300 border border-red-500/40'
            }`}
          >
            {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <span className="text-sm font-medium">{message.text}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 mb-8" role="tablist">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => {
                if (key === 'orders') setOrdersManualReviewOnly(false);
                setTab(key);
              }}
              className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-cinzel transition-all duration-300 ${
                tab === key
                  ? 'bg-[#D4AF37] text-[#080808] font-semibold shadow-[0_0_20px_rgba(212,175,55,0.35)] border border-[#D4AF37]'
                  : 'bg-[#121214] text-gray-300 border border-[#27272a] hover:border-[#D4AF37]/50 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'dashboard' && (
          <AdminDashboard
            onOpenManualReviewOrders={() => {
              setOrdersManualReviewOnly(true);
              setTab('orders');
            }}
          />
        )}

        {tab === 'orders' && (
          <AdminOrders onMessage={setMessage} initialManualReviewOnly={ordersManualReviewOnly} />
        )}

        {tab === 'customers' && <AdminCustomers />}

        {tab === 'coupons' && <AdminCoupons onMessage={setMessage} />}

        {tab === 'catalog' && (
          <AdminBrandsCategories
            brands={brands}
            categories={categories}
            onRefresh={fetchOptions}
            onMessage={setMessage}
          />
        )}

        {tab === 'products' && (
          <div className="space-y-6">
            <Accordion
              title="Cadastrar Novo Produto"
              icon={<PlusCircle className="text-[#D4AF37]" size={24} />}
              open={isCreateOpen}
              onToggle={() => setIsCreateOpen((v) => !v)}
            >
              <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                <ProductFields
                  data={formData}
                  setData={setFormData}
                  brands={brands}
                  categories={categories}
                  preview={imagePreview}
                  setPreview={setImagePreview}
                  fileInputRef={fileInputRef}
                  onFileChange={handleImageChange}
                  onRemove={removeImage}
                  onUrlTyped={clearFile}
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-[#D4AF37] text-[#080808] font-semibold uppercase tracking-wider text-xs font-cinzel rounded-xl hover:bg-[#E5C358] shadow-[0_0_20px_rgba(212,175,55,0.25)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex justify-center items-center gap-2"
                >
                  {loading ? 'Cadastrando...' : 'Cadastrar Perfume'}
                </button>
              </form>
            </Accordion>

            {/* Filtros e tabela paginada de produtos */}
            <div className="bg-[#121214] shadow-sm rounded-2xl border border-[#27272a] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="text-lg font-serif font-semibold text-white">
                  Catálogo de Produtos
                </h2>
                <span className="text-xs text-gray-400">
                  Clique em um produto para editar seus dados
                </span>
              </div>

              <div className="flex flex-wrap gap-3 mb-5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Buscar por nome ou descrição..."
                    className={`${filterSelectClass} w-full pl-9`}
                  />
                </div>

                <select
                  value={filterBrandId}
                  onChange={(e) => {
                    setFilterBrandId(e.target.value);
                    setProdPage(1);
                  }}
                  className={filterSelectClass}
                  aria-label="Filtrar por marca"
                >
                  <option value="">Todas as marcas</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>

                <select
                  value={filterCategoryId}
                  onChange={(e) => {
                    setFilterCategoryId(e.target.value);
                    setProdPage(1);
                  }}
                  className={filterSelectClass}
                  aria-label="Filtrar por categoria"
                >
                  <option value="">Todas as categorias</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <select
                  value={filterActive}
                  onChange={(e) => {
                    setFilterActive(e.target.value as '' | 'true' | 'false');
                    setProdPage(1);
                  }}
                  className={filterSelectClass}
                  aria-label="Filtrar por status"
                >
                  <option value="">Ativos e inativos</option>
                  <option value="true">Somente ativos</option>
                  <option value="false">Somente inativos</option>
                </select>

                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#27272a] bg-[#080808] text-sm text-gray-300 cursor-pointer select-none hover:border-[#D4AF37]/50 transition-colors">
                  <input
                    type="checkbox"
                    checked={filterLowStock}
                    onChange={(e) => {
                      setFilterLowStock(e.target.checked);
                      setProdPage(1);
                    }}
                    className="rounded accent-[#D4AF37] focus:ring-[#D4AF37]"
                  />
                  <span>Estoque baixo (≤ 5)</span>
                </label>
              </div>

              {prodError && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-xl bg-red-950/30 border border-red-800/60 text-sm text-red-300 flex items-center justify-between"
                >
                  <span>{prodError}</span>
                  <button
                    onClick={fetchAdminProducts}
                    className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700"
                  >
                    Tentar novamente
                  </button>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#18181b] text-xs uppercase tracking-wider text-gray-400 border-b border-[#27272a]">
                    <tr>
                      <th className="px-4 py-3">Produto</th>
                      <th className="px-4 py-3">Marca / Categoria</th>
                      <th className="px-4 py-3 text-right">Preço</th>
                      <th className="px-4 py-3 text-center">Estoque</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#222226] text-gray-300">
                    {prodLoading && products.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                          Carregando produtos...
                        </td>
                      </tr>
                    )}
                    {!prodLoading && products.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                          Nenhum produto encontrado para os filtros selecionados.
                        </td>
                      </tr>
                    )}
                    {products.map((p) => {
                      const isSelected = selectedProductId === p.id && isEditOpen;
                      return (
                        <tr
                          key={p.id}
                          onClick={() => handleOpenProductEdit(p)}
                          className={`cursor-pointer transition-colors hover:bg-[#18181b] ${
                            isSelected ? 'bg-[#D4AF37]/10' : ''
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {p.image ? (
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="h-11 w-11 rounded-lg object-cover bg-[#18181b] border border-[#27272a] shrink-0"
                                />
                              ) : (
                                <div className="h-11 w-11 rounded-lg bg-[#18181b] border border-[#27272a] flex items-center justify-center text-gray-400 shrink-0">
                                  <Package size={18} />
                                </div>
                              )}
                              <div>
                                <div className="font-medium text-white">
                                  {p.name}
                                </div>
                                <div className="text-xs text-gray-400">
                                  {p.volume || '100ml'} · {p.concentration || 'EDP'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-gray-100">
                              {p.brand?.name || '—'}
                            </div>
                            <div className="text-xs text-gray-400">{p.category?.name || '—'}</div>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            {p.promotionalPrice ? (
                              <div>
                                <span className="font-semibold text-[#D4AF37]">
                                  {formatBRL(Number(p.promotionalPrice))}
                                </span>
                                <span className="block text-xs text-gray-500 line-through">
                                  {formatBRL(Number(p.price))}
                                </span>
                              </div>
                            ) : (
                              <span className="font-semibold text-white">
                                {formatBRL(Number(p.price))}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                p.stock === 0
                                  ? 'bg-red-950/60 text-red-300 border border-red-800/50'
                                  : p.stock <= 5
                                  ? 'bg-amber-950/60 text-amber-300 border border-amber-800/50'
                                  : 'bg-[#18181b] text-gray-200 border border-[#27272a]'
                              }`}
                            >
                              {p.stock} un.
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                p.isActive
                                  ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50'
                                  : 'bg-[#18181b] text-gray-400 border border-[#27272a]'
                              }`}
                            >
                              {p.isActive ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                          <td
                            className="px-4 py-3 text-right whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenProductEdit(p)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/30 hover:bg-[#D4AF37]/20 transition-colors"
                              >
                                <Pencil size={13} /> Editar
                              </button>
                              <button
                                type="button"
                                disabled={togglingId === p.id}
                                onClick={() => handleToggleProductActive(p)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                                  p.isActive
                                    ? 'text-amber-300 bg-amber-950/40 border border-amber-800/50 hover:bg-amber-900/50'
                                    : 'text-emerald-300 bg-emerald-950/40 border border-emerald-800/50 hover:bg-emerald-900/50'
                                }`}
                              >
                                <Power size={13} />
                                {p.isActive ? 'Desativar' : 'Reativar'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {prodPagination && prodPagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-gray-300">
                  <span>
                    {prodPagination.total} produtos · página {prodPagination.page} de{' '}
                    {prodPagination.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={prodPage <= 1}
                      onClick={() => setProdPage((p) => p - 1)}
                      className="px-3.5 py-1.5 rounded-xl border border-[#27272a] bg-[#080808] hover:border-[#D4AF37]/50 disabled:opacity-40 transition-colors"
                    >
                      Anterior
                    </button>
                    <button
                      disabled={prodPage >= prodPagination.totalPages}
                      onClick={() => setProdPage((p) => p + 1)}
                      className="px-3.5 py-1.5 rounded-xl border border-[#27272a] bg-[#080808] hover:border-[#D4AF37]/50 disabled:opacity-40 transition-colors"
                    >
                      Próxima
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div ref={editSectionRef}>
              {selectedProductId && (
                <Accordion
                  title={`Editar Produto: ${editData.name || ''}`}
                  icon={<Pencil className="text-[#D4AF37]" size={24} />}
                  open={isEditOpen}
                  onToggle={() => setIsEditOpen((v) => !v)}
                >
                  <form onSubmit={handleUpdate} className="space-y-6 pt-4">
                    <ProductFields
                      data={editData}
                      setData={setEditData}
                      brands={brands}
                      categories={categories}
                      preview={editPreview}
                      setPreview={setEditPreview}
                      fileInputRef={editFileInputRef}
                      onFileChange={handleEditImageChange}
                      onRemove={removeEditImage}
                      onUrlTyped={clearEditFile}
                    />
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={editLoading}
                        className="flex-1 py-3 px-4 bg-[#D4AF37] text-[#080808] font-semibold uppercase tracking-wider text-xs font-cinzel rounded-xl hover:bg-[#E5C358] shadow-[0_0_20px_rgba(212,175,55,0.25)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        {editLoading ? 'Salvando...' : 'Salvar Alterações'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditOpen(false);
                          setSelectedProductId('');
                        }}
                        className="py-3 px-6 rounded-xl border border-[#27272a] bg-[#080808] text-sm font-medium text-gray-300 hover:border-[#D4AF37]/50 hover:text-white transition-colors"
                      >
                        Fechar
                      </button>
                    </div>
                  </form>
                </Accordion>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
