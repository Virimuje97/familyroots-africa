export default function Hero() {
  return (
    <section className="bg-gradient-to-b from-[#114B3A] to-[#0B3227] text-white">
      <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-12 items-center">

        {/* Left */}

        <div>

          <div className="inline-block px-4 py-2 rounded-full bg-[#C79A2B]/20 border border-[#C79A2B] text-[#F5D37A] mb-6">
            Preserving African Heritage
          </div>

          <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
            Your Family.
            <br />
            Your Heritage.
            <br />
            Forever.
          </h1>

          <p className="mt-8 text-lg text-gray-200 leading-8 max-w-xl">
            FamilyRoots Africa is a modern genealogy platform designed to
            preserve family history, stories, photographs, cultural identity,
            and traditions for generations to come.
          </p>

          <div className="flex gap-5 mt-10">

            <button className="px-8 py-4 rounded-xl bg-[#C79A2B] hover:scale-105 transition font-semibold">
              Create Family
            </button>

            <button className="px-8 py-4 rounded-xl border border-white hover:bg-white hover:text-[#114B3A] transition">
              Explore Demo
            </button>

          </div>

        </div>

        {/* Right */}

        <div className="flex justify-center">

          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">

            <h2 className="text-[#114B3A] text-2xl font-bold mb-8">
              Mariine Family
            </h2>

            <div className="space-y-5">

              <div className="flex justify-center">
                <div className="bg-[#114B3A] text-white rounded-xl px-5 py-3">
                  👵 Koturumbu
                </div>
              </div>

              <div className="flex justify-center text-gray-400">
                │
              </div>

              <div className="flex justify-center">
                <div className="bg-[#C79A2B] text-white rounded-xl px-5 py-3">
                  👨 Elia Mariine
                </div>
              </div>

              <div className="flex justify-center text-gray-400">
                │
              </div>

              <div className="flex justify-center">
                <div className="bg-[#114B3A] text-white rounded-xl px-5 py-3">
                  👨 Virimuje Doctor Mariine
                </div>
              </div>

            </div>

            <div className="mt-10 p-4 rounded-xl bg-[#F7F3EB]">

              <h3 className="text-[#114B3A] font-semibold mb-2">
                Cultural Intelligence
              </h3>

              <p className="text-gray-600 text-sm">
                ✓ Maternal Clan Validation
                <br />
                ✓ Future Oruzo Support
                <br />
                ✓ Family Approval Workflow
                <br />
                ✓ African Heritage Preservation
              </p>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}