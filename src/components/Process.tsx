export default function Process() {
  const steps = [
    { num: "01", title: "Book Online", desc: "Select device and issue" },
    { num: "02", title: "Technician Assigned", desc: "Get mechanic details" },
    { num: "03", title: "Doorstep Visit", desc: "Repair at your location" },
    { num: "04", title: "Repair Completed", desc: "Pay after satisfaction" },
  ];

  return (
    <section className="py-24 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight">How It Works</h2>
          <p className="text-slate-400 text-lg">A simple, transparent process to get your phone fixed.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <div key={i} className="relative flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-xl font-bold text-blue-500 mb-6 border border-slate-700">
                {step.num}
              </div>
              <h4 className="text-lg font-bold mb-2">{step.title}</h4>
              <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
              
              {/* Connector Line (hidden on mobile for simpler layout, visible on desktop) */}
              {i !== steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[60%] w-full h-[1px] bg-slate-800" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
