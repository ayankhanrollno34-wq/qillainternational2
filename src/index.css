@import "tailwindcss";

@theme {
  --color-navy: #0d1b2a;
  --color-navy2: #162033;
  --color-blue: #2563c0;
  --color-blue-light: #4a90d9;
  --color-blue-pale: #6fb3e0;
  --color-accent: #1e9be8;
  --color-white: #ffffff;
  --color-off-white: #f4f7fb;
  --color-gray: #8a9ab5;
  --color-gray-light: #e4eaf3;
  --color-dark: #07111c;
  --color-green: #16a34a;
}

@layer base {
  body {
    @apply font-sans text-navy bg-white overflow-x-hidden;
  }
}

@layer components {
  .topbar {
    @apply bg-navy text-gray text-xs py-2;
  }
  .topbar .inner {
    @apply max-w-7xl mx-auto px-8 flex justify-between items-center flex-wrap gap-2;
  }
  .topbar a {
    @apply text-blue-pale no-underline transition-colors duration-200 hover:text-accent;
  }

  .nav-inner {
    @apply max-w-7xl mx-auto px-8 py-3 flex items-center justify-between;
  }
  .nav-link {
    @apply font-sans font-semibold text-sm tracking-widest uppercase text-navy no-underline px-4 py-2 rounded transition-colors duration-200 hover:text-blue;
  }
  .nav-cta {
    @apply bg-blue text-white px-5 py-2 rounded hover:bg-accent;
  }

  .hero {
    @apply relative min-h-screen flex items-center overflow-hidden bg-navy;
  }
  .hero-content {
    @apply relative z-10 max-w-7xl mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center;
  }
  .hero h1 {
    @apply font-sans text-5xl lg:text-7xl font-extrabold text-white leading-none uppercase tracking-tight mb-6;
  }
  .hero h1 em {
    @apply not-italic text-accent;
  }
  .hero p {
    @apply text-blue-pale text-lg leading-relaxed max-w-lg mb-9;
  }

  .section-inner {
    @apply max-w-7xl mx-auto px-8;
  }
  .section-tag {
    @apply font-sans text-xs font-bold tracking-widest uppercase text-blue mb-3 block;
  }
  .section-title {
    @apply font-sans text-3xl lg:text-5xl font-extrabold uppercase tracking-tight text-navy leading-none mb-4;
  }
  .section-title em {
    @apply not-italic text-blue;
  }
  .divider {
    @apply w-14 h-1 bg-blue rounded-sm my-5;
  }

  .product-card {
    @apply bg-white rounded-xl overflow-hidden shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl cursor-pointer;
  }
  .product-thumb {
    @apply h-48 flex items-center justify-center bg-gradient-to-br from-navy to-navy2 text-6xl relative overflow-hidden;
  }
  .product-thumb img {
    @apply w-full h-full object-cover;
  }
  .product-body {
    @apply p-6;
  }

  .contact-info-item {
    @apply flex gap-4 items-start mb-7;
  }
  .contact-icon {
    @apply w-12 h-12 bg-blue rounded-lg flex items-center justify-center text-xl shrink-0 text-white;
  }
  .contact-detail strong {
    @apply font-semibold text-navy text-sm block mb-1;
  }
  .contact-detail span {
    @apply text-sm text-gray;
  }

  .footer-inner {
    @apply max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12;
  }
}

@keyframes ticker {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

.ticker-inner {
  display: flex;
  white-space: nowrap;
  animation: ticker 28s linear infinite;
}
