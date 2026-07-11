const actions = [
  {
    icon: "👤",
    title: "Add Family Member",
    description: "Create a new person in your family tree",
  },
  {
    icon: "📷",
    title: "Upload Photos",
    description: "Preserve family memories forever",
  },
  {
    icon: "📖",
    title: "Write Story",
    description: "Record family history and traditions",
  },
  {
    icon: "🌳",
    title: "Open Family Tree",
    description: "Explore your complete genealogy",
  },
  {
    icon: "✔️",
    title: "Pending Approvals",
    description: "Approve new family members",
  },
  {
    icon: "💬",
    title: "Family Messages",
    description: "Chat with relatives and family groups",
  },
];

export default function QuickActions() {
  return (
    <section>

      <div className="mb-10">

        <h2 className="text-4xl font-bold text-[#114B3A]">
          Quick Actions
        </h2>

        <p className="text-gray-600 mt-2">
          Everything you need to build and preserve your family's history.
        </p>

      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

        {actions.map((action) => (
          <div
            key={action.title}
            className="bg-white rounded-2xl p-8 shadow-md hover:shadow-xl transition hover:-translate-y-2 cursor-pointer border border-gray-100"
          >
            <div className="text-5xl mb-5">{action.icon}</div>

            <h3 className="text-2xl font-bold text-[#114B3A] mb-3">
              {action.title}
            </h3>

            <p className="text-gray-600">
              {action.description}
            </p>
          </div>
        ))}

      </div>

    </section>
  );
}