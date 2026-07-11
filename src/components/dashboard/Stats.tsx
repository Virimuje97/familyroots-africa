const stats = [
  {
    number: "1",
    label: "Family",
    color: "bg-[#114B3A]",
  },
  {
    number: "3",
    label: "Generations",
    color: "bg-[#C79A2B]",
  },
  {
    number: "12",
    label: "Members",
    color: "bg-[#114B3A]",
  },
  {
    number: "4",
    label: "Pending Approvals",
    color: "bg-[#C79A2B]",
  },
];

export default function Stats() {
  return (
    <section className="py-16">

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

        {stats.map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition"
          >
            <div
              className={`${item.color} text-white w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold mx-auto`}
            >
              {item.number}
            </div>

            <h3 className="mt-6 text-xl font-bold text-[#114B3A]">
              {item.label}
            </h3>
          </div>
        ))}

      </div>
    </section>
  );
}