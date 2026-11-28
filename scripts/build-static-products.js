import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const SITE_URL = process.env.SITE_URL || 'https://packnesia.vercel.app';

const distAssetsDir = path.join(rootDir, 'dist', 'assets');
const builtCssFile = fs.existsSync(distAssetsDir)
  ? fs.readdirSync(distAssetsDir).find((f) => f.startsWith('index-') && f.endsWith('.css'))
  : null;
const cssStylesheetTag = builtCssFile
  ? `<link rel="stylesheet" href="/assets/${builtCssFile}" />`
  : `<link rel="stylesheet" href="/src/index.css" />`;

// Import products data from file
const productsModulePath = path.join(rootDir, 'src', 'data', 'productsData.js');
const rawProductsFile = fs.readFileSync(productsModulePath, 'utf-8');

// Parse products by evaluating or using structured definition
import { products } from '../src/data/productsData.js';

// Load blog articles for Topic Cluster Internal Linking
const articlesJsonPath = path.join(rootDir, 'src', 'data', 'blogArticles.json');
const allBlogArticles = JSON.parse(fs.readFileSync(articlesJsonPath, 'utf-8'));

const productRelatedArticlesMap = {
  'food-box': ['panduan-kemasan-foodgrade-kuliner', 'perbedaan-kraft-vs-ivory-biaya-cetak'],
  'paper-cup': ['tips-desain-paper-cup-kopi-instagrammable', 'panduan-kemasan-foodgrade-kuliner'],
  'plastic-cup': ['tips-desain-paper-cup-kopi-instagrammable', 'panduan-kemasan-foodgrade-kuliner'],
  'paper-bowl': ['panduan-kemasan-foodgrade-kuliner', 'perbedaan-kraft-vs-ivory-biaya-cetak'],
  'fastfood-pizza-box': ['panduan-kemasan-foodgrade-kuliner', 'perbedaan-kraft-vs-ivory-biaya-cetak'],
  'martabak-box': ['panduan-kemasan-foodgrade-kuliner', 'perbedaan-kraft-vs-ivory-biaya-cetak'],
  'cake-box': ['perbedaan-kraft-vs-ivory-biaya-cetak', 'panduan-kemasan-foodgrade-kuliner'],
  'packaging-sticker': ['tips-desain-paper-cup-kopi-instagrammable', 'perbedaan-kraft-vs-ivory-biaya-cetak'],
  'coffee-packaging': ['tips-desain-paper-cup-kopi-instagrammable', 'panduan-kemasan-foodgrade-kuliner'],
  'paper-bag': ['perbedaan-kraft-vs-ivory-biaya-cetak', 'tips-desain-paper-cup-kopi-instagrammable'],
  'perfume-box': ['perbedaan-kraft-vs-ivory-biaya-cetak', 'panduan-kemasan-foodgrade-kuliner'],
  'souvenir-box': ['perbedaan-kraft-vs-ivory-biaya-cetak', 'panduan-kemasan-foodgrade-kuliner'],
  'custom-box': ['perbedaan-kraft-vs-ivory-biaya-cetak', 'panduan-kemasan-foodgrade-kuliner']
};

function getRelatedArticlesHtml(productId) {
  const slugs = productRelatedArticlesMap[productId] || ['panduan-kemasan-foodgrade-kuliner'];
  const matched = allBlogArticles.filter(a => slugs.includes(a.slug));
  return matched.map(art => `
    <a href="/blog/${art.slug}/" class="p-4 rounded-2xl bg-white border border-orange-100 hover:border-brand-orange hover:shadow-md transition-all flex items-center gap-4 group">
      <div class="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
        <img src="${art.coverImage}" alt="${art.title}" loading="lazy" decoding="async" width="64" height="64" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
      </div>
      <div>
        <span class="text-[10px] font-bold uppercase text-brand-orange tracking-wider block">${art.category}</span>
        <h3 class="font-extrabold text-sm text-[#0E1D33] group-hover:text-brand-orange transition-colors line-clamp-2">${art.title}</h3>
        <span class="text-[11px] text-gray-400 mt-1 block">${art.readTime || '4 menit baca'} &bull; Baca Panduan &rarr;</span>
      </div>
    </a>
  `).join('');
}

