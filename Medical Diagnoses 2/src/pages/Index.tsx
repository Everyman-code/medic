// Abdullah Oussan | Abdullah Corp
import { motion } from "framer-motion";
import { Activity, Stethoscope, Brain, Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/Disclaimer";
import { Footer } from "@/components/Footer";
import { PulseLine } from "@/components/PulseLine";
import { useNavigate } from "react-router-dom";

const FloatingIcon = ({ icon: Icon, delay, className }: { icon: any; delay: number; className?: string }) => (
  <motion.div
    className={`absolute opacity-10 ${className}`}
    animate={{ y: [-10, 10, -10] }}
    transition={{ duration: 4, repeat: Infinity, delay, ease: "easeInOut" }}
  >
    <Icon className="h-16 w-16 text-medical-teal" />
  </motion.div>
);

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden medical-gradient-subtle">
      {/* Floating medical icons */}
      <FloatingIcon icon={Heart} delay={0} className="top-20 left-[10%]" />
      <FloatingIcon icon={Brain} delay={1} className="top-40 right-[15%]" />
      <FloatingIcon icon={Stethoscope} delay={0.5} className="bottom-32 left-[20%]" />
      <FloatingIcon icon={Activity} delay={1.5} className="bottom-20 right-[10%]" />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4">
        {/* Logo / Brand */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-4 flex items-center gap-2"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl medical-gradient shadow-lg">
            <Stethoscope className="h-6 w-6 text-white" />
          </div>
          <span className="font-display text-xl font-bold text-primary">DiagnosAI</span>
        </motion.div>

        {/* Pulse line */}
        <PulseLine />

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl text-center"
        >
          <h1 className="font-display text-5xl font-bold leading-tight tracking-tight text-primary sm:text-6xl">
            Describe your symptoms.
            <br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Get an AI diagnosis.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg text-muted-foreground">
            Tell us how you feel in plain language. Our AI asks smart follow-up questions, then delivers the top 10 most likely conditions — ranked by probability.
          </p>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="mt-10"
        >
          <Button
            size="lg"
            onClick={() => navigate("/diagnose")}
            className="medical-gradient h-14 px-8 text-lg font-semibold text-white shadow-xl hover:shadow-2xl transition-all hover:scale-105 rounded-2xl gap-2"
          >
            Start Diagnosis <ArrowRight className="h-5 w-5" />
          </Button>
        </motion.div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-12 w-full max-w-lg"
        >
          <Disclaimer />
        </motion.div>
      </div>
      <Footer />
    </div>
  );
};

export default Index;
