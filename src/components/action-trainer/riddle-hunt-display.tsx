
"use client";

import React, { useState, FormEvent } from 'react';
import { useSettings } from "@/contexts/settings-context";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from '../ui/input';
import { Box, Puzzle, Flag, PartyPopper } from "lucide-react";

export function RiddleHuntDisplay() {
    const { riddleHuntSettings, submitRiddleKeyword, startRiddleHunt } = useSettings();
    const { stages, currentStageIndex, gameStatus } = riddleHuntSettings;
    const [inputValue, setInputValue] = useState("");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (inputValue.trim()) {
            submitRiddleKeyword(inputValue);
            setInputValue("");
        }
    };

    if (gameStatus === 'setup') {
        return (
            <Card className="p-8 md:p-12 flex flex-col items-center gap-6 shadow-2xl animate-in fade-in zoom-in-75 w-full max-w-lg">
                <Puzzle className="w-16 h-16 text-accent" />
                <h2 className="text-4xl font-bold text-center">Caccia al Tesoro a Enigmi</h2>
                <p className="text-muted-foreground text-center">
                    Crea le tappe nel pannello di controllo, poi premi "Inizia" per cominciare l'avventura.
                </p>
                <Button size="lg" className="mt-4" onClick={startRiddleHunt} disabled={stages.length === 0}>
                    <Flag className="mr-2"/>
                    Inizia Caccia al Tesoro
                </Button>
            </Card>
        );
    }
    
    if (gameStatus === 'finished') {
        return (
            <Card className="p-8 md:p-12 flex flex-col items-center gap-6 shadow-2xl animate-in fade-in zoom-in-75 w-full max-w-lg">
                <PartyPopper className="w-16 h-16 text-primary" />
                <h2 className="text-4xl font-bold text-center">Congratulazioni!</h2>
                <p className="text-muted-foreground text-center">
                    Avete completato la caccia al tesoro!
                </p>
                <Button size="lg" className="mt-4" onClick={startRiddleHunt}>
                    <Flag className="mr-2"/>
                    Gioca Ancora
                </Button>
            </Card>
        );
    }

    const currentStage = stages[currentStageIndex];

    if (!currentStage) {
        return (
            <Card className="p-8">
                <CardTitle>Errore</CardTitle>
                <CardContent>
                    <p>Nessuna tappa trovata. Configura il gioco dal pannello di controllo.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-2xl shadow-2xl animate-in fade-in">
            <CardHeader>
                <CardTitle className="text-3xl flex items-center gap-4">
                    <Box className="w-8 h-8 text-accent" />
                    <span>Tappa {currentStageIndex + 1} / {stages.length}</span>
                </CardTitle>
                <CardDescription className="pt-2 text-lg">Risolvi l'enigma per proseguire.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="p-6 bg-muted/50 rounded-lg">
                    <p className="text-xl md:text-2xl font-medium leading-relaxed">{currentStage.riddle}</p>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
                    <Input
                        type="text"
                        placeholder="Scrivi qui la parola chiave..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        className="text-lg h-12 flex-1"
                        autoFocus
                    />
                    <Button type="submit" size="lg" className="h-12">
                        Invia Soluzione
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
