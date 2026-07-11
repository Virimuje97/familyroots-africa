export default function Footer() {
  return (
    <footer className="bg-[#114B3A] text-white mt-20">

      <div className="max-w-7xl mx-auto px-6 py-16 grid lg:grid-cols-4 gap-10">

        <div>

          <h2 className="text-3xl font-bold text-[#C79A2B]">
            FamilyRoots
          </h2>

          <p className="tracking-[5px] uppercase text-sm">
            Africa
          </p>

          <p className="mt-6 text-gray-300 leading-7">
            Preserving African family history,
            genealogy,
            traditions,
            and cultural identity for generations.
          </p>

        </div>

        <div>

          <h3 className="font-bold text-[#C79A2B] mb-4">
            Platform
          </h3>

          <ul className="space-y-3 text-gray-300">
            <li>Dashboard</li>
            <li>Family Tree</li>
            <li>Stories</li>
            <li>Photos</li>
            <li>Timeline</li>
          </ul>

        </div>

        <div>

          <h3 className="font-bold text-[#C79A2B] mb-4">
            Heritage
          </h3>

          <ul className="space-y-3 text-gray-300">
            <li>Clans</li>
            <li>Ijaanda</li>
            <li>Oruzo</li>
            <li>Culture Engine</li>
            <li>Validation</li>
          </ul>

        </div>

        <div>

          <h3 className="font-bold text-[#C79A2B] mb-4">
            Future
          </h3>

          <ul className="space-y-3 text-gray-300">
            <li>AI Restoration</li>
            <li>Messaging</li>
            <li>Events</li>
            <li>DNA Integration</li>
            <li>Family Book</li>
          </ul>

        </div>

      </div>

      <div className="border-t border-white/20">

        <div className="max-w-7xl mx-auto px-6 py-6 flex justify-between">

          <p className="text-gray-400">
            © 2026 FamilyRoots Africa
          </p>

          <p className="text-gray-400">
            Built with ❤️ for African Heritage
          </p>

        </div>

      </div>

    </footer>
  );
}