console.log(`Building static Money Pages for ${products.length} product categories...`);

function getSeoTitle(product) {
  const titles = {
    'food-box': 'Cetak Food Box & Lunch Box Foodgrade Custom — Packnesia',
    'paper-cup': 'Cetak Paper Cup Kopi Custom Tahan Panas — Packnesia',
    'plastic-cup': 'Cetak Plastic Cup PP, PET & Injection Custom — Packnesia',
    'paper-bowl': 'Cetak Paper Bowl Custom Mangkok Sup & Rice Bowl — Packnesia',
    'fastfood-pizza-box': 'Cetak Dus Pizza E-Flute & Box Burger Custom — Packnesia',
    'martabak-box': 'Cetak Dus Martabak Anti Minyak & Ventilasi Uap — Packnesia',
    'packaging-sticker': 'Cetak Stiker Label Kemasan Waterproof & Segel — Packnesia',
    'coffee-packaging': 'Cetak Standing Pouch Kopi Valve & Zipper Custom — Packnesia',
    'paper-bag': 'Cetak Paper Bag Kraft & Tas Takeaway Custom — Packnesia',
    'cake-box': 'Cetak Dus Kue & Cake Box Jendela Mika Custom — Packnesia',
    'perfume-box': 'Cetak Box Parfum Softbox Foil & Hardbox Mewah — Packnesia',
    'souvenir-box': 'Cetak Box Souvenir, Gable Box & Hampers Custom — Packnesia',
    'custom-box': 'Pabrik Custom Box, Hardbox & Mailer Box — Packnesia'
  };
  return titles[product.id] || `Cetak ${product.title} Custom — Packnesia`;
}

function getSeoDescription(product) {
  return `${product.shortDesc} Harga mulai ${product.startPrice}/pcs, MOQ ${product.moq}. Gratis 3D mockup & kirim se-Indonesia.`;
}

