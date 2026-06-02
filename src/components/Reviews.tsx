import { Star } from "lucide-react";
import { useEffect, useState } from "react";

export default function Reviews() {
  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/reviews')
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          setReviews(data);
        } else {
          // Fallback static reviews if empty
          setReviews([
            {
              name: "Rahul Desai",
              brand: "Apple",
              model: "iPhone 13",
              rating: 5,
              review: "Outstanding service! Fixed my iPhone screen at my office in 30 minutes. Much better than visiting a local shop.",
            },
            {
              name: "Pooja Patel",
              brand: "Samsung",
              model: "Galaxy S22",
              rating: 5,
              review: "Very professional technician. He wore a mask, explained the issue clearly, and gave a 6-month warranty on the Samsung battery.",
            },
            {
              name: "Parth Shah",
              brand: "OnePlus",
              model: "9R",
              rating: 5,
              review: "Saved my life. My charging port was dead and I had an urgent flight. They came to my home early morning and fixed it on the spot.",
            }
          ]);
        }
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <section id="reviews" className="py-24 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
            Trusted by Amdavadis
          </h2>
          <p className="text-lg text-slate-500">
            Real reviews from our recent doorstep repairs.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((rev, i) => (
            <div key={i} className="bg-slate-50 rounded-[32px] p-8 border border-slate-100 hover:shadow-xl transition-all">
              <div className="flex gap-1 mb-6 text-yellow-400">
                {[...Array(rev.rating)].map((_, j) => (
                  <Star key={j} size={20} fill="currentColor" />
                ))}
              </div>
              <p className="text-slate-700 leading-relaxed mb-8 italic">
                "{rev.review}"
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white text-blue-700 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm">
                  {rev.name ? rev.name.charAt(0) : "A"}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{rev.name || "Customer"}</h4>
                  <p className="text-xs font-bold text-slate-500">{rev.brand} {rev.model}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
