import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Search, Package, Clock, CheckCircle2, XCircle, ChevronRight, Loader2, Star, Phone } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { auth } from "../lib/firebase";
import { RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut, User } from "firebase/auth";

export default function Status() {
  const [bookingId, setBookingId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<any>(null);

  const [searchMethod, setSearchMethod] = useState<'id' | 'mobile'>('id');
  const [mobileNumber, setMobileNumber] = useState("");
  const [userBookings, setUserBookings] = useState<any[]>([]);

  // Feedback State
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.phoneNumber) {
        // Automatically fetch bookings if user is logged in
        let num = currentUser.phoneNumber;
        if (num.startsWith('+91')) num = num.substring(3);
        setMobileNumber(num);
        fetchUserBookings(num, currentUser);
      }
    });

    return () => unsub();
  }, []);

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
      });
    }
  };

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      setupRecaptcha();
      const phoneNumber = mobileNumber.startsWith('+') ? mobileNumber : `+91${mobileNumber}`;
      const appVerifier = (window as any).recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      setConfirmationResult(result);
      setOtpSent(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to send OTP.");
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
        (window as any).recaptchaVerifier = undefined;
      }
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    setError("");
    setLoading(true);
    try {
      const result = await confirmationResult.confirm(otpCode);
      const user = result.user;
      setUser(user);
      setOtpSent(false);
    } catch (err: any) {
      console.error(err);
      setError("Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setUserBookings([]);
    setMobileNumber("");
    setOtpSent(false);
    setOtpCode("");
    setBooking(null);
  };

  const fetchUserBookings = async (mobileToFetch: string, currentUser: User | null) => {
     setLoading(true);
     setError("");
     try {
       // In a real app, pass the Firebase ID token in headers:
       // const token = await currentUser?.getIdToken();
       const res = await fetch(`/api/bookings/user/${mobileToFetch}`);
       if (!res.ok) throw new Error("Failed to fetch your bookings.");
       const data = await res.json();
       if (data.length === 0) throw new Error("No bookings found for this mobile number.");
       setUserBookings(data);
     } catch (err: any) {
       setError(err.message);
     } finally {
       setLoading(false);
     }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setBooking(null);
    setUserBookings([]);

    try {
      if (searchMethod === 'id') {
        if (!bookingId.trim()) return;
        const res = await fetch(`/api/bookings/status/${bookingId.trim()}`);
        if (!res.ok) {
          if (res.status === 404) throw new Error("Booking not found. Please check your Booking ID.");
          throw new Error("Failed to fetch booking status.");
        }
        const data = await res.json();
        setBooking(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="text-amber-500" size={32} />;
      case "confirmed": return <Package className="text-blue-500" size={32} />;
      case "completed": return <CheckCircle2 className="text-emerald-500" size={32} />;
      case "cancelled": return <XCircle className="text-red-500" size={32} />;
      default: return <Clock className="text-slate-500" size={32} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Pending Confirmation";
      case "confirmed": return "Repair Scheduled";
      case "completed": return "Repair Completed";
      case "cancelled": return "Cancelled";
      default: return "Unknown Status";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-amber-50 text-amber-700 border-amber-200";
      case "confirmed": return "bg-blue-50 text-blue-700 border-blue-200";
      case "completed": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "cancelled": return "bg-red-50 text-red-700 border-red-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const submitFeedback = async () => {
    if (!booking || rating === 0) return;
    setLoadingFeedback(true);
    try {
      const res = await fetch(`/api/bookings/${booking.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, review: reviewText }),
      });
      if (res.ok) {
        setBooking({ ...booking, reviewSubmitted: true });
        alert("Thank you for your feedback!");
      } else {
        alert("Failed to submit feedback.");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong!");
    } finally {
      setLoadingFeedback(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Helmet>
        <title>Track Repair Status | NearMobileRepair</title>
        <meta name="description" content="Track your doorstep mobile repair status with your booking ID." />
      </Helmet>
      
      <Header />

      <main className="flex-grow pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Track Your Repair</h1>
          <p className="text-slate-500">Enter your Booking ID or Mobile Number to check real-time progress.</p>
        </div>

        <div className="flex justify-center gap-4 mb-8">
          <button 
            onClick={() => { setSearchMethod('id'); setError(""); setUserBookings([]); setBooking(null); }}
            className={`px-6 py-2 rounded-full font-bold text-sm transition-all ${searchMethod === 'id' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
          >
            By Booking ID
          </button>
          <button 
            onClick={() => { setSearchMethod('mobile'); setError(""); setUserBookings([]); setBooking(null); }}
            className={`px-6 py-2 rounded-full font-bold text-sm transition-all ${searchMethod === 'mobile' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
          >
            By Mobile Number (Secure)
          </button>
        </div>

        {searchMethod === 'mobile' && user ? (
          <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 text-center mb-8 shadow-sm">
             <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={32} />
             <h3 className="font-bold text-emerald-900 mb-1">Verified User</h3>
             <p className="text-emerald-700 text-sm mb-4">You are logged in with {user.phoneNumber}</p>
             <button onClick={handleLogout} className="text-xs font-bold bg-white text-slate-700 px-4 py-2 rounded-full shadow-sm hover:shadow transition-shadow">Logout</button>
          </div>
        ) : searchMethod === 'mobile' && !user ? (
          <div className="mb-8 p-6 bg-white rounded-[32px] shadow-sm border border-slate-100">
             <h3 className="font-bold text-slate-900 mb-4 text-center">Login with Phone Number</h3>
             {!otpSent ? (
               <form onSubmit={sendOtp}>
                 <div className="relative flex items-center shadow-inner rounded-xl bg-slate-50 overflow-hidden border border-slate-200">
                    <div className="pl-4 text-slate-400">
                      <Phone size={20} />
                    </div>
                    <span className="pl-3 font-bold text-slate-500">+91</span>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="Enter Mobile No."
                      className="w-full p-4 pl-2 outline-none text-slate-900 bg-transparent font-medium"
                      required
                    />
                    <button
                      type="submit"
                      disabled={loading || !mobileNumber}
                      className="px-6 py-4 bg-slate-900 text-white font-bold hover:bg-slate-800 transition disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin shrink-0" size={20} /> : "Send OTP"}
                    </button>
                 </div>
                 <div id="recaptcha-container"></div>
               </form>
             ) : (
               <form onSubmit={verifyOtp}>
                 <div className="relative flex items-center shadow-inner rounded-xl bg-slate-50 overflow-hidden border border-slate-200">
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="w-full p-4 pl-6 outline-none text-slate-900 bg-transparent font-bold tracking-widest"
                      required
                    />
                    <button
                      type="submit"
                      disabled={loading || !otpCode}
                      className="px-6 py-4 bg-blue-600 text-white font-bold hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin shrink-0" size={20} /> : "Verify Origin"}
                    </button>
                 </div>
               </form>
             )}
             {error && <p className="text-red-500 font-medium mt-4 text-center text-sm">{error}</p>}
          </div>
        ) : (
          <form onSubmit={handleSearch} className="mb-8">
            <div className="relative flex items-center shadow-lg rounded-2xl bg-white overflow-hidden border border-slate-200">
              <div className="pl-6 text-slate-400">
                <Search size={22} />
              </div>
              <input
                type="text"
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                placeholder="Enter Booking ID (e.g., 6tx8k2)"
                className="w-full p-5 pl-4 outline-none text-slate-900 bg-transparent font-medium"
              />
              <button
                type="submit"
                disabled={loading || !bookingId}
                className="px-8 py-5 bg-blue-600 text-white font-bold hover:bg-blue-700 transition disabled:opacity-50 flex items-center h-full"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : "Track"}
              </button>
            </div>
            {error && <p className="text-red-500 font-medium mt-4 text-center">{error}</p>}
          </form>
        )}

        {/* Display Single Booking (ID Search) */}
        {booking && (
          <div className="bg-white rounded-[32px] p-8 md:p-10 shadow-xl border border-slate-100 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row items-center gap-6 justify-between border-b border-slate-100 pb-8">
              <div className="text-center md:text-left">
                <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Booking #{booking.id}</p>
                <h2 className="text-2xl font-bold text-slate-900">{booking.brand} {booking.model}</h2>
                <p className="text-slate-500 mt-1">Issue: {booking.issue}</p>
              </div>
              <div className={`px-6 py-3 rounded-full border font-bold flex items-center gap-3 ${getStatusColor(booking.status)}`}>
                {getStatusIcon(booking.status)}
                {getStatusText(booking.status)}
              </div>
            </div>

            <div className="relative">
              <div className="absolute top-0 bottom-0 left-6 w-0.5 bg-slate-100 hidden sm:block"></div>
              <div className="space-y-6 sm:space-y-8 relative">
                
                <div className="flex items-center gap-4 sm:gap-6">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 ${['pending', 'confirmed', 'completed'].includes(booking.status) ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Booking Received</h4>
                    <p className="text-sm text-slate-500">We have received your repair request.</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-6">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 ${['confirmed', 'completed'].includes(booking.status) ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <Package size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Repair Scheduled</h4>
                    <p className="text-sm text-slate-500">Our technician is assigned and will arrive as per schedule.</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-6">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 ${booking.status === 'completed' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Repair Completed</h4>
                    <p className="text-sm text-slate-500">Your device has been repaired successfully.</p>
                  </div>
                </div>

                {/* Feedback Form */}
                {booking.status === 'completed' && !booking.reviewSubmitted && (
                  <div className="mt-8 ml-0 sm:ml-12 bg-white shadow-lg border border-slate-100 rounded-3xl p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Rate Your Repair</h3>
                    <p className="text-sm text-slate-500 mb-4">How was your doorstep repair experience with {booking.brand} {booking.model}?</p>
                    <div className="flex gap-2 text-slate-200 mb-4">
                      {[1, 2, 3, 4, 5].map(starValue => (
                        <button key={starValue} type="button" onClick={() => setRating(starValue)} className={`hover:text-yellow-400 transition-colors ${rating >= starValue ? 'text-yellow-400' : ''}`}>
                          <Star size={36} fill={rating >= starValue ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                    <textarea 
                      value={reviewText} onChange={e => setReviewText(e.target.value)} 
                      placeholder="Write your feedback... (Optional)" 
                      className="w-full p-4 rounded-xl border border-slate-200 hover:border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none text-sm mb-4 bg-slate-50 focus:bg-white transition-all shadow-inner" rows={3}>
                    </textarea>
                    <button onClick={submitFeedback} disabled={rating === 0 || loadingFeedback} className="w-full bg-slate-900 text-white font-bold py-3 px-6 rounded-xl hover:bg-slate-800 transition disabled:opacity-50 flex items-center justify-center gap-2">
                      {loadingFeedback ? <Loader2 className="animate-spin" size={18} /> : "Submit Feedback"}
                    </button>
                  </div>
                )}
                
                {booking.status === 'completed' && booking.reviewSubmitted && (
                  <div className="mt-8 ml-0 sm:ml-12 bg-emerald-50 border border-emerald-100 rounded-3xl p-6 text-center">
                    <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={32} />
                    <h3 className="font-bold text-emerald-900">Thank you for your review!</h3>
                    <p className="text-sm text-emerald-700">We appreciate your feedback.</p>
                  </div>
                )}

              </div>
            </div>

          </div>
        )}

        {/* Display Multiple Bookings (Mobile Search) */}
        {userBookings.length > 0 && (
          <div className="space-y-6">
            <h3 className="font-bold text-slate-900 text-lg mb-4">Your Recent Bookings</h3>
            {userBookings.map((b) => (
              <div key={b.id} className="bg-white rounded-[32px] p-6 shadow-md border border-slate-100 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Booking #{b.id}</p>
                    <h4 className="text-xl font-bold text-slate-900">{b.brand} {b.model}</h4>
                    <p className="text-slate-500 text-sm mt-1">{b.issue}</p>
                  </div>
                  <div className={`px-4 py-2 rounded-full border font-bold text-sm flex items-center gap-2 shrink-0 ${getStatusColor(b.status)}`}>
                    {getStatusText(b.status)}
                  </div>
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={() => {
                      setSearchMethod('id');
                      setBookingId(b.id);
                      setBooking(b);
                      setUserBookings([]);
                    }}
                    className="text-blue-600 font-bold text-sm hover:underline flex items-center gap-1"
                  >
                    View Details <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
