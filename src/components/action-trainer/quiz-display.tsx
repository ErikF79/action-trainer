
"use client";

import { useSettings } from "@/contexts/settings-context";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle, HelpCircle, XCircle } from "lucide-react";

export function QuizDisplay() {
  const { quizSettings, handleAnswer } = useSettings();
  const { questions, currentQuestionIndex, teams } = quizSettings;

  const currentQuestion = questions[currentQuestionIndex];

  if (!currentQuestion) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold">Nessuna domanda caricata.</h2>
        <p className="text-muted-foreground">Vai nel pannello di controllo per inserire le domande del quiz.</p>
      </div>
    );
  }

  const getOptionClass = (optionIndex: number) => {
    const { status, correctAnswerIndex, incorrectAttempts } = currentQuestion;
    const isThisCorrect = optionIndex === correctAnswerIndex;

    if (status === 'correct') {
      return isThisCorrect
        ? "bg-primary text-primary-foreground border-primary" // Correct answer style
        : "bg-background/20 text-muted-foreground border-destructive/50"; // Incorrect options after solved
    }

    if (incorrectAttempts.includes(optionIndex)) {
      return "bg-destructive/80 text-destructive-foreground border-destructive"; // Selected incorrect answer
    }
    
    // Default, unanswered state
    return "bg-accent/10 text-accent hover:bg-accent/20 border-accent/30";
  };
  
  const getStatusIcon = () => {
    switch (currentQuestion.status) {
        case 'correct':
            return <CheckCircle className="w-8 h-8 text-primary" />;
        default:
            const hasIncorrectAttempts = currentQuestion.incorrectAttempts.length > 0;
            if(hasIncorrectAttempts) {
                return <XCircle className="w-8 h-8 text-destructive" />;
            }
            return <HelpCircle className="w-8 h-8 text-muted-foreground" />;
    }
  };
  
  const answeredByTeam = currentQuestion.answeredBy ? teams.find(t => t.id === currentQuestion.answeredBy) : null;

  return (
    <div className="w-full h-full flex flex-col items-stretch justify-center gap-4 md:gap-8">
       <div className="w-full flex justify-around items-center px-4 flex-wrap gap-2 md:gap-4">
          {teams.map(team => (
            <div 
              key={team.id} 
              className="text-center p-2 md:p-4 bg-card rounded-xl shadow-md min-w-[120px] flex-1 border-b-4 transition-shadow"
              style={{ borderColor: team.color, boxShadow: `0 6px 20px -8px ${team.color}80` }}
            >
                <h3 
                  className="text-md md:text-lg coach:text-2xl font-semibold truncate"
                  style={{ color: team.color }}
                >
                  {team.name}
                </h3>
                <p 
                  className="text-2xl md:text-4xl coach:text-6xl font-bold tnum"
                  style={{ color: team.color }}
                >
                  {team.score}
                </p>
            </div>
          ))}
      </div>

       <Card className="w-full shadow-2xl flex-1 flex flex-col">
        <CardHeader className="text-center relative">
          <CardTitle className="text-2xl md:text-4xl coach:text-5xl xl:coach:text-6xl font-bold leading-tight">{currentQuestion.text}</CardTitle>
          <div className="absolute top-2 right-2 md:top-4 md:right-4">
            {getStatusIcon()}
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 mt-4 h-full">
            {currentQuestion.options.map((option, index) => (
              <Button
                key={index}
                onClick={() => handleAnswer(index)}
                className={cn(
                  "h-auto py-3 md:py-4 coach:py-6 text-md md:text-xl coach:text-2xl xl:coach:text-3xl whitespace-normal text-left justify-start items-center",
                  "flex-1 border-2 transition-all", 
                  getOptionClass(index)
                )}
                disabled={currentQuestion.status === 'correct' || currentQuestion.incorrectAttempts.includes(index)}
              >
                <span className="mr-4 font-bold">{String.fromCharCode(65 + index)}:</span>
                <span className="flex-1">{option}</span>
              </Button>
            ))}
          </div>
        </CardContent>
        {currentQuestion.status !== 'unanswered' && (
            <CardFooter className="flex-col items-center gap-2 pt-6">
                <p className="text-lg coach:text-3xl font-semibold">
                    {currentQuestion.status === 'correct' ? 'Risposta Esatta!' : 'Risposta Sbagliata!'}
                </p>
                {answeredByTeam && (
                     <div className="flex items-center gap-2 text-muted-foreground">
                        <span>Risposto da:</span>
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: answeredByTeam.color }} />
                        <span>{answeredByTeam.name}</span>
                    </div>
                )}
            </CardFooter>
        )}
      </Card>
    </div>
  );
}
