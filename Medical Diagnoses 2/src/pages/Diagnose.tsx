// Abdullah Oussan | Abdullah Corp
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Stethoscope, Send, Activity, Brain, Heart, ArrowRight, RotateCcw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Disclaimer } from "@/components/Disclaimer";
import { Footer } from "@/components/Footer";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type DiagnosisResult = {
  condition: string;
  percentage: number;
  explanation: string;
};

type Question = {
  question: string;
  type: "text" | "yesno" | "scale";
};

type Step = "symptoms" | "questions" | "analyzing" | "results";

const severityColor = (pct: number) => {
  if (pct >= 40) return "bg-severity-high";
  if (pct >= 20) return "bg-severity-medium";
  return "bg-severity-low";
};

const AnalyzingState = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="flex flex-col items-center justify-center py-20 gap-6"
  >
    <div className="relative">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>
        <Activity className="h-16 w-16 text-accent" />
      </motion.div>
      <motion.div
        className="absolute -top-2 -right-2"
        animate={{ scale: [1, 1.3, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <Brain className="h-8 w-8 text-primary" />
      </motion.div>
      <motion.div
        className="absolute -bottom-2 -left-2"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
      >
        <Heart className="h-8 w-8 text-destructive" />
      </motion.div>
    </div>
    <div className="text-center">
      <h2 className="font-display text-2xl font-bold text-primary">Analyzing your symptoms...</h2>
      <p className="mt-2 text-muted-foreground">Our AI is reviewing your responses and generating a diagnosis.</p>
    </div>
  </motion.div>
);

const FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/diagnose`;

const Diagnose = () => {
  const [step, setStep] = useState<Step>("symptoms");
  const [symptoms, setSymptoms] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [results, setResults] = useState<DiagnosisResult[]>([]);
  const [conversationHistory, setConversationHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const callAI = async (payload: any) => {
    const resp = await fetch(FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      toast.error(err.error || "Something went wrong.");
      return null;
    }
    return resp.json();
  };

  const handleSymptomsSubmit = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    try {
      const data = await callAI({ phase: "questions", symptoms });
      if (!data) return;
      setQuestions(data.questions || []);
      setConversationHistory([{ role: "user", content: symptoms }]);
      setStep("questions");
    } catch {
      toast.error("Failed to connect to AI.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = async () => {
    if (!currentAnswer.trim()) return;
    const newAnswers = [...answers, currentAnswer];
    setAnswers(newAnswers);
    const newHistory = [
      ...conversationHistory,
      { role: "assistant", content: questions[currentQuestionIndex].question },
      { role: "user", content: currentAnswer },
    ];
    setConversationHistory(newHistory);
    setCurrentAnswer("");

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((i) => i + 1);
    } else {
      setStep("analyzing");
      setLoading(true);
      try {
        const data = await callAI({
          phase: "diagnose",
          symptoms,
          conversation: newHistory,
        });
        if (!data) { setStep("questions"); return; }
        setResults(data.diagnoses || []);
        setStep("results");
      } catch {
        toast.error("Failed to get diagnosis.");
        setStep("questions");
      } finally {
        setLoading(false);
      }
    }
  };

  const resetFlow = () => {
    setStep("symptoms");
    setSymptoms("");
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setCurrentAnswer("");
    setResults([]);
    setConversationHistory([]);
  };

  return (
    <div className="min-h-screen flex flex-col medical-gradient-subtle">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50 backdrop-blur-sm bg-background/70">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg medical-gradient">
            <Stethoscope className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-lg font-bold text-primary">DiagnosAI</span>
        </button>
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-2 text-muted-foreground">
          <ArrowLeft className="h-4 w-4" /> Home
        </Button>
      </header>

      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-8">
        <AnimatePresence mode="wait">
          {/* Step 1: Symptoms */}
          {step === "symptoms" && (
            <motion.div
              key="symptoms"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h1 className="font-display text-3xl font-bold text-primary">What are you experiencing?</h1>
                <p className="mt-2 text-muted-foreground">Describe your symptoms in your own words. Be as detailed as possible.</p>
              </div>

              <Disclaimer compact />

              <div className="glass-card p-6 space-y-4">
                <Textarea
                  placeholder="e.g. I've had a persistent headache for 3 days, mostly on the right side. I also feel dizzy when I stand up and have been more tired than usual..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="min-h-[160px] border-0 bg-transparent text-base resize-none focus-visible:ring-0 placeholder:text-muted-foreground/50"
                />
                <div className="flex justify-end">
                  <Button
                    onClick={handleSymptomsSubmit}
                    disabled={!symptoms.trim() || loading}
                    className="medical-gradient text-white rounded-xl gap-2 h-11 px-6"
                  >
                    {loading ? "Analyzing..." : "Continue"} <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Questions */}
          {step === "questions" && questions.length > 0 && (
            <motion.div
              key="questions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Follow-up Questions</span>
                <span className="font-medium">Question {currentQuestionIndex + 1} of {questions.length}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full medical-gradient rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>

              <div className="glass-card p-6 space-y-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestionIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="text-lg font-medium text-foreground mb-4">
                      {questions[currentQuestionIndex].question}
                    </p>

                    {questions[currentQuestionIndex].type === "yesno" ? (
                      <div className="flex gap-3">
                        <Button
                          variant={currentAnswer === "Yes" ? "default" : "outline"}
                          onClick={() => setCurrentAnswer("Yes")}
                          className="flex-1 h-12 rounded-xl"
                        >
                          Yes
                        </Button>
                        <Button
                          variant={currentAnswer === "No" ? "default" : "outline"}
                          onClick={() => setCurrentAnswer("No")}
                          className="flex-1 h-12 rounded-xl"
                        >
                          No
                        </Button>
                      </div>
                    ) : questions[currentQuestionIndex].type === "scale" ? (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                            <button
                              key={n}
                              onClick={() => setCurrentAnswer(String(n))}
                              className={`flex-1 h-10 rounded-lg text-sm font-medium transition-all ${
                                currentAnswer === String(n)
                                  ? "medical-gradient text-white shadow-md"
                                  : "bg-muted hover:bg-muted/80 text-muted-foreground"
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Mild</span>
                          <span>Severe</span>
                        </div>
                      </div>
                    ) : (
                      <Input
                        placeholder="Type your answer..."
                        value={currentAnswer}
                        onChange={(e) => setCurrentAnswer(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAnswerSubmit()}
                        className="h-12 rounded-xl"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="flex justify-end">
                  <Button
                    onClick={handleAnswerSubmit}
                    disabled={!currentAnswer.trim() || loading}
                    className="medical-gradient text-white rounded-xl gap-2 h-11 px-6"
                  >
                    {currentQuestionIndex < questions.length - 1 ? "Next" : "Get Diagnosis"}
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Analyzing */}
          {step === "analyzing" && <AnalyzingState key="analyzing" />}

          {/* Step 4: Results */}
          {step === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <Disclaimer compact />

              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-primary">Diagnosis Results</h2>
                <p className="mt-2 text-muted-foreground">Top 10 most likely conditions based on your symptoms</p>
              </div>

              <div className="space-y-3">
                {results.map((r, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-5"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted font-display font-bold text-sm text-muted-foreground">
                          {i + 1}
                        </span>
                        <h3 className="font-display font-semibold text-foreground text-lg">{r.condition}</h3>
                      </div>
                      <span className="font-display font-bold text-lg text-primary">{r.percentage}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-muted overflow-hidden mb-3">
                      <motion.div
                        className={`h-full rounded-full ${severityColor(r.percentage)}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${r.percentage}%` }}
                        transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">{r.explanation}</p>
                  </motion.div>
                ))}
              </div>

              <Button onClick={resetFlow} className="w-full h-12 rounded-xl gap-2 medical-gradient text-white">
                <RotateCcw className="h-4 w-4" /> New Diagnosis
              </Button>

              <Disclaimer />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
};

export default Diagnose;
