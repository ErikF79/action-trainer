"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSettings, type RiddleHuntStage } from "@/contexts/settings-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RefreshCw, Play, Plus, Trash2, Download, Upload } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '../ui/dialog';
import { ContentLibrary } from './content-library';

type RiddleHuntStageData = Pick<RiddleHuntStage, 'riddle' | 'keyword'>;

const StageEditor = ({ stage, onUpdate, onDelete }: { stage: RiddleHuntStage, onUpdate: (s: RiddleHuntStage) => void, onDelete: () => void }) => {

  return (
    <Card className="bg-background/50">
      <CardHeader className='flex-row items-center justify-between p-4'>
        <CardTitle className="text-lg flex-1 truncate pr-2">{stage.riddle || "Nuova Tappa"}</CardTitle>
        <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={onDelete}>
                <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0">
        <div className="space-y-2">
          <Label htmlFor={`stage-riddle-${stage.id}`}>Indovinello / Istruzione</Label>
          <Textarea id={`stage-riddle-${stage.id}`} value={stage.riddle} onChange={(e) => onUpdate({...stage, riddle: e.target.value})} rows={3} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`stage-keyword-${stage.id}`}>Parola Chiave (Soluzione)</Label>
          <Input id={`stage-keyword-${stage.id}`} value={stage.keyword} onChange={(e) => onUpdate({...stage, keyword: e.target.value})} />
        </div>
      </CardContent>
    </Card>
  )
}

export function RiddleHuntControls() {
  const { riddleHuntSettings, setRiddleHuntStages, startRiddleHunt, resetRiddleHunt } = useSettings();
  const { stages, gameStatus, currentStageIndex } = riddleHuntSettings;
  const { toast } = useToast();

  const [localStages, setLocalStages] = useState<RiddleHuntStage[]>(stages);
  const [exportFileName, setExportFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalStages(stages);
  }, [stages]);
  
  const handleUpdateStage = (updatedStage: RiddleHuntStage) => {
    setLocalStages(prev => prev.map(s => s.id === updatedStage.id ? updatedStage : s));
  }

  const handleDeleteStage = (id: number) => {
    setLocalStages(prev => prev.filter(s => s.id !== id));
  }
  
  const handleAddStage = () => {
    const newStage: RiddleHuntStage = {
        id: Date.now(),
        riddle: '',
        keyword: '',
    };
    setLocalStages(prev => [...prev, newStage]);
  }

  const handleApplyChanges = () => {
    if(localStages.some(s => !s.riddle.trim() || !s.keyword.trim())) {
        toast({ title: "Errore", description: "Tutte le tappe devono avere sia un indovinello che una parola chiave.", variant: "destructive" });
        return;
    }
    setRiddleHuntStages(localStages);
    toast({ title: "Successo", description: "Tappe della caccia al tesoro aggiornate." });
  }

  const handleExportStages = () => {
     if (!exportFileName) {
        toast({ title: "Errore", description: "Per favore, inserisci un nome per il file.", variant: "destructive" });
        return;
    }
    const stagesToExport: RiddleHuntStageData[] = localStages.map(({ riddle, keyword }) => ({
        riddle,
        keyword,
    }));

    const dataStr = JSON.stringify(stagesToExport, null, 2);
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

  const handleImportStages = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result as string;
            const importedStages: RiddleHuntStageData[] = JSON.parse(text);

            if (!Array.isArray(importedStages) || importedStages.some(s =>
                typeof s.riddle !== 'string' ||
                typeof s.keyword !== 'string'
            )) {
                throw new Error("Formato del file non valido.");
            }
            
            // setLocalStages will be updated via useEffect when stages in context change
            setRiddleHuntStages(importedStages); 
            toast({ title: "Successo", description: "Tappe importate correttamente." });

        } catch (error) {
            toast({ title: "Errore", description: "Impossibile importare le tappe. Controlla il formato del file.", variant: "destructive" });
            console.error(error);
        }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Caccia al Tesoro</CardTitle>
        <CardDescription>Crea e gestisci una caccia al tesoro a enigmi.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ContentLibrary
          onLoadQuiz={() => undefined}
          onLoadRiddle={(stagesData) => {
            setRiddleHuntStages(stagesData);
            toast({ title: 'Tappe caricate', description: `${stagesData.length} enigmi pronti all'uso.` });
          }}
        />
        <Accordion type="single" collapsible className="w-full" defaultValue='item-1'>
            <AccordionItem value="item-1">
                <AccordionTrigger>Editor Tappe ({localStages.length})</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <ScrollArea className="h-72">
                    <div className="space-y-4 pr-4">
                      {localStages.map((stage) => (
                        <StageEditor 
                          key={stage.id}
                          stage={stage}
                          onUpdate={handleUpdateStage}
                          onDelete={() => handleDeleteStage(stage.id)}
                        />
                      ))}
                    </div>
                  </ScrollArea>
                  <div className='flex gap-2 pt-2'>
                    <Button onClick={handleAddStage} variant="outline" className="w-full">
                      <Plus className="mr-2" /> Aggiungi Tappa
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
                                <DialogTitle>Esporta Tappe in File</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <Label htmlFor="export-name">Nome File (senza estensione)</Label>
                                <Input id="export-name" value={exportFileName} onChange={(e) => setExportFileName(e.target.value)} />
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                <Button onClick={handleExportStages} type="submit" disabled={!exportFileName}>Salva File</Button>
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
                        onChange={handleImportStages}
                    />
                  </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
        
        <div className="p-3 text-center bg-muted rounded-md font-semibold">
           {gameStatus === 'playing' && `Tappa: ${currentStageIndex + 1} / ${stages.length}`}
           {gameStatus === 'setup' && 'Pronto per iniziare'}
           {gameStatus === 'finished' && 'Caccia al Tesoro Completata!'}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2">
            <Button onClick={startRiddleHunt} variant="secondary" disabled={gameStatus === 'playing' || stages.length === 0}>
                <Play className="mr-2" />
                Inizia
            </Button>
            <Button onClick={resetRiddleHunt} variant="destructive">
                <RefreshCw className="mr-2" />
                Resetta
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
