
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSettings, type QuizQuestion, type QuizQuestionData } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RefreshCw, ArrowLeft, ArrowRight, Plus, Trash2, Download, Upload } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '../ui/dialog';
import { ContentLibrary } from './content-library';
import { TurnModeSelector } from './turn-mode-selector';

const QuestionEditor = ({ question, onUpdate, onDelete }: { question: QuizQuestion, onUpdate: (q: QuizQuestion) => void, onDelete: () => void }) => {

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({ ...question, text: e.target.value });
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...question.options];
    newOptions[index] = value;
    onUpdate({ ...question, options: newOptions });
  };

  const handleCorrectAnswerChange = (index: number) => {
    onUpdate({ ...question, correctAnswerIndex: index });
  };

  const addOption = () => {
    onUpdate({ ...question, options: [...question.options, ''] });
  };

  const removeOption = (index: number) => {
    const newOptions = question.options.filter((_, i) => i !== index);
    let newCorrectIndex = question.correctAnswerIndex;
    if (index === newCorrectIndex) {
      newCorrectIndex = 0;
    } else if (index < newCorrectIndex) {
      newCorrectIndex--;
    }
    onUpdate({ ...question, options: newOptions, correctAnswerIndex: newCorrectIndex });
  };

  return (
    <Card className="bg-background/50">
      <CardHeader className='flex-row items-center justify-between p-4'>
        <CardTitle className="text-lg flex-1 truncate pr-2">{question.text || "Nuova Domanda"}</CardTitle>
        <Button variant="ghost" size="icon" onClick={onDelete}>
          <Trash2 className="w-4 h-4 text-destructive" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0">
        <div className="space-y-2">
          <Label htmlFor={`q-text-${question.id}`}>Testo Domanda</Label>
          <Input id={`q-text-${question.id}`} value={question.text} onChange={handleTextChange} />
        </div>
        <div className="space-y-2">
          <Label>Opzioni di Risposta</Label>
          <div className="space-y-2">
            {question.options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <RadioGroup value={String(question.correctAnswerIndex)} onValueChange={() => handleCorrectAnswerChange(index)} className="flex items-center">
                   <RadioGroupItem value={String(index)} id={`q-${question.id}-opt-${index}-radio`} />
                </RadioGroup>
                <Input value={option} onChange={(e) => handleOptionChange(index, e.target.value)} placeholder={`Opzione ${index + 1}`} />
                <Button variant="ghost" size="icon" onClick={() => removeOption(index)} disabled={question.options.length <= 1}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={addOption} className="mt-2">
            <Plus className="mr-2" /> Aggiungi Opzione
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}


export function QuizControls() {
  const { quizSettings, setQuizSettings, goToQuestion, resetQuiz, setQuizQuestions } = useSettings();
  const { questions, currentQuestionIndex, teams, selectedTeamId, turnMode, addTeam, removeTeam, updateTeamName } = quizSettings;
  const { toast } = useToast();

  const [localQuestions, setLocalQuestions] = useState<QuizQuestion[]>(questions);
  const [exportFileName, setExportFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    setLocalQuestions(questions);
  }, [questions]);
  
  const handleTeamSelectionChange = (value: string) => {
    setQuizSettings(prev => ({...prev, selectedTeamId: Number(value)}));
  };

  const handleUpdateQuestion = (updatedQuestion: QuizQuestion) => {
    setLocalQuestions(prev => prev.map(q => q.id === updatedQuestion.id ? updatedQuestion : q));
  }

  const handleDeleteQuestion = (id: number) => {
    setLocalQuestions(prev => prev.filter(q => q.id !== id));
  }
  
  const handleAddQuestion = () => {
    const newQuestion: QuizQuestion = {
        id: Date.now(),
        text: '',
        options: ['Opzione 1', 'Opzione 2'],
        correctAnswerIndex: 0,
        status: 'unanswered',
        answeredBy: null,
        incorrectAttempts: []
    };
    setLocalQuestions(prev => [...prev, newQuestion]);
  }

  const handleApplyChanges = () => {
    if(localQuestions.some(q => !q.text.trim())) {
        toast({ title: "Errore", description: "Tutte le domande devono avere un testo.", variant: "destructive" });
        return;
    }
    if(localQuestions.some(q => q.options.some(opt => !opt.trim()))) {
        toast({ title: "Errore", description: "Tutte le opzioni devono avere un testo.", variant: "destructive" });
        return;
    }
    setQuizQuestions(localQuestions);
    toast({ title: "Successo", description: "Domande del quiz aggiornate." });
  }

  const handleExportQuestions = () => {
     if (!exportFileName) {
        toast({ title: "Errore", description: "Per favore, inserisci un nome per il file.", variant: "destructive" });
        return;
    }
    const questionsToExport: QuizQuestionData[] = localQuestions.map(({ text, options, correctAnswerIndex }) => ({
        text,
        options,
        correctAnswerIndex,
    }));

    const dataStr = JSON.stringify(questionsToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.download = `${exportFileName}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Successo", description: `File "${exportFileName}.json" esportato.` });
    setExportFileName("");
  }

  const handleImportClick = () => {
    fileInputRef.current?.click();
  }

  const handleImportQuestions = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result as string;
            const importedQuestions: QuizQuestionData[] = JSON.parse(text);

            if (!Array.isArray(importedQuestions) || importedQuestions.some(q =>
                typeof q.text !== 'string' ||
                !Array.isArray(q.options) ||
                typeof q.correctAnswerIndex !== 'number'
            )) {
                throw new Error("Formato del file non valido.");
            }

            setQuizQuestions(importedQuestions);
            toast({ title: "Successo", description: "Domande importate correttamente." });

        } catch (error) {
            toast({ title: "Errore", description: "Impossibile importare le domande. Controlla il formato del file.", variant: "destructive" });
            console.error(error);
        }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quizzone</CardTitle>
        <CardDescription>Gestisci il quiz a squadre.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ContentLibrary
          onLoadQuiz={(qs) => {
            setQuizQuestions(qs);
            toast({ title: 'Quiz caricato', description: `${qs.length} domande pronte all'uso.` });
          }}
        />
        <Accordion type="multiple" className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>Editor Domande ({localQuestions.length})</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <ScrollArea className="h-64">
                    <div className="space-y-4 pr-4">
                      {localQuestions.map((q) => (
                        <QuestionEditor 
                          key={q.id}
                          question={q}
                          onUpdate={handleUpdateQuestion}
                          onDelete={() => handleDeleteQuestion(q.id)}
                        />
                      ))}
                    </div>
                  </ScrollArea>
                  <div className='flex gap-2 pt-2'>
                    <Button onClick={handleAddQuestion} variant="outline" className="w-full">
                      <Plus className="mr-2" /> Aggiungi Domanda
                    </Button>
                    <Button onClick={handleApplyChanges} className="w-full">
                       Applica Modifiche
                    </Button>
                  </div>
                  <Separator />
                  <div className="flex gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="w-full">
                                <Download className="mr-2" /> Esporta
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Esporta Domande in File</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <Label htmlFor="export-name">Nome File (senza estensione)</Label>
                                <Input id="export-name" value={exportFileName} onChange={(e) => setExportFileName(e.target.value)} />
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                <Button onClick={handleExportQuestions} type="submit" disabled={!exportFileName}>Salva File</Button>
                                </DialogClose>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                     <Button onClick={handleImportClick} variant="outline" className="w-full">
                        <Upload className="mr-2" /> Importa
                    </Button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept=".json,application/json"
                        onChange={handleImportQuestions}
                    />
                  </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
                <AccordionTrigger>Gestione Squadre ({teams.length})</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                   <div className="space-y-3">
                    {teams.map(team => (
                        <div key={team.id} className="flex items-center gap-2">
                            <Input 
                                value={team.name}
                                onChange={(e) => updateTeamName(team.id, e.target.value)}
                                placeholder="Nome Squadra"
                            />
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeTeam(team.id)}
                                disabled={teams.length <= 1}
                            >
                                <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                   </div>
                   <Button onClick={addTeam} variant="outline" className="w-full">
                     <Plus className="mr-2" /> Aggiungi Squadra
                   </Button>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
        
        <Separator />

        <div className="space-y-3">
          <Label>Squadra che risponde</Label>
          <RadioGroup
            value={String(selectedTeamId)}
            onValueChange={handleTeamSelectionChange}
            className="grid grid-cols-2 gap-2"
          >
            {teams.map(team => (
                <div key={team.id} className="flex items-center space-x-2">
                    <RadioGroupItem value={String(team.id)} id={`team-${team.id}`} />
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: team.color }} />
                    <Label htmlFor={`team-${team.id}`} className="truncate">{team.name}</Label>
                </div>
            ))}
          </RadioGroup>
        </div>

        <TurnModeSelector
          value={turnMode}
          onChange={(m) => setQuizSettings(prev => ({ ...prev, turnMode: m }))}
        />

        <div className="space-y-3">
            <Label>Navigazione Domande</Label>
            <div className="flex items-center justify-between">
                <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={() => goToQuestion(currentQuestionIndex - 1)}
                    disabled={currentQuestionIndex === 0}
                >
                    <ArrowLeft />
                </Button>
                <p className="text-sm font-medium">
                    Domanda {questions.length > 0 ? currentQuestionIndex + 1 : 0} / {questions.length}
                </p>
                <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={() => goToQuestion(currentQuestionIndex + 1)}
                    disabled={questions.length === 0 || currentQuestionIndex === questions.length - 1}
                >
                    <ArrowRight />
                </Button>
            </div>
        </div>
        
        <Button onClick={resetQuiz} variant="destructive" className="w-full">
          <RefreshCw className="mr-2" />
          Resetta Punteggi e Domande
        </Button>
      </CardContent>
    </Card>
  );
}
