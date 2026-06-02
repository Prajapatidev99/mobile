import { Smartphone } from "lucide-react";

export default function Brands() {
  const brands = [
    "Apple", "Samsung", "OnePlus", "Xiaomi", "Vivo", "Oppo", "Realme", "Google Pixel"
  ];

  return (
    <section id="brands" className="py-24 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Brands We Repair
            </h2>
            <p className="text-lg text-slate-500">
              We fix almost all major smartphone brands with genuine OEM parts.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {brands.map((brand, i) => (
            <div 
              key={i} 
              className="flex items-center justify-center gap-3 bg-slate-50 hover:bg-white p-6 rounded-2xl border border-slate-100 hover:border-blue-200 hover:shadow-lg transition-all cursor-pointer group"
            >
              <Smartphone className="text-slate-400 group-hover:text-blue-600 transition-colors" />
              <span className="font-bold text-slate-900">{brand}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
