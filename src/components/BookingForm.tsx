import React, { useState } from "react";
import { CheckCircle2, Loader2, ArrowRight, ArrowLeft, Copy, Check } from "lucide-react";
import { Link } from "react-router-dom";

export default function BookingForm() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [copied, setCopied] = useState(false);
  
  const [phoneImage, setPhoneImage] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    brand: "",
    otherBrand: "",
    model: "",
    issue: "",
    otherIssue: "",
    address: "",
    timeSlot: "",
    paymentMethod: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhoneImage(e.target.files[0]);
    } else {
      setPhoneImage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Create request payload merging 'other' fields if necessary
      const payload = { ...formData };
      if (payload.brand === "Other" && payload.otherBrand) {
        payload.brand = payload.otherBrand;
      }
      if (payload.issue === "Other" && payload.otherIssue) {
        payload.issue = payload.otherIssue;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const body = await res.json();
        setBookingId(body.booking?.id || "");
        setSuccess(true);
        setStep(1);
        setFormData({
          name: "", mobile: "", brand: "", otherBrand: "", model: "", issue: "", otherIssue: "", address: "", timeSlot: "", paymentMethod: ""
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(bookingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (success) {
    return (
      <div className="bg-white p-8 md:p-12 rounded-[32px] shadow-2xl border border-slate-100 text-center w-full max-w-md relative z-10 flex flex-col items-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 mb-6">
          <CheckCircle2 size={32} className="text-emerald-500" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">Booking Confirmed!</h3>
        <p className="text-sm text-slate-500 mb-6">
          Our technician will call you shortly to confirm the exact time and repair details.
        </p>

        {bookingId && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-8 w-full">
            <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">Your Booking ID</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-2xl font-black text-slate-900 tracking-widest">{bookingId}</span>
              <button 
                onClick={copyToClipboard}
                className="text-slate-400 hover:text-blue-600 transition-colors"
                title="Copy Booking ID"
              >
                {copied ? <Check size={20} className="text-emerald-500" /> : <Copy size={20} />}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 w-full">
          <Link 
            to="/status"
            className="w-full bg-blue-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            Track Repair Status
          </Link>
          <button 
            onClick={() => { setSuccess(false); setBookingId(""); }}
            className="w-full text-slate-500 font-bold px-8 py-3 rounded-xl hover:text-slate-900 transition-colors"
          >
            Book Another Repair
          </button>
        </div>
      </div>
    );
  }

  const isStep1Valid = formData.brand && formData.model && formData.issue && 
                       (formData.brand !== "Other" || formData.otherBrand) && 
                       (formData.issue !== "Other" || formData.otherIssue);

  return (
    <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-2xl border border-slate-100 w-full max-w-md relative z-10">
      <div className="mb-6">
        <h3 className="text-2xl font-extrabold text-slate-900 mb-2">
          {step === 1 ? "Check Repair Price" : "Complete Booking"}
        </h3>
        <p className="text-sm text-slate-500">
          {step === 1 ? "Select device & issue for an instant quote." : "Tell us where to reach you."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {step === 1 ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Device Brand</label>
              <select 
                required name="brand" value={formData.brand} onChange={handleChange}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-slate-50 text-sm focus:bg-white"
              >
                <option value="">Select Brand</option>
                <option value="Apple">Apple</option>
                <option value="Samsung">Samsung</option>
                <option value="OnePlus">OnePlus</option>
                <option value="Xiaomi">Xiaomi</option>
                <option value="Vivo">Vivo</option>
                <option value="Oppo">Oppo</option>
                <option value="Other">Other</option>
              </select>
              {formData.brand === "Other" && (
                <input 
                  required type="text" name="otherBrand" value={formData.otherBrand} onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-slate-50 text-sm focus:bg-white mt-2"
                  placeholder="Type your brand"
                />
              )}
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Device Model</label>
              <input 
                required type="text" name="model" value={formData.model} onChange={handleChange}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-slate-50 text-sm focus:bg-white"
                placeholder="e.g. iPhone 13 Pro"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Issue Type</label>
              <select 
                required name="issue" value={formData.issue} onChange={handleChange}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-slate-50 text-sm focus:bg-white"
              >
                <option value="">Select Issue</option>
                <option value="Display">Display Replacement</option>
                <option value="Battery">Battery Issue</option>
                <option value="Charging">Charging Port</option>
                <option value="Camera">Camera Repair</option>
                <option value="Speaker/Mic">Speaker / Mic</option>
                <option value="Other">Other</option>
              </select>
              {formData.issue === "Other" && (
                <input 
                  required type="text" name="otherIssue" value={formData.otherIssue} onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-slate-50 text-sm focus:bg-white mt-2"
                  placeholder="Describe your issue"
                />
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Device Image (Optional)</label>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
              />
              {phoneImage && (
                <div className="mt-3 relative w-32 h-32 rounded-xl overflow-hidden border border-slate-200">
                  <img src={URL.createObjectURL(phoneImage)} alt="Device preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {isStep1Valid ? (
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex flex-col gap-3 mt-6">
                <div>
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">Check Repair Price</p>
                  <p className="text-sm text-emerald-800">Get an instant quote for your <strong>{formData.brand === 'Other' ? formData.otherBrand : formData.brand} {formData.model}</strong> directly on WhatsApp.</p>
                </div>
                <a
                  href={`https://wa.me/919974221322?text=${encodeURIComponent(`Hi, I'd like to check the repair cost for my ${formData.brand === 'Other' ? formData.otherBrand : formData.brand} ${formData.model} (${formData.issue === 'Other' ? formData.otherIssue : formData.issue}).${phoneImage ? ' I have also attached a picture of my phone.' : ''}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center text-sm font-bold text-white bg-emerald-600 py-3 rounded-lg hover:bg-emerald-700 transition shadow-md shadow-emerald-200"
                >
                  Get Price on WhatsApp
                </a>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mt-6 flex justify-center text-center">
                <p className="text-sm text-blue-800 font-medium leading-relaxed">
                  💡 Fill out the device details above to instantly check your repair price on WhatsApp!
                </p>
              </div>
            )}

            <button 
              type="button" 
              onClick={() => setStep(2)}
              disabled={!isStep1Valid}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold mt-6 shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
            >
              Continue to Book <ArrowRight size={18} />
            </button>

            <div className="pt-4 mt-6 border-t border-slate-100 text-center">
              <p className="text-sm font-medium text-slate-500">
                Or Call / WhatsApp: <a href="tel:+919974221322" className="text-blue-600 font-bold ml-1 hover:underline">+91 9974221322</a>
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
              <input 
                required type="text" name="name" value={formData.name} onChange={handleChange}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 outline-none transition-all bg-slate-50 text-sm focus:bg-white"
                placeholder="John Doe"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Mobile Number</label>
              <input 
                required type="tel" name="mobile" value={formData.mobile} onChange={handleChange}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 outline-none transition-all bg-slate-50 text-sm focus:bg-white"
                placeholder="+91 99742 21322"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Preferred Time Slot</label>
              <select 
                required name="timeSlot" value={formData.timeSlot} onChange={handleChange}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 outline-none transition-all bg-slate-50 text-sm focus:bg-white"
              >
                <option value="">Select Time</option>
                <option value="Morning (9AM - 12PM)">Morning (9AM - 12PM)</option>
                <option value="Afternoon (12PM - 4PM)">Afternoon (12PM - 4PM)</option>
                <option value="Evening (4PM - 8PM)">Evening (4PM - 8PM)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Full Address (Ahmedabad Only)</label>
              <textarea 
                required name="address" value={formData.address} onChange={handleChange} rows={3}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 outline-none transition-all bg-slate-50 text-sm focus:bg-white resize-none"
                placeholder="House/Flat No, Building, Street, Area, Pincode"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Payment Method</label>
              <select 
                required name="paymentMethod" value={formData.paymentMethod} onChange={handleChange}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-600 outline-none transition-all bg-slate-50 text-sm focus:bg-white"
              >
                <option value="">Select Payment Method</option>
                <option value="Online">Online (UPI / Wallet)</option>
                <option value="Card">Credit / Debit Card</option>
                <option value="Cash">Cash on Repair</option>
              </select>
            </div>

            <div className="bg-amber-50 text-amber-800 p-3 flex rounded-xl items-center text-xs font-medium border border-amber-200">
               ⚠️ Payment is only required after your phone is repaired and in your hands.
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold mt-4 shadow-xl shadow-blue-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Confirm Booking"}
            </button>
            
            <button 
              type="button" 
              onClick={() => setStep(1)} 
              className="w-full py-3 text-slate-500 font-bold text-sm flex justify-center items-center gap-2 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft size={16} /> Back to Price Check
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
