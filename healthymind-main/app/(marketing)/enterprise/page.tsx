import { EnterpriseLanding } from '@/components/marketing/EnterpriseLanding';
import { UniversityCheckout } from '@/components/marketing/UniversityCheckout';

export const metadata = {
  title: 'Enterprise | MindCampus',
  description: 'Deploy world-class mental health support to thousands of students instantly.',
};

export default function EnterprisePage() {
  return (
    <div className="min-h-screen bg-background pt-20 pb-20">
      <EnterpriseLanding />
      <div className="mt-20">
        <UniversityCheckout />
      </div>
    </div>
  );
}
