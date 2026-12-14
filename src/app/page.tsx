import { FloatingHeader } from "@/components/FloatingHeader";
import { HeroShowcase } from "@/components/HeroShowcase";
import { SplitSignatureMenu } from "@/components/SplitSignatureMenu";
import { FirstSliceExperience } from "@/components/FirstSliceExperience";
import { CraftStepper } from "@/components/CraftStepper";
import { CravingSelector } from "@/components/CravingSelector";
import { Footer } from "@/components/Footer";
import { OrderDrawer } from "@/components/OrderDrawer";

export default function HomePage() {
  return (
    <>
      <FloatingHeader />
      <main>
        <HeroShowcase />
        <SplitSignatureMenu />
        <FirstSliceExperience />
        <CraftStepper />
        <CravingSelector />
      </main>
      <Footer />
      <OrderDrawer />
    </>
  );
}
