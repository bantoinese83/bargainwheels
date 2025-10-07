import { Header } from '@/components/header';
import { CompareProvider } from '@/context/CompareContext';
import { CompareTray } from '@/components/compare-tray';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CompareProvider>
        <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex-1">{children}</main>
        <CompareTray />
        </div>
    </CompareProvider>
  );
}