function generateProductHtml(product) {
  const canonicalUrl = `${SITE_URL}/produk/${product.id}/`;
  const seoTitle = getSeoTitle(product);
  const seoDesc = getSeoDescription(product);
  const coverUrl = `${SITE_URL}${product.image}`;

  const sizesTableHtml = product.sizes.map(s => `
    <tr class="border-b border-gray-100 hover:bg-orange-50/40 transition-colors">
      <td class="py-3 px-4 font-bold text-sm text-[#0E1D33]">${s.name}</td>
      <td class="py-3 px-4 text-sm text-gray-600 font-mono">${s.dim}</td>
      <td class="py-3 px-4 text-center">
        ${s.popular ? '<span class="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#EE5D26] text-xs font-bold uppercase">Paling Laris</span>' : '<span class="text-xs text-gray-400">Tersedia</span>'}
      </td>
    </tr>
  `).join('');

  const materialsHtml = product.materials.map(m => `
    <li class="flex items-start gap-2.5 text-sm text-gray-700">
      <span class="w-2 h-2 rounded-full bg-[#EE5D26] mt-2 flex-shrink-0"></span>
      <span class="font-medium">${m}</span>
    </li>
  `).join('');

  const finishingHtml = product.finishing.map(f => `
    <span class="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-800 text-xs font-semibold border border-gray-200/60">
      ${f}
    </span>
  `).join('');

  const popularForHtml = product.popularFor.map(p => `
    <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200/60 flex items-center gap-1.5">
      <span>✓</span>
      <span>${p}</span>
    </span>
  `).join('');

  const isNonFood = ['perfume-box', 'souvenir-box', 'custom-box', 'packaging-sticker'].includes(product.id);
  const materialHeading = isNonFood ? 'Material & Konstruksi Presisi' : 'Material Foodgrade Berkualitas';
  const tierEntries = Object.entries(product.tierPrices || {
    '500': product.startPrice,
    '1000': product.startPrice,
    '5000': product.startPrice,
    '10000+': product.startPrice
  });
  const formatTierKey = (k) => {
    if (k === '10000+') return '10.000+ pcs';
    const n = Number(k);
    return (Number.isNaN(n) ? k : n.toLocaleString('id-ID')) + ' pcs';
  };
  const tierCardsHtml = tierEntries.map(([k, price], idx) => {
    const isLast = idx === tierEntries.length - 1;
    const rawNum = Number(String(price).replace(/[^0-9]/g, '')) || 0;
    const qtyNum = Number(String(k).replace(/[^0-9]/g, '')) || 1000;
    const estTotal = 'Rp ' + (rawNum * qtyNum).toLocaleString('id-ID');
    return isLast
      ? `<div class="p-3 bg-brand-orange/30 rounded-2xl border border-brand-orange text-center">
              <span class="text-[10px] text-orange-200 block uppercase font-bold">${formatTierKey(k)}</span>
              <span class="text-sm sm:text-base font-black text-white">${price}<span class="text-[10px] font-normal text-orange-200">/pcs</span></span>
              <span class="text-[10px] text-orange-200 block font-bold mt-0.5">Mulai ${estTotal}</span>
            </div>`
      : `<div class="p-3 bg-white/10 rounded-2xl border border-white/15 text-center">
              <span class="text-[10px] text-gray-300 block uppercase font-bold">${formatTierKey(k)}</span>
              <span class="text-sm sm:text-base font-black text-white">${price}<span class="text-[10px] font-normal text-orange-200">/pcs</span></span>
              <span class="text-[10px] text-gray-300 block mt-0.5">Total ${estTotal}</span>
            </div>`;
  }).join('\n            ');

  const waMessage = encodeURIComponent(
    `Halo Packnesia, saya tertarik dengan produk ${product.title}.\n- Minat: ${product.title}\n- Halaman Produk: ${canonicalUrl}\nMohon info katalog lengkap, sampel, dan penawaran harganya ya!`
  );

  return `<!doctype html>
<html lang="id" class="scroll-smooth">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    
    <!-- Primary SEO Meta Tags (Money Page) -->
    <title>${seoTitle}</title>
    <meta name="title" content="${seoTitle}" />
    <meta name="description" content="${seoDesc}" />
    <meta name="keywords" content="${product.title}, cetak ${product.title}, kemasan ${product.title}, cetak ${product.title} jakarta, cetak ${product.title} surabaya, cetak ${product.title} bandung, cetak ${product.title} semarang, cetak ${product.title} medan, custom packaging f&b indonesia, packnesia" />
    <meta name="author" content="Packnesia" />
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
    <link rel="canonical" href="${canonicalUrl}" />

    <!-- Open Graph / WhatsApp Preview -->
    <meta property="og:type" content="product" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${seoTitle}" />
    <meta property="og:description" content="${seoDesc}" />
    <meta property="og:image" content="${coverUrl}" />
    <meta property="og:site_name" content="Packnesia" />
    <meta property="og:locale" content="id_ID" />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${seoTitle}" />
    <meta name="twitter:description" content="${seoDesc}" />
    <meta name="twitter:image" content="${coverUrl}" />

    <!-- Favicon & Compiled Production CSS -->
    <link rel="icon" type="image/svg+xml" href="/logo-icon.svg?v=3" />
    <link rel="apple-touch-icon" href="/images/packnesia-icon.webp?v=3" />
    <link rel="preload" as="font" type="font/woff2" href="/fonts/plus-jakarta-sans-latin.woff2" crossorigin />
    ${cssStylesheetTag}

    <!-- Schema.org Product Structured Data for Google SERP -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": "Custom ${product.title} Packnesia",
      "image": "${coverUrl}",
      "description": "${seoDesc}",
      "brand": {
        "@type": "Brand",
        "name": "Packnesia"
      },
      "manufacturer": {
        "@type": "Organization",
        "name": "Packnesia",
        "url": "${SITE_URL}",
        "areaServed": ["Indonesia", "Jakarta", "Surabaya", "Bandung", "Semarang", "Medan", "Bali", "Makassar"]
      },
      "offers": {
        "@type": "Offer",
        "priceCurrency": "IDR",
        "price": "${product.startPrice.replace(/[^0-9]/g, '')}",
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "url": "${canonicalUrl}"
      }
    }
    </script>

    <!-- Schema.org BreadcrumbList Structured Data -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Beranda",
          "item": "${SITE_URL}/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Katalog Produk",
          "item": "${SITE_URL}/produk/"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "${product.title}",
          "item": "${canonicalUrl}"
        }
      ]
    }
    </script>
  </head>
  <body class="bg-[#FAF9F7] text-[#0E1D33] font-sans antialiased selection:bg-brand-orange selection:text-white">
    <!-- Header -->
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 py-4 px-4 sm:px-8">
      <div class="max-w-6xl mx-auto flex items-center justify-between">
        <a href="/" class="flex items-center gap-2">
          <img src="/images/packnesia-logo-dark.webp?v=3" alt="Packnesia" width="160" height="32" class="h-8 w-auto" />
        </a>
        <div class="flex items-center gap-4 text-sm font-semibold">
          <a href="/produk/" class="text-brand-orange font-bold">Semua Produk</a>
          <a href="/blog/" class="text-gray-700 hover:text-brand-orange transition-colors hidden sm:inline">Blog Edukasi</a>
          <a href="https://wa.me/6287892251216?text=${waMessage}" target="_blank" class="px-5 py-2.5 rounded-full bg-brand-orange text-white text-xs font-bold shadow-md hover:bg-brand-orange-hover transition-all active:scale-95">
            Minta Penawaran Harga &rarr;
          </a>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <!-- Breadcrumbs -->
      <nav class="flex items-center gap-2 text-xs text-gray-500 mb-6 font-medium">
        <a href="/" class="hover:text-brand-orange">Beranda</a>
        <span>&rsaquo;</span>
        <a href="/produk/" class="hover:text-brand-orange">Katalog Produk</a>
        <span>&rsaquo;</span>
        <span class="text-gray-800 font-bold truncate">${product.title}</span>
      </nav>

      <!-- Hero Product Section (2 Columns) -->
      <div class="bg-white rounded-2xl p-6 sm:p-10 border border-gray-200/80 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
        <!-- Product Image Preview -->
        <div class="lg:col-span-5 flex items-center justify-center">
          <div class="w-64 h-64 sm:w-80 sm:h-80 relative rounded-xl overflow-hidden bg-stone-100 border border-gray-200/60">
            <img src="${product.image}" alt="${product.title} Packnesia" loading="eager" fetchpriority="high" decoding="async" width="320" height="320" class="w-full h-full object-cover" />
          </div>
        </div>

        <!-- Product Summary Details -->
        <div class="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <span class="text-xs font-bold uppercase tracking-widest text-brand-orange">
                ${product.category}
              </span>
            </div>

            <h1 class="text-3xl sm:text-4xl font-extrabold text-[#0E1D33] tracking-tight mt-2">
              Custom ${product.title}
            </h1>
            <p class="mt-3 text-base text-gray-600 leading-relaxed font-normal">
              ${product.shortDesc}
            </p>

            <!-- Price & Key Specs Cards -->
            <div class="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div class="p-3.5 bg-orange-50/50 rounded-2xl border border-orange-200/60">
                <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Harga Mulai</span>
                <span class="text-lg font-black text-brand-orange">${product.startPrice}</span>
                <span class="text-[11px] text-gray-500 block">/ pcs</span>
              </div>
              <div class="p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Min. Order (MOQ)</span>
                <span class="text-lg font-black text-[#0E1D33]">${product.moq}</span>
                <span class="text-[11px] text-gray-500 block">Ramah UMKM</span>
              </div>
              <div class="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 col-span-2 sm:col-span-1">
                <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Lead Time</span>
                <span class="text-base font-extrabold text-emerald-700">${product.leadTime}</span>
                <span class="text-[11px] text-gray-500 block">Produksi Cepat</span>
              </div>
            </div>

            <!-- Popular For Badges -->
            <div class="mt-6">
              <span class="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Ideal Digunakan Untuk:</span>
              <div class="flex flex-wrap gap-2">
                ${popularForHtml}
              </div>
            </div>
          </div>

          <!-- CTAs -->
          <div class="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-3">
            <a href="https://wa.me/6287892251216?text=${waMessage}" target="_blank" class="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20BE5A] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all">
              <span>Chat WhatsApp & Dapatkan Sampel</span>
              <span>&rarr;</span>
            </a>
            <a href="/#products-section" class="w-full sm:w-auto px-6 py-3.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs text-center transition-colors">
              Lihat Kategori Lain
            </a>
          </div>
        </div>
      </div>

      <!-- Specification Sections Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <!-- Sizes Table (7 Cols) -->
        <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-brand-orange">Daftar Ukuran</span>
              <h2 class="text-xl font-extrabold text-[#0E1D33]">Pilihan Dimensi Standar & Custom</h2>
            </div>
          </div>
          <p class="text-xs text-gray-500 mb-4">Bisa cetak custom dimensi khusus sesuai bentuk wadah makanan brand Anda.</p>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-500 border-b border-gray-200">
                  <th class="py-2.5 px-4 font-bold">Nama Ukuran</th>
                  <th class="py-2.5 px-4 font-bold">Dimensi (P x L x T)</th>
                  <th class="py-2.5 px-4 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                ${sizesTableHtml}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Materials & Finishing (5 Cols) -->
        <div class="lg:col-span-5 space-y-6">
          <div class="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-sm">
            <span class="text-xs font-bold uppercase tracking-wider text-brand-orange block mb-1">Pilihan Bahan</span>
            <h2 class="text-lg font-extrabold text-[#0E1D33] mb-4">${materialHeading}</h2>
            <ul class="space-y-2.5">
              ${materialsHtml}
            </ul>
          </div>

          <div class="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-sm">
            <span class="text-xs font-bold uppercase tracking-wider text-brand-orange block mb-1">Teknik Cetak</span>
            <h2 class="text-lg font-extrabold text-[#0E1D33] mb-4">Opsi Finishing Premium</h2>
            <div class="flex flex-wrap gap-2">
              ${finishingHtml}
            </div>
          </div>
        </div>
      </div>

      <!-- Volume Discount Tier Banner -->
      <div class="bg-[#0E1D33] rounded-3xl p-8 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="w-full md:max-w-xl">
          <span class="text-xs font-bold uppercase tracking-wider text-brand-orange block mb-1">Tier Harga Grosir Resmi</span>
          <h3 class="text-2xl font-extrabold text-white">Makin Besar Volume, Makin Hemat HPP Anda</h3>
          <p class="text-xs text-gray-300 mt-1">
            Dapatkan diskon pabrik bertingkat dengan garansi keseragaman warna CMYK dan kualitas material teruji:
          </p>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
            ${tierCardsHtml}
          </div>
        </div>
        <a href="https://wa.me/6287892251216?text=${encodeURIComponent(`Halo Packnesia, saya ingin simulasi harga grosir untuk produk ${product.title}`)}" target="_blank" class="w-full md:w-auto text-center px-7 py-3.5 rounded-full bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold whitespace-nowrap transition-colors">
          Minta Simulasi Harga Grosir &rarr;
        </a>
      </div>

      <!-- Indonesian Logistics & Local Cities Coverage (Local SEO) -->
      <div class="mt-8 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-sm">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-brand-orange block mb-1">Pengiriman Seluruh Indonesia</span>
            <h2 class="text-xl font-extrabold text-[#0E1D33]">Vendor Cetak ${product.title} untuk Kota Anda</h2>
          </div>
          <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
            ✓ Kargo Cepat & Bergaransi
          </span>
        </div>
        <p class="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
          Kami memproduksi dan mengirimkan <strong>Custom ${product.title}</strong> ke seluruh kota di Indonesia: <strong>Jakarta, Bogor, Depok, Tangerang, Bekasi, Bandung, Semarang, Solo, Yogyakarta, Surabaya, Malang, Denpasar (Bali), Medan, Palembang, Pekanbaru, Makassar, Banjarmasin</strong>, dan sekitarnya melalui mitra kargo terpercaya (JNE Trucking, Indah Logistik, Dakota Cargo, Deliveree, Lalamove).
        </p>
        <div class="flex flex-wrap gap-2 text-[11px] text-gray-600">
          <span class="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg font-medium">Jabodetabek: Same-day / Kargo Darat</span>
          <span class="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg font-medium">Jawa Timur & Surabaya: 1 - 2 Hari</span>
          <span class="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg font-medium">Jawa Barat & Bandung: 1 Hari</span>
          <span class="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg font-medium">Bali & Denpasar: 2 - 3 Hari</span>
          <span class="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg font-medium">Sumatera & Medan: 2 - 4 Hari</span>
          <span class="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-lg font-medium">Sulawesi & Makassar: 3 - 5 Hari</span>
        </div>
      </div>

      <!-- Related Educational Guides (Topic Cluster Internal Linking) -->
      <div class="mt-8 bg-[#FAF7F2]/80 rounded-3xl p-6 sm:p-8 border border-orange-100">
        <div class="flex items-center justify-between mb-4">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-brand-orange block mb-1">Topic Cluster & Edukasi</span>
            <h2 class="text-xl font-extrabold text-[#0E1D33]">Panduan Ahli Seputar ${product.title}</h2>
          </div>
          <a href="/blog/" class="text-xs font-bold text-brand-orange hover:underline">Lihat Semua Artikel &rarr;</a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${getRelatedArticlesHtml(product.id)}
        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-[#0B1728] text-white py-8 border-t border-gray-800 text-center text-xs text-gray-400">
      <div class="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>&copy; ${new Date().getFullYear()} Packnesia. Hak cipta dilindungi.</div>
        <div class="flex items-center gap-4">
          <a href="/" class="hover:text-white">Beranda</a>
          <a href="/produk/" class="hover:text-white">Katalog Produk</a>
          <a href="/blog/" class="hover:text-white">Blog</a>
        </div>
      </div>
    </footer>
  </body>
</html>`;
}

