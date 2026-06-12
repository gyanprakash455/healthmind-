import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Input } from "@/components/ui/input";

export default function DemoPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading 
        eyebrow="For Universities" 
        title="Book a Platform Demo" 
        description="See how MindCampus can modernize wellbeing support for your institution." 
        align="center"
      />
      
      <Card className="mt-10 p-6 sm:p-8">
        <form className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="first-name" className="text-sm font-medium leading-none">First name</label>
              <Input id="first-name" required />
            </div>
            <div className="space-y-2">
              <label htmlFor="last-name" className="text-sm font-medium leading-none">Last name</label>
              <Input id="last-name" required />
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="work-email" className="text-sm font-medium leading-none">Work email</label>
            <Input id="work-email" type="email" required />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="institution" className="text-sm font-medium leading-none">Institution name</label>
            <Input id="institution" required />
          </div>
          
          <Button type="button" className="w-full">
            Request Demo
          </Button>
        </form>
      </Card>
    </section>
  );
}
