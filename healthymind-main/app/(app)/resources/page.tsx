import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const resources = [
  "Managing exam pressure",
  "Grounding when anxiety spikes",
  "Homesickness support guide",
  "When burnout stops feeling temporary",
  "Sleep reset for intense academic weeks",
  "Campus crisis support"
];

export default function ResourcesPage() {
  return (
    <div className="grid gap-6">
      <Card className="p-6">
        <h2 className="text-2xl font-semibold">Resource library</h2>
        <Input className="mt-4" placeholder="Search resources" />
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resources.map((resource) => (
          <Card key={resource} className="p-6">
            <p className="font-semibold">{resource}</p>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">Institution-ready wellbeing content with room for campus-specific links and follow-up actions.</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