// Generate Catalog Hub /produk/index.html
function generateProductIndexHtml(allProducts) {
  const cardsHtml = allProducts.map(p => `
    <article class="bg-white rounded-xl overflow-hidden border border-gray-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between p-5 group">
      <div>
        <div class="aspect-square w-full rounded-lg overflow-hidden bg-stone-100 mb-4">
          <img src="${p.image}" alt="${p.title}" loading="lazy" decoding="async" width="280" height="280" class="w-full h-full object-cover group-hover:scale-103 transition-transform" />
        </div>
        <span class="text-[10px] font-extrabold uppercase text-brand-orange tracking-wider block mb-1">${p.category}</span>
        <h2 class="text-xl font-extrabold text-[#0E1D33] group-hover:text-brand-orange transition-colors">
          <a href="/produk/${p.id}/">${p.title}</a>
        </h2>
        <p class="text-xs text-gray-500 mt-2 line-clamp-2">${p.shortDesc}</p>
        <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-800">
          <span>Mulai ${p.startPrice}</span>
          <span class="text-gray-400">MOQ: ${p.moq}</span>
        </div>
      </div>
      <div class="mt-6">
        <a href="/produk/${p.id}/" class="w-full py-2.5 rounded-full bg-gray-100 hover:bg-brand-orange hover:text-white text-gray-800 text-xs font-bold flex items-center justify-center gap-1 transition-all">
          <span>Lihat Spesifikasi & Ukuran</span>
          <span>&rarr;</span>
        </a>
      </div>
    </article>
  `).join('');

  const hubTitle = 'Katalog Kemasan Custom F&B Foodgrade — Packnesia';
  const hubDesc = 'Katalog lengkap kemasan custom foodgrade: food box, paper cup kopi, standing pouch valve, paper bag, cake box, dan custom hardbox harga pabrik.';
  const hubUrl = `${SITE_URL}/produk/`;

  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${hubTitle}</title>
    <meta name="title" content="${hubTitle}" />
    <meta name="description" content="${hubDesc}" />
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
    <link rel="canonical" href="${hubUrl}" />

    <!-- Open Graph / WhatsApp Preview -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${hubUrl}" />
    <meta property="og:title" content="${hubTitle}" />
    <meta property="og:description" content="${hubDesc}" />
    <meta property="og:image" content="${SITE_URL}/og-image.jpg" />
    <meta property="og:site_name" content="Packnesia" />
    <meta property="og:locale" content="id_ID" />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${hubTitle}" />
    <meta name="twitter:description" content="${hubDesc}" />
    <meta name="twitter:image" content="${SITE_URL}/og-image.jpg" />

    <link rel="icon" type="image/svg+xml" href="/logo-icon.svg" />
    <link rel="apple-touch-icon" href="/images/packnesia-icon.webp" />
    <link rel="preload" as="font" type="font/woff2" href="/fonts/plus-jakarta-sans-latin.woff2" crossorigin />
    ${cssStylesheetTag}

    <!-- Schema.org CollectionPage & BreadcrumbList Structured Data -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "${hubTitle}",
      "description": "${hubDesc}",
      "url": "${hubUrl}",
      "isPartOf": {
        "@type": "WebSite",
        "name": "Packnesia",
        "url": "${SITE_URL}"
      }
    }
    </script>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Beranda",
          "item": "${SITE_URL}/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Katalog Produk",
          "item": "${hubUrl}"
        }
      ]
    }
    </script>
  </head>
  <body class="bg-[#FAF9F7] text-[#0E1D33] font-sans antialiased">
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 py-4 px-4 sm:px-8">
      <div class="max-w-6xl mx-auto flex items-center justify-between">
        <a href="/" class="flex items-center gap-2">
          <img src="/images/packnesia-logo-dark.webp?v=3" alt="Packnesia" width="160" height="32" class="h-8 w-auto" />
        </a>
        <div class="flex items-center gap-4 text-sm font-semibold">
          <a href="/" class="text-gray-700 hover:text-brand-orange">Beranda</a>
          <a href="/produk/" class="text-brand-orange font-bold">Katalog Produk</a>
          <a href="/blog/" class="text-gray-700 hover:text-brand-orange">Blog</a>
        </div>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <span class="text-xs font-bold uppercase tracking-wider text-brand-orange block mb-2">Katalog Resmi Packnesia</span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-[#0E1D33]">Kemasan Custom Siap Cetak untuk Brand Anda</h1>
        <p class="mt-3 text-sm text-gray-500">Pilihan terlengkap bahan foodgrade anti-bocor, insulasi tahan panas, dan finishing mewah dengan harga langsung dari pabrik.</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        ${cardsHtml}
      </div>

      <!-- Indonesian Cities Coverage note on catalog hub -->
      <div class="mt-12 p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span class="text-xs font-bold uppercase text-brand-orange block">Pengiriman Seluruh Nusantara</span>
          <h3 class="text-base font-extrabold text-[#0E1D33]">Melayani Pemesanan Kemasan dari Seluruh Kota di Indonesia</h3>
          <p class="text-xs text-gray-500 mt-0.5">Jabodetabek, Surabaya, Bandung, Semarang, Medan, Bali, Makassar, Palembang, dan sekitarnya.</p>
        </div>
        <a href="https://wa.me/6287892251216?text=Halo%20Packnesia,%20saya%20ingin%20tanya%20ongkos%20kirim%20katalog%20kemasan%20ke%20kota%20saya" target="_blank" class="px-5 py-2.5 rounded-full bg-brand-orange text-white text-xs font-bold hover:bg-brand-orange-hover whitespace-nowrap transition-all">
          Cek Ongkir Kargo &rarr;
        </a>
      </div>
    </main>

    <footer class="bg-[#0B1728] text-white py-8 border-t border-gray-800 text-center text-xs text-gray-400">
      &copy; ${new Date().getFullYear()} Packnesia. Hak cipta dilindungi.
    </footer>
  </body>
</html>`;
}

// Execute static generation
const targets = [
  path.join(rootDir, 'public', 'produk'),
  path.join(rootDir, 'dist', 'produk')
];

for (const targetBase of targets) {
  fs.mkdirSync(targetBase, { recursive: true });

  // Generate Hub index.html
  fs.writeFileSync(path.join(targetBase, 'index.html'), generateProductIndexHtml(products), 'utf-8');

  // Generate each product Money Page
  for (const prod of products) {
    const prodDir = path.join(targetBase, prod.id);
    fs.mkdirSync(prodDir, { recursive: true });
    fs.writeFileSync(path.join(prodDir, 'index.html'), generateProductHtml(prod), 'utf-8');
    console.log(`  Generated: ${targetBase.replace(rootDir, '')}/${prod.id}/index.html`);
  }
}

console.log('All static product money pages successfully generated!');